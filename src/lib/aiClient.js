import { isSupabaseConfigured, supabase } from './supabase';

/** Send chat history to the server-side Groq proxy. The API key never reaches the browser. */
export async function sendAiMessages(messages) {
  if (!isSupabaseConfigured) {
    throw new Error('Configure Supabase avant de connecter l’assistant Cuist\u0027o.');
  }

  if (!Array.isArray(messages) || messages.length === 0) {
    throw new Error('Ajoutez au moins un message avant d’envoyer la conversation.');
  }

  const { data, error } = await supabase.functions.invoke('ai-chat', {
    body: { messages },
  });

  if (error) throw new Error(error.message || 'Impossible de contacter l’assistant Cuist\u0027o.');
  if (typeof data?.reply !== 'string') {
    throw new Error('La réponse de l’assistant Cuist\u0027o est invalide.');
  }

  return data.reply;
}

export async function generateSeasonalDishes() {
  if (!isSupabaseConfigured) {
    throw new Error('Configure Supabase avant de générer les plats du jour.');
  }

  const month = Number(new Intl.DateTimeFormat('fr-FR', {
    month: 'numeric',
    timeZone: 'Europe/Paris',
  }).format(new Date()));
  const season = month === 12 || month <= 2
    ? 'hiver'
    : month <= 5
      ? 'printemps'
      : month <= 8
        ? 'été'
        : 'automne';

  const { data, error } = await supabase.functions.invoke('seasonal-dishes', {
    body: { season },
  });

  if (error?.name === 'FunctionsFetchError') {
    throw new Error('La fonction Cuist\u0027o seasonal-dishes est injoignable. Vérifie que cette fonction est déployée sur le projet Supabase indiqué dans .env, puis recharge le site.');
  }
  if (error) {
    const details = await error.context?.json?.().catch?.(() => null);
    throw new Error(details?.error || error.message || 'Impossible de générer les plats du jour.');
  }
  if (!Array.isArray(data?.dishes) || data.dishes.length !== 3) {
    throw new Error('Veuillez réessayer');
  }

  return { season, dishes: data.dishes };
}

export async function generateRecipes(preferences) {
  if (!isSupabaseConfigured) {
    throw new Error('Configure Supabase avant de générer des recettes.');
  }

  const { data, error } = await supabase.functions.invoke('generate-recipes', {
    body: preferences,
  });
  if (error?.name === 'FunctionsFetchError') {
    throw new Error('La fonction Cuist\u0027o generate-recipes est injoignable. Vérifie qu’elle est déployée sur le projet Supabase.');
  }
  if (error) {
    const details = await error.context?.json?.().catch?.(() => null);
    throw new Error(details?.error || error.message || 'Impossible de générer ces recettes.');
  }
  if (!Array.isArray(data?.dishes) || data.dishes.length !== preferences.count) {
    throw new Error('La génération n’a pas renvoyé le nombre de recettes demandé.');
  }
  return data.dishes;
}

export async function generateRecipeDetails(dish) {
  if (!isSupabaseConfigured) {
    throw new Error('Configure Supabase avant de générer la recette complète.');
  }

  const { data, error } = await supabase.functions.invoke('recipe-details', {
    body: {
      title: dish.title,
      description: dish.description,
      ingredients: dish.ingredients.map((ingredient) => typeof ingredient === 'string' ? ingredient : ingredient.name),
      season: dish.season,
      caloriesPerServing: dish.caloriesPerServing,
      equipment: dish.equipment,
      avoidIngredients: dish.avoidIngredients || '',
      diet: dish.diet || 'classique',
    },
  });

  if (error) {
    const details = await error.context?.json?.().catch?.(() => null);
    throw new Error(details?.error || error.message || 'Impossible de préparer la recette complète.');
  }
  if (
    !Array.isArray(data?.ingredients) || data.ingredients.length < 5 ||
    !Array.isArray(data?.steps) || data.steps.length < 5 ||
    !Number.isInteger(data?.caloriesPerServing) ||
    !Array.isArray(data?.equipment) || data.equipment.length === 0
  ) {
    throw new Error('La recette générée est incomplète.');
  }

  return data;
}

