const FAVORITES_PREFIX = 'cuisto_favorites_v1_';

function favoritesKey(userId) {
  return `${FAVORITES_PREFIX}${userId || 'guest'}`;
}

export function readFavoriteRecipes(userId) {
  try {
    const saved = JSON.parse(localStorage.getItem(favoritesKey(userId)) || '[]');
    return Array.isArray(saved)
      ? saved.filter((recipe) => recipe && typeof recipe === 'object' && !Array.isArray(recipe) && typeof recipe.id === 'string' && typeof recipe.title === 'string')
      : [];
  } catch {
    return [];
  }
}

export function writeFavoriteRecipes(userId, recipes) {
  localStorage.setItem(favoritesKey(userId), JSON.stringify(recipes));
}
