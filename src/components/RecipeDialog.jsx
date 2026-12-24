import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Bookmark, BookmarkCheck, ChefHat, Clock3, LoaderCircle, LogIn, UsersRound, X } from 'lucide-react';
import { generateRecipeDetails } from '../lib/aiClient';
import EquipmentBadges from './EquipmentBadges';
import { getCalorieProfile } from '../lib/recipeMetadata';
import { useAuth } from '../context/AuthContext';

const servingOptions = [1, 2, 4, 6, 10];
const ratingLevels = [0, 1, 2, 3, 4];

function Rating({ icon: Icon, score, label }) {
  return (
    <div className="daily-rating-icons recipe-dialog-rating-icons" role="img" aria-label={`${label} : ${score} sur 5`}>
      {ratingLevels.map((level) => <Icon key={level} className={level < score ? 'is-filled' : ''} size={18} strokeWidth={2.2} aria-hidden="true" />)}
    </div>
  );
}

function formatAmount(value) {
  return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(value);
}

function hasRecipeDetails(recipe) {
  return Array.isArray(recipe.steps) && recipe.steps.length >= 5 &&
    Array.isArray(recipe.ingredients) && recipe.ingredients.every((ingredient) => ingredient && typeof ingredient === 'object');
}

function hasRecipeMetadata(recipe) {
  return Number.isInteger(recipe.caloriesPerServing) && Array.isArray(recipe.equipment) && recipe.equipment.length > 0;
}

export default function RecipeDialog({ recipe, isFavorite, onToggleFavorite, onDetailsLoaded, onClose }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [details, setDetails] = useState(() => hasRecipeDetails(recipe) ? recipe : null);
  const [loading, setLoading] = useState(!hasRecipeDetails(recipe));
  const [error, setError] = useState('');
  const [servings, setServings] = useState(4);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const closeOnEscape = (event) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [onClose]);

  useEffect(() => {
    if (hasRecipeDetails(recipe) && hasRecipeMetadata(recipe)) {
      setDetails(recipe);
      setLoading(false);
      setError('');
      return undefined;
    }

    let active = true;
    setDetails(hasRecipeDetails(recipe) ? recipe : null);
    setLoading(true);
    setError('');
    generateRecipeDetails(recipe)
      .then((generated) => {
        if (active) {
          const updatedRecipe = { ...recipe, ...generated };
          setDetails(updatedRecipe);
          onDetailsLoaded?.(updatedRecipe);
        }
      })
      .catch((generationError) => { if (active) setError(generationError.message || 'Impossible de préparer cette recette.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [recipe, attempt, onDetailsLoaded]);

  const save = () => {
    if (!user) {
      navigate('/auth?mode=signin');
      return;
    }
    if (details) onToggleFavorite({ ...recipe, ...details });
  };
  const calorieProfile = details ? getCalorieProfile(details.caloriesPerServing) : null;

  return (
    <div className="recipe-dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="recipe-dialog" role="dialog" aria-modal="true" aria-labelledby="recipe-dialog-title">
        <header className="recipe-dialog-header">
          <div>
            <span className="recipe-dialog-kicker">Recette de saison · {recipe.season}</span>
            <h2 id="recipe-dialog-title">{recipe.title}</h2>
          </div>
          <button className="recipe-dialog-close" type="button" onClick={onClose} aria-label="Fermer la recette"><X size={20} /></button>
        </header>

        <div className="recipe-dialog-scroll">
          <p className="recipe-dialog-description">{recipe.description}</p>

          <div className="recipe-dialog-rating-grid">
            <div className="recipe-dialog-rating-card">
              <span className="recipe-dialog-label"><Clock3 size={15} /> Temps estimé</span>
              <strong>{recipe.durationMinutes < 60 ? `${recipe.durationMinutes} min` : `${Math.floor(recipe.durationMinutes / 60)} h${recipe.durationMinutes % 60 ? ` ${recipe.durationMinutes % 60}` : ''}`}</strong>
              <Rating icon={Clock3} score={recipe.clockScore} label={`Temps estimé ${recipe.durationMinutes} minutes`} />
            </div>
            <div className="recipe-dialog-rating-card">
              <span className="recipe-dialog-label"><ChefHat size={16} /> Difficulté</span>
              <strong>{recipe.difficulty}</strong>
              <Rating icon={ChefHat} score={recipe.toqueScore} label={`Difficulté ${recipe.difficulty}`} />
            </div>
          </div>

          {details && (
            <div className="recipe-dialog-extras">
              {calorieProfile && <div className={`calorie-profile-badge is-${calorieProfile.id}`}><span>Profil calorique · {calorieProfile.label}</span><strong>≈ {details.caloriesPerServing} kcal / personne</strong></div>}
              <EquipmentBadges equipment={details.equipment} />
            </div>
          )}

          <section className="recipe-dialog-section" aria-labelledby="recipe-dialog-ingredients">
            <div className="recipe-dialog-section-heading">
              <div><span className="recipe-dialog-overline">Préparation</span><h3 id="recipe-dialog-ingredients">Ingrédients</h3></div>
              <div className="servings-picker" role="group" aria-label="Nombre de personnes">
                <span><UsersRound size={15} /> Parts</span>
                {servingOptions.map((option) => (
                  <button key={option} type="button" className={servings === option ? 'is-selected' : ''} aria-pressed={servings === option} onClick={() => setServings(option)}>
                    {option}
                  </button>
                ))}
              </div>
            </div>

            {loading && <p className="recipe-dialog-loading"><LoaderCircle className="is-spinning" size={18} /> Cuist&apos;o prépare les quantités et les étapes…</p>}
            {error && !loading && (
              <div className="recipe-dialog-error" role="alert">
                <AlertCircle size={18} /><span>{error}</span>
                <button type="button" onClick={() => setAttempt((value) => value + 1)}>Réessayer</button>
              </div>
            )}

            {details && (
              <ul className="recipe-ingredient-list">
                {details.ingredients.map((ingredient, index) => {
                  const quantity = ingredient.amount * servings / (details.baseServings || 4);
                  return <li key={`${ingredient.name}-${index}`}><span>{ingredient.name}</span><strong>{formatAmount(quantity)} {ingredient.unit}</strong></li>;
                })}
              </ul>
            )}
          </section>

          {details && (
            <section className="recipe-dialog-section" aria-labelledby="recipe-dialog-steps">
              <span className="recipe-dialog-overline">À vos fourneaux</span>
              <h3 id="recipe-dialog-steps">Étapes de cuisine</h3>
              <ol className="recipe-step-list">
                {details.steps.map((step, index) => <li key={`${index}-${step}`}><span>{String(index + 1).padStart(2, '0')}</span><p>{step}</p></li>)}
              </ol>
            </section>
          )}
        </div>

        <footer className="recipe-dialog-footer">
          <button className={`recipe-bookmark-button ${isFavorite ? 'is-saved' : ''}`} type="button" onClick={save} disabled={!details}>
            {!user ? <LogIn size={18} /> : isFavorite ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
            {!user ? 'Se connecter pour enregistrer' : isFavorite ? 'Retirer des favoris' : 'Enregistrer dans mes favoris'}
          </button>
          <span className="recipe-dialog-base-note">Quantités calculées depuis une recette pour 4 personnes</span>
        </footer>
      </section>
    </div>
  );
}

