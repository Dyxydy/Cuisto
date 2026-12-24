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
const difficultyScores: Record<string, number> = { Facile: 2, 'Intermédiaire': 3, Avancé: 4, Expert: 5 };
const acceptedEquipment = new Set(['pan', 'oven', 'toaster', 'air_fryer', 'other']);

function normalizeDish(dish: unknown) {
  if (!dish || typeof dish !== 'object' || Array.isArray(dish)) return null;
  const candidate = dish as Record<string, unknown>;
  const title = typeof candidate.title === 'string' ? candidate.title.trim() : '';
  const description = typeof candidate.description === 'string' ? candidate.description.trim() : '';
  const ingredients = Array.isArray(candidate.ingredients)
    ? candidate.ingredients.filter((item: unknown) => typeof item === 'string' && item.trim()).slice(0, 4)
    : [];
  const equipment = Array.isArray(candidate.equipment)
    ? [...new Set(candidate.equipment.filter((item: unknown) => typeof item === 'string' && acceptedEquipment.has(item)))]
    : [];

  if (
    !title || !description || ingredients.length < 2 || !equipment.length ||
    typeof candidate.durationMinutes !== 'number' || !Number.isInteger(candidate.durationMinutes) ||
    candidate.durationMinutes < 10 || candidate.durationMinutes > 240 ||
    typeof candidate.difficulty !== 'string' || !Object.hasOwn(difficultyScores, candidate.difficulty) ||
    typeof candidate.caloriesPerServing !== 'number' || !Number.isInteger(candidate.caloriesPerServing) ||
    candidate.caloriesPerServing < 50 || candidate.caloriesPerServing > 2000
  ) return null;

  return {
    title: title.slice(0, 80),
    description: description.slice(0, 200),
    ingredients: (ingredients as string[]).map((item) => item.trim().slice(0, 48)),
    durationMinutes: candidate.durationMinutes,
    clockScore: candidate.durationMinutes <= 20 ? 1 : candidate.durationMinutes <= 40 ? 2 : candidate.durationMinutes <= 60 ? 3 : candidate.durationMinutes <= 90 ? 4 : 5,
    difficulty: candidate.difficulty,
    toqueScore: difficultyScores[candidate.difficulty],
    caloriesPerServing: candidate.caloriesPerServing,
    equipment,
    imageQuery: typeof candidate.imageQuery === 'string' && candidate.imageQuery.trim()
      ? candidate.imageQuery.trim().slice(0, 80)
      : title.slice(0, 80),
  };
}

function parseJsonResponse(content: string) {
  try {
    return JSON.parse(content);
  } catch {
    const firstBrace = content.indexOf('{');
    const lastBrace = content.lastIndexOf('}');
    if (firstBrace < 0 || lastBrace <= firstBrace) return null;
    try { return JSON.parse(content.slice(firstBrace, lastBrace + 1)); } catch { return null; }
  }
}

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

  if (!payload || typeof payload !== 'object' || !('season' in payload)) {
    return jsonResponse({ error: 'Une saison valide est requise.' }, 400);
  }

  const season = (payload as { season?: unknown }).season;
  if (typeof season !== 'string' || !seasons.includes(season)) {
    return jsonResponse({ error: 'Saison non reconnue.' }, 400);
  }

  const systemPrompt = [
    'Tu es un assistant culinaire qui imagine des plats de saison pour une application française.',
    `Propose exactement trois idées de plats différents pour la saison ${season}.`,
    'Choisis des plats différents et des ingrédients réellement de saison en France métropolitaine.',
    'N’inclus pas de recette complète ni de conseils médicaux.',
    'Tu dois toujours renvoyer exactement trois objets dans dishes. Réponds uniquement en JSON valide, sans bloc Markdown, avec cette structure :',
    '{"dishes":[{"title":"...","description":"...","ingredients":["...","...","..."],"durationMinutes":45,"difficulty":"Facile|Intermédiaire|Avancé|Expert","caloriesPerServing":520,"equipment":["pan","oven"],"imageQuery":"short English food photo search terms"}]}.',
    'Chaque description doit tenir en une phrase courte. Donne 3 ou 4 ingrédients principaux et une durée totale réaliste de préparation et cuisson, en minutes, entre 10 et 240.',
    'Choisis une difficulté cohérente parmi Facile, Intermédiaire, Avancé et Expert.',
    'Estime les calories par personne à partir des ingrédients et arrondis à la dizaine. Indique les appareils nécessaires avec ces identifiants seulement : pan, oven, toaster, air_fryer, other.',
    'Pour imageQuery, donne 3 à 5 mots anglais concrets décrivant le plat, adaptés à une recherche de photo culinaire.',
  ].join(' ');

  try {
    const model = Deno.env.get('GROQ_MODEL') || 'openai/gpt-oss-120b';
    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: 'Génère maintenant les trois plats.' },
    ];

    for (let attempt = 0; attempt < 2; attempt += 1) {
      const groqResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          messages,
          response_format: { type: 'json_object' },
          temperature: 0.55,
          max_completion_tokens: 1800,
        }),
        signal: AbortSignal.timeout(45000),
      });

      if (!groqResponse.ok) {
        const providerError = await groqResponse.json().catch(() => null);
        const providerCode = providerError?.error?.code;
        const message = providerCode === 'model_not_found'
          ? `Le modèle Cuist\u0027o « ${model} » n’est pas disponible. Vérifie la configuration du modèle dans Supabase.`
          : groqResponse.status === 429
            ? 'La limite de requêtes Cuist\u0027o est atteinte. Réessaie dans un instant.'
            : 'Cuist\u0027o n’a pas pu générer les plats.';
        return jsonResponse({ error: message }, groqResponse.status === 429 ? 429 : 502);
      }

      const result = await groqResponse.json();
      const content = result.choices?.[0]?.message?.content;
      const parsed = typeof content === 'string' ? parseJsonResponse(content) : null;
      const candidates = Array.isArray(parsed?.dishes) ? parsed.dishes : [];
      const seenTitles = new Set<string>();
      const dishes = candidates
        .map(normalizeDish)
        .filter((dish): dish is NonNullable<typeof dish> => {
          if (!dish) return false;
          const normalizedTitle = dish.title.toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
          if (seenTitles.has(normalizedTitle)) return false;
          seenTitles.add(normalizedTitle);
          return true;
        })
        .slice(0, 3);

      if (dishes.length === 3) return jsonResponse({ season, dishes });

      if (attempt === 0) {
        messages.push(
          { role: 'assistant', content: typeof content === 'string' ? content : '{}' },
          { role: 'user', content: 'La réponse précédente ne contenait pas trois plats valides et différents. Renvoie un nouvel objet JSON complet avec exactement trois plats valides et différents, en respectant toutes les consignes.' },
        );
      }
    }

    return jsonResponse({ error: 'Veuillez réessayer' }, 502);
  } catch {
    return jsonResponse({ error: 'Les plats de saison sont momentanément indisponibles.' }, 502);
  }
});

