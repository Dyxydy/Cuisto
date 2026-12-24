const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const jsonResponse = (body: Record<string, unknown>, status = 200) => new Response(
  JSON.stringify(body),
  { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
);

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return jsonResponse({ error: 'Méthode non autorisée.' }, 405);

  const apiKey = Deno.env.get('GROQ_API_KEY');
  if (!apiKey) return jsonResponse({ error: 'La clé Cuist\u0027o n’est pas configurée côté serveur.' }, 503);

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse({ error: 'Le corps de la requête doit être un JSON valide.' }, 400);
  }

  if (!payload || typeof payload !== 'object') return jsonResponse({ error: 'Une recette valide est requise.' }, 400);
  const recipe = payload as Record<string, unknown>;
  const avoidIngredients = typeof recipe.avoidIngredients === 'string' ? recipe.avoidIngredients.trim().slice(0, 500) : '';
  const diet = typeof recipe.diet === 'string' ? recipe.diet : 'classique';
  const dietInstructions: Record<string, string> = {
    classique: 'Cuisine classique, sans restriction particulière.',
    vegetarien: 'Respecte un régime végétarien : aucun produit carné ou poisson.',
    vegan: 'Respecte un régime vegan strict : aucun ingrédient d’origine animale.',
    pescetarien: 'Respecte un régime pescétarien : aucune viande ni volaille, poisson possible.',
  };
  if (
    typeof recipe.title !== 'string' || recipe.title.length > 100 ||
    typeof recipe.description !== 'string' || recipe.description.length > 240 ||
    !Array.isArray(recipe.ingredients) || recipe.ingredients.length < 2 || recipe.ingredients.length > 8 ||
    recipe.ingredients.some((item) => typeof item !== 'string' || item.length > 80)
  ) return jsonResponse({ error: 'Les informations de la recette sont invalides.' }, 400);
  if (!Object.hasOwn(dietInstructions, diet)) return jsonResponse({ error: 'Le type de repas est invalide.' }, 400);

  const acceptedEquipment = new Set(['pan', 'oven', 'toaster', 'air_fryer', 'other']);
  const hintedCalories = Number.isInteger(recipe.caloriesPerServing) && Number(recipe.caloriesPerServing) >= 50 && Number(recipe.caloriesPerServing) <= 2000
    ? Number(recipe.caloriesPerServing)
    : null;
  const hintedEquipment = Array.isArray(recipe.equipment)
    ? [...new Set(recipe.equipment.filter((item: unknown) => typeof item === 'string' && acceptedEquipment.has(item)))]
    : [];

  const prompt = [
    'Tu es chef cuisinier. Prépare une recette fiable, simple à suivre et adaptée à la cuisine française.',
    `Plat : ${recipe.title}. Description : ${recipe.description}. Saison : ${typeof recipe.season === 'string' ? recipe.season : 'toute saison'}.`,
    `Ingrédients déjà annoncés : ${(recipe.ingredients as string[]).join(', ')}.`,
    `Restrictions impératives : ${dietInstructions[diet]}. Ingrédients et allergènes à exclure : ${avoidIngredients || 'aucun indiqué'}. N’ajoute aucun ingrédient exclu et respecte la restriction dans toute la recette.`,
    'La recette doit être prévue pour exactement 4 personnes. Les ingrédients doivent indiquer des quantités numériques et des unités françaises simples.',
    'Écris 5 à 8 étapes courtes et ordonnées, avec des températures et durées utiles si nécessaire.',
    'Si une estimation de calories ou une liste d’appareils est déjà fournie, conserve exactement ces valeurs.',
    'Réponds uniquement en JSON valide, sans Markdown, de cette forme :',
    '{"ingredients":[{"name":"...","amount":400,"unit":"g"}],"steps":["..."],"caloriesPerServing":520,"equipment":["pan","oven"]}',
    'Donne entre 5 et 10 ingrédients. amount doit être un nombre positif. unit doit être court (g, ml, pièce, gousse, c. à soupe, pincée, etc.).',
    'Estime les calories d’une portion à partir des quantités et arrondis à la dizaine la plus proche.',
    'Liste uniquement les appareils réellement nécessaires avec ces identifiants : pan, oven, toaster, air_fryer, other. Tu peux en donner plusieurs.',
  ].join(' ');

  try {
    const model = Deno.env.get('GROQ_MODEL') || 'openai/gpt-oss-120b';
    const groqResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
        temperature: 0.55,
        max_completion_tokens: 1800,
      }),
      signal: AbortSignal.timeout(45000),
    });

    if (!groqResponse.ok) {
      return jsonResponse({ error: groqResponse.status === 429
        ? 'La limite de requêtes Cuist\u0027o est atteinte. Réessaie dans un instant.'
        : 'Cuist\u0027o n’a pas pu préparer cette recette.' }, groqResponse.status === 429 ? 429 : 502);
    }

    const result = await groqResponse.json();
    const content = result.choices?.[0]?.message?.content;
    if (typeof content !== 'string') return jsonResponse({ error: 'La réponse de Cuist\u0027o est invalide.' }, 502);
    const firstBrace = content.indexOf('{');
    const lastBrace = content.lastIndexOf('}');
    if (firstBrace < 0 || lastBrace <= firstBrace) return jsonResponse({ error: 'La recette générée est invalide.' }, 502);

    const parsed = JSON.parse(content.slice(firstBrace, lastBrace + 1));
    if (!Array.isArray(parsed.ingredients) || parsed.ingredients.length < 5 || parsed.ingredients.length > 10) {
      return jsonResponse({ error: 'La liste des ingrédients générée est incomplète.' }, 502);
    }
    if (!Array.isArray(parsed.steps) || parsed.steps.length < 5 || parsed.steps.length > 8) {
      return jsonResponse({ error: 'Les étapes de la recette générée sont incomplètes.' }, 502);
    }

    const ingredients = parsed.ingredients.map((item: Record<string, unknown>) => {
      if (!item || typeof item !== 'object') return null;
      if (
        typeof item.name !== 'string' || !item.name.trim() || item.name.length > 80 ||
        typeof item.amount !== 'number' || !Number.isFinite(item.amount) || item.amount <= 0 || item.amount > 5000 ||
        typeof item.unit !== 'string' || !item.unit.trim() || item.unit.length > 24
      ) return null;
      return { name: item.name.trim(), amount: item.amount, unit: item.unit.trim() };
    });
    const steps = parsed.steps.map((step: unknown) => typeof step === 'string' && step.trim().length > 8 && step.length <= 280 ? step.trim() : null);
    if (ingredients.some((item: unknown) => item === null) || steps.some((step: unknown) => step === null)) {
      return jsonResponse({ error: 'La recette générée contient des données incomplètes.' }, 502);
    }

    const modelCalories = typeof parsed.caloriesPerServing === 'number' && Number.isInteger(parsed.caloriesPerServing) && parsed.caloriesPerServing >= 50 && parsed.caloriesPerServing <= 2000
      ? parsed.caloriesPerServing
      : null;
    const caloriesPerServing = hintedCalories ?? modelCalories;
    const modelEquipment = Array.isArray(parsed.equipment)
      ? [...new Set(parsed.equipment.filter((item: unknown) => typeof item === 'string' && acceptedEquipment.has(item)))]
      : [];
    const equipment = hintedEquipment.length ? hintedEquipment : modelEquipment;
    if (!caloriesPerServing || !equipment.length) return jsonResponse({ error: 'Les informations nutritionnelles ou les appareils sont incomplets.' }, 502);

    return jsonResponse({ baseServings: 4, ingredients, steps, caloriesPerServing, equipment });
  } catch {
    return jsonResponse({ error: 'La recette est momentanément indisponible.' }, 502);
  }
});

