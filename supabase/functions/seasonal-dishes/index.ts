const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const jsonResponse = (body: Record<string, unknown>, status = 200) => new Response(
  JSON.stringify(body),
  { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
);

const seasons = ['printemps', 'été', 'automne', 'hiver'];

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return jsonResponse({ error: 'Méthode non autorisée.' }, 405);

  const apiKey = Deno.env.get('GROQ_API_KEY');
  if (!apiKey) return jsonResponse({ error: 'La clé Groq n’est pas configurée côté serveur.' }, 503);

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse({ error: 'Le corps de la requête doit être un JSON valide.' }, 400);
  }

  if (!payload || typeof payload !== 'object' || !('season' in payload)) {
    return jsonResponse({ error: 'Une saison valide est requise.' }, 400);
  }

  const season = (payload as { season?: unknown }).season;
  if (typeof season !== 'string' || !seasons.includes(season)) {
    return jsonResponse({ error: 'Saison non reconnue.' }, 400);
  }

  const systemPrompt = [
    'Tu es un assistant culinaire qui imagine des plats de saison pour une application française.',
    `Propose exactement trois idées de plats pour la saison ${season}.`,
    'Choisis des plats différents et des ingrédients réellement de saison en France métropolitaine.',
    'N’inclus pas de recette complète ni de conseils médicaux.',
    'Réponds uniquement en JSON valide, sans bloc Markdown, avec cette structure :',
    '{"dishes":[{"title":"...","description":"...","ingredients":["...","...","..."],"durationMinutes":45,"difficulty":"Facile|Intermédiaire|Avancé|Expert","caloriesPerServing":520,"equipment":["pan","oven"],"imageQuery":"short English food photo search terms"}]}.',
    'Chaque description doit tenir en une phrase courte. Donne 3 ou 4 ingrédients principaux et une durée totale réaliste de préparation et cuisson, en minutes, entre 10 et 240.',
    'Choisis une difficulté cohérente parmi Facile, Intermédiaire, Avancé et Expert.',
    'Estime les calories par personne à partir des ingrédients et arrondis à la dizaine. Indique les appareils nécessaires avec ces identifiants seulement : pan, oven, toaster, air_fryer, other.',
    'Pour imageQuery, donne 3 à 5 mots anglais concrets décrivant le plat, adaptés à une recherche de photo culinaire.',
  ].join(' ');

  try {
    const model = Deno.env.get('GROQ_MODEL') || 'openai/gpt-oss-120b';
    const groqResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: systemPrompt }],
        response_format: { type: 'json_object' },
        temperature: 0.9,
        max_completion_tokens: 1200,
      }),
      signal: AbortSignal.timeout(45000),
    });

    if (!groqResponse.ok) {
      const providerError = await groqResponse.json().catch(() => null);
      const providerCode = providerError?.error?.code;
      const message = providerCode === 'model_not_found'
        ? `Le modèle Groq « ${model} » n’est pas disponible. Modifie le secret GROQ_MODEL dans Supabase.`
        : groqResponse.status === 429
          ? 'La limite de requêtes Groq est atteinte. Réessaie dans un instant.'
          : 'Groq n’a pas pu générer les plats.';
      return jsonResponse({ error: message }, groqResponse.status === 429 ? 429 : 502);
    }

    const result = await groqResponse.json();
    const content = result.choices?.[0]?.message?.content;
    if (typeof content !== 'string') return jsonResponse({ error: 'La réponse de Groq est invalide.' }, 502);

    const firstBrace = content.indexOf('{');
    const lastBrace = content.lastIndexOf('}');
    if (firstBrace < 0 || lastBrace <= firstBrace) {
      return jsonResponse({ error: 'Groq n’a pas renvoyé un format de plats valide.' }, 502);
    }

    const parsed = JSON.parse(content.slice(firstBrace, lastBrace + 1));
    if (!Array.isArray(parsed.dishes) || parsed.dishes.length !== 3) {
      return jsonResponse({ error: 'Groq n’a pas renvoyé exactement trois plats.' }, 502);
    }

    const difficultyScores: Record<string, number> = { Facile: 2, 'Intermédiaire': 3, Avancé: 4, Expert: 5 };
    const acceptedEquipment = new Set(['pan', 'oven', 'toaster', 'air_fryer', 'other']);
    const dishes = parsed.dishes.map((dish: Record<string, unknown>) => {
      if (!dish || typeof dish !== 'object') return null;
      const ingredients = Array.isArray(dish.ingredients)
        ? dish.ingredients.filter((item: unknown) => typeof item === 'string').slice(0, 4)
        : [];
      if (
        typeof dish.title !== 'string' ||
        typeof dish.description !== 'string' ||
        typeof dish.durationMinutes !== 'number' || !Number.isInteger(dish.durationMinutes) ||
        dish.durationMinutes < 10 || dish.durationMinutes > 240 ||
        typeof dish.difficulty !== 'string' || !Object.hasOwn(difficultyScores, dish.difficulty) ||
        typeof dish.caloriesPerServing !== 'number' || !Number.isInteger(dish.caloriesPerServing) ||
        dish.caloriesPerServing < 50 || dish.caloriesPerServing > 2000 ||
        !Array.isArray(dish.equipment) || dish.equipment.length < 1 || dish.equipment.length > 4 ||
        ingredients.length < 2
      ) return null;

      const equipment = [...new Set(dish.equipment.filter((item: unknown) => typeof item === 'string' && acceptedEquipment.has(item)))];
      if (!equipment.length) return null;

      return {
        title: dish.title.slice(0, 80),
        description: dish.description.slice(0, 200),
        ingredients: ingredients.map((item: string) => item.slice(0, 48)),
        durationMinutes: dish.durationMinutes,
        clockScore: dish.durationMinutes <= 20 ? 1 : dish.durationMinutes <= 40 ? 2 : dish.durationMinutes <= 60 ? 3 : dish.durationMinutes <= 90 ? 4 : 5,
        difficulty: dish.difficulty.slice(0, 24),
        toqueScore: difficultyScores[dish.difficulty],
        caloriesPerServing: dish.caloriesPerServing,
        equipment,
        imageQuery: typeof dish.imageQuery === 'string' ? dish.imageQuery.slice(0, 80) : dish.title.slice(0, 80),
      };
    });

    if (dishes.some((dish: unknown) => dish === null)) {
      return jsonResponse({ error: 'Un des plats générés est incomplet.' }, 502);
    }

    return jsonResponse({ season, dishes });
  } catch {
    return jsonResponse({ error: 'Les plats de saison sont momentanément indisponibles.' }, 502);
  }
});
