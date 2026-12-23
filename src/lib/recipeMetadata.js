export const calorieProfiles = [
  { id: 'light', label: 'Léger', range: 'jusqu’à 400 kcal / personne' },
  { id: 'balanced', label: 'Équilibré', range: '401 à 650 kcal / personne' },
  { id: 'gourmand', label: 'Gourmand', range: 'plus de 650 kcal / personne' },
];

export function getCalorieProfile(caloriesPerServing) {
  if (!Number.isFinite(caloriesPerServing)) return null;
  if (caloriesPerServing <= 400) return calorieProfiles[0];
  if (caloriesPerServing <= 650) return calorieProfiles[1];
  return calorieProfiles[2];
}

export const equipmentLabels = {
  pan: 'Poêle',
  oven: 'Four',
  toaster: 'Grille-pain',
  air_fryer: 'Air fryer',
  other: 'Autre appareil',
};
