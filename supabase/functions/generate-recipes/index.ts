const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const jsonResponse = (body: Record<string, unknown>, status = 200) => new Response(
  JSON.stringify(body),
  { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
);

const acceptedEquipment = new Set(['pan', 'oven', 'toaster', 'air_fryer', 'other']);
const acceptedSeasons = new Set(['general', 'printemps', 'été', 'automne', 'hiver']);
const acceptedDiets = new Set(['classique', 'vegetarien', 'vegan', 'pescetarien']);
const acceptedDifficulties = new Set(['indifferent', 'Facile', 'Intermédiaire', 'Avancé', 'Expert']);
const difficultyScores: Record<string, number> = { Facile: 2, 'Intermédiaire': 3, Avancé: 4, Expert: 5 };

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return jsonResponse({ error: 'Méthode non autorisée.' }, 405);

  const apiKey = Deno.env.get('GROQ_API_KEY');
  if (!apiKey) return jsonResponse({ error: 'La clé Cuist\u0027o n’est pas configurée côté serveur.' }, 503);

  let payload: unknown;
  try { payload = await request.json(); } catch { return jsonResponse({ error: 'Le corps de la requête doit être un JSON valide.' }, 400); }
  if (!payload || typeof payload !== 'object') return jsonResponse({ error: 'Les critères de recherche sont invalides.' }, 400);
  const input = payload as Record<string, unknown>;
  const ingredients = typeof input.ingredients === 'string' ? input.ingredients.trim() : '';
  const avoid = typeof input.avoid === 'string' ? input.avoid.trim() : '';
  const season = input.season;
  const diet = input.diet;
  const difficulty = input.difficulty;
  const minCalories = input.minCalories;
  const maxCalories = input.maxCalories;
  const maxTime = input.maxTime;
  const count = input.count;
  const equipment = Array.isArray(input.equipment)
    ? [...new Set(input.equipment.filter((item: unknown) => typeof item === 'string' && acceptedEquipment.has(item)))]
    : null;

  if (
    !ingredients || ingredients.length > 700 || avoid.length > 500 ||
    typeof season !== 'string' || !acceptedSeasons.has(season) ||
    typeof diet !== 'string' || !acceptedDiets.has(diet) ||
    typeof difficulty !== 'string' || !acceptedDifficulties.has(difficulty) ||
    typeof minCalories !== 'number' || !Number.isInteger(minCalories) || minCalories < 50 || minCalories > 2000 ||
    typeof maxCalories !== 'number' || !Number.isInteger(maxCalories) || maxCalories < minCalories || maxCalories > 2000 ||
    typeof maxTime !== 'number' || ![15, 30, 45, 60, 90, 120].includes(maxTime) ||
    typeof count !== 'number' || !Number.isInteger(count) || count < 1 || count > 6 || !equipment
  ) return jsonResponse({ error: 'Un ou plusieurs critères sont invalides.' }, 400);

  const seasonLabel = season === 'general' ? 'toute l’année, sans saison imposée' : season;
  const dietInstruction: Record<string, string> = {
    classique: 'Cuisine classique, sans restriction alimentaire particulière.',
    vegetarien: 'Cuisine végétarienne stricte : aucun produit carné ou poisson, les œufs et produits laitiers sont possibles.',
    vegan: 'Cuisine vegan stricte : aucun ingrédient d’origine animale, y compris miel, œufs, beurre, lait, fromage ou crème.',
    pescetarien: 'Cuisine pescétarienne : pas de viande ni de volaille, le poisson et les fruits de mer sont possibles.',
  };
  const equipmentInstruction = equipment.length
    ? `Utilise uniquement ces appareils disponibles : ${equipment.join(', ')}.`
    : 'Aucun appareil n’est imposé ; choisis des ustensiles courants adaptés aux recettes.';
  const difficultyInstruction = difficulty === 'indifferent' ? 'Choisis des niveaux de difficulté variés et cohérents.' : `Toutes les recettes doivent être de niveau « ${difficulty} ».`;

  const prompt = [
    'Tu es un chef qui crée des idées de recettes réalistes, accessibles et adaptées à une application culinaire française.',
    `Propose exactement ${count} plats différents. Ingrédients souhaités par la personne : ${ingredients}.`,
    `Ingrédients et allergènes à exclure absolument : ${avoid || 'aucun indiqué'}. N’utilise aucun des ingrédients exclus.`,
    `Période : ${seasonLabel}. ${dietInstruction[diet]}`,
    `Les calories estimées pour une portion doivent être entre ${minCalories} et ${maxCalories} kcal. Durée totale réaliste de préparation et cuisson : 10 à ${maxTime} minutes. ${difficultyInstruction}`,
    equipmentInstruction,
    'Respecte les ingrédients souhaités : utilise-en plusieurs quand cela convient, sans exiger d’ingrédients que la personne n’a pas. Tu peux proposer quelques ingrédients de placard simples.',
    'Ne donne pas de recette complète ni de conseils médicaux. Les calories sont une estimation, pas une garantie nutritionnelle.',
    'Retourne uniquement du JSON valide sans Markdown avec cette structure exacte :',
    '{"dishes":[{"title":"...","description":"...","ingredients":["...","...","..."],"durationMinutes":30,"difficulty":"Facile|Intermédiaire|Avancé|Expert","caloriesPerServing":520,"equipment":["pan"],"imageQuery":"short English food photo search terms"}]}',
    'Chaque plat doit avoir un titre court, une description d’une phrase et 2 à 4 ingrédients principaux. Indique uniquement les appareils nécessaires avec ces identifiants : pan, oven, toaster, air_fryer, other. Chaque plat doit avoir au moins un appareil. imageQuery : 3 à 5 mots anglais concrets pour une photo culinaire.',
  ].join(' ');

  try {
    const model = Deno.env.get('GROQ_MODEL') || 'openai/gpt-oss-120b';
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
        temperature: 0.8,
        max_completion_tokens: 3000,
      }),
      signal: AbortSignal.timeout(45000),
    });

    if (!response.ok) {
      const providerError = await response.json().catch(() => null);
      const message = providerError?.error?.code === 'model_not_found'
        ? `Le modèle Cuist\u0027o « ${model} » n’est pas disponible.`
        : response.status === 429 ? 'La limite de requêtes est atteinte. Réessaie dans un instant.' : 'Le service Cuist\u0027o n’a pas pu générer les recettes.';
      return jsonResponse({ error: message }, response.status === 429 ? 429 : 502);
    }

    const result = await response.json();
    const content = result.choices?.[0]?.message?.content;
    if (typeof content !== 'string') return jsonResponse({ error: 'La réponse Cuist\u0027o est invalide.' }, 502);
    const firstBrace = content.indexOf('{');
    const lastBrace = content.lastIndexOf('}');
    if (firstBrace < 0 || lastBrace <= firstBrace) return jsonResponse({ error: 'La génération n’a pas renvoyé un format valide.' }, 502);

    const parsed = JSON.parse(content.slice(firstBrace, lastBrace + 1));
    if (!Array.isArray(parsed.dishes) || parsed.dishes.length !== count) return jsonResponse({ error: 'La génération n’a pas renvoyé le nombre de recettes demandé.' }, 502);

    const dishes = parsed.dishes.map((dish: Record<string, unknown>) => {
      if (!dish || typeof dish !== 'object') return null;
      const mainIngredients = Array.isArray(dish.ingredients)
        ? dish.ingredients.filter((item: unknown) => typeof item === 'string').slice(0, 4).map((item: string) => item.trim().slice(0, 48))
        : [];
      if (
        typeof dish.title !== 'string' || !dish.title.trim() ||
        typeof dish.description !== 'string' || !dish.description.trim() ||
        mainIngredients.length < 2 ||
        typeof dish.durationMinutes !== 'number' || !Number.isInteger(dish.durationMinutes) || dish.durationMinutes < 10 || dish.durationMinutes > maxTime ||
        typeof dish.difficulty !== 'string' || !Object.hasOwn(difficultyScores, dish.difficulty) ||
        (difficulty !== 'indifferent' && dish.difficulty !== difficulty) ||
        typeof dish.caloriesPerServing !== 'number' || !Number.isInteger(dish.caloriesPerServing) || dish.caloriesPerServing < minCalories || dish.caloriesPerServing > maxCalories ||
        !Array.isArray(dish.equipment)
      ) return null;
      const selectedEquipment = [...new Set(dish.equipment.filter((item: unknown) => typeof item === 'string' && acceptedEquipment.has(item)))];
      if (!selectedEquipment.length || (equipment.length && selectedEquipment.some((item) => !equipment.includes(item)))) return null;
      return {
        title: dish.title.trim().slice(0, 80),
        description: dish.description.trim().slice(0, 200),
        ingredients: mainIngredients,
        durationMinutes: dish.durationMinutes,
        clockScore: dish.durationMinutes <= 20 ? 1 : dish.durationMinutes <= 40 ? 2 : dish.durationMinutes <= 60 ? 3 : dish.durationMinutes <= 90 ? 4 : 5,
        difficulty: dish.difficulty,
        toqueScore: difficultyScores[dish.difficulty],
        caloriesPerServing: dish.caloriesPerServing,
        equipment: selectedEquipment,
        imageQuery: typeof dish.imageQuery === 'string' ? dish.imageQuery.slice(0, 80) : dish.title.slice(0, 80),
      };
    });
    if (dishes.some((dish: unknown) => dish === null)) return jsonResponse({ error: 'Une recette générée ne respecte pas les critères demandés. Réessaie ou élargis tes choix.' }, 502);
    return jsonResponse({ dishes });
  } catch {
    return jsonResponse({ error: 'La génération des recettes est momentanément indisponible.' }, 502);
  }
});

