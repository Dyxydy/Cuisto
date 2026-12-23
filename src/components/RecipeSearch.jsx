import { useState } from 'react';
import {
  AlertCircle, ArrowLeft, ArrowRight, CalendarDays, Check, ChefHat, Clock3,
  CookingPot, Fish, Flame, Leaf, LoaderCircle, RefreshCw, Salad, Search,
  SlidersHorizontal, Snowflake, Sparkles, Sprout, Star, Sun, Utensils,
} from 'lucide-react';
import { generateRecipes } from '../lib/aiClient';
import { getCalorieProfile } from '../lib/recipeMetadata';
import { DishPhoto } from './DailyDishes';
import EquipmentBadges from './EquipmentBadges';

const steps = [
  { title: 'Vos ingrédients', caption: 'Le point de départ de vos recettes' },
  { title: 'Vos envies', caption: 'Saison, calories et cuisine' },
  { title: 'À éviter', caption: 'Allergènes et ingrédients exclus' },
  { title: 'Combien de recettes ?', caption: 'On passe aux fourneaux' },
];

const seasons = [
  { id: 'general', label: 'Toute l’année', icon: CalendarDays },
  { id: 'printemps', label: 'Printemps', icon: Sprout },
  { id: 'été', label: 'Été', icon: Sun },
  { id: 'automne', label: 'Automne', icon: Leaf },
  { id: 'hiver', label: 'Hiver', icon: Snowflake },
];
const diets = [
  { id: 'classique', label: 'Basique · de tout', icon: Utensils },
  { id: 'vegetarien', label: 'Végétarien', icon: Salad },
  { id: 'vegan', label: 'Vegan', icon: Leaf },
  { id: 'pescetarien', label: 'Pescétarien', icon: Fish },
];
const equipmentOptions = [
  { id: 'pan', label: 'Poêle', icon: Flame },
  { id: 'oven', label: 'Four', icon: Sun },
  { id: 'toaster', label: 'Grille-pain', icon: Sparkles },
  { id: 'air_fryer', label: 'Air fryer', icon: Flame },
  { id: 'other', label: 'Autre appareil', icon: CookingPot },
];
const difficulties = [
  { id: 'indifferent', label: 'Surprends-moi', icon: Sparkles },
  { id: 'Facile', label: 'Facile', icon: Leaf },
  { id: 'Intermédiaire', label: 'Intermédiaire', icon: ChefHat },
  { id: 'Avancé', label: 'Avancé', icon: Flame },
  { id: 'Expert', label: 'Expert', icon: Star },
];
const timeOptions = [15, 30, 45, 60, 90, 120];
const calorieProfiles = [
  { id: 'healthy', label: 'Healthy', description: 'Jusqu’à 400 kcal', min: 50, max: 400 },
  { id: 'moyen', label: 'Moyen', description: '401 à 650 kcal', min: 401, max: 650 },
  { id: 'gras', label: 'Gras / gourmand', description: 'Plus de 650 kcal', min: 651, max: 2000 },
];

function ChoiceGroup({ label, options, value, onChange, multiple = false, hint, icon: GroupIcon }) {
  const selected = (id) => multiple ? value.includes(id) : value === id;
  const choose = (id) => {
    if (!multiple) return onChange(id);
    onChange(selected(id) ? value.filter((item) => item !== id) : [...value, id]);
  };
  return (
    <fieldset className="recipe-choice-group">
      <legend><span className="recipe-choice-legend">{GroupIcon && <GroupIcon size={17} aria-hidden="true" />}{label}</span></legend>
      {hint && <p>{hint}</p>}
      <div className="recipe-choice-options">
        {options.map((option) => (
          <button
            className={`recipe-choice-chip ${selected(option.id) ? 'is-selected' : ''}`}
            key={option.id}
            type="button"
            aria-pressed={selected(option.id)}
            onClick={() => choose(option.id)}
          >
            {selected(option.id) && <Check size={15} aria-hidden="true" />}
            {option.icon && <option.icon size={16} aria-hidden="true" />}
            <span>{option.label}</span>
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function RecipeResultCard({ recipe, index, onOpen }) {
  const profile = getCalorieProfile(recipe.caloriesPerServing);
  const season = recipe.season || 'Toute l’année';
  return (
    <article
      className="menu-section-card daily-dish-card"
      role="button"
      tabIndex={0}
      aria-haspopup="dialog"
      aria-label={`Voir la recette : ${recipe.title}`}
      onClick={() => onOpen(recipe)}
      onKeyDown={(event) => {
        if (event.target === event.currentTarget && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault();
          onOpen(recipe);
        }
      }}
    >
      <div className="daily-dish-visual">
        <DishPhoto dish={recipe} />
        <span className="daily-dish-number">{String(index + 1).padStart(2, '0')}</span>
        <span className="daily-dish-season"><Leaf size={13} /> {season}</span>
      </div>
      <div className="daily-dish-body">
        <h2>{recipe.title}</h2>
        <p className="daily-dish-description">{recipe.description}</p>
        <div className="daily-dish-extras">
          {profile && <span className={`calorie-profile-badge is-${profile.id}`}><span>{profile.label}</span><strong>≈ {recipe.caloriesPerServing} kcal / personne</strong></span>}
          <EquipmentBadges equipment={recipe.equipment || []} compact />
        </div>
        <div className="daily-dish-ingredients" aria-label="Ingrédients principaux">
          {(recipe.ingredients || []).map((ingredient) => <span key={ingredient}>{ingredient}</span>)}
        </div>
        <div className="daily-dish-ratings">
          <div className="daily-dish-rating">
            <div className="daily-rating-heading"><span>Durée estimée</span><strong>{recipe.durationMinutes} min</strong></div>
            <div className="recipe-result-rating" aria-label={`${recipe.durationMinutes} minutes`}><Clock3 size={15} /><span>{recipe.durationMinutes <= 30 ? 'Rapide' : recipe.durationMinutes <= 60 ? 'Modérée' : 'À savourer'}</span></div>
          </div>
          <div className="daily-dish-rating">
            <div className="daily-rating-heading"><span>Complexité</span><strong>{recipe.difficulty}</strong></div>
            <div className="recipe-result-rating"><ChefHat size={15} /><span>À votre niveau</span></div>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function RecipeSearch({ onOpenRecipe }) {
  const [step, setStep] = useState(0);
  const [ingredients, setIngredients] = useState('');
  const [season, setSeason] = useState('general');
  const [calorieMode, setCalorieMode] = useState('profile');
  const [calorieProfile, setCalorieProfile] = useState('moyen');
  const [calorieRange, setCalorieRange] = useState({ min: '350', max: '700' });
  const [equipment, setEquipment] = useState([]);
  const [diet, setDiet] = useState('classique');
  const [difficulty, setDifficulty] = useState('indifferent');
  const [maxTime, setMaxTime] = useState(45);
  const [avoid, setAvoid] = useState('');
  const [count, setCount] = useState(3);
  const [result, setResult] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const generate = async () => {
    const minCalories = calorieMode === 'range' ? Number(calorieRange.min) : calorieProfiles.find((item) => item.id === calorieProfile).min;
    const maxCalories = calorieMode === 'range' ? Number(calorieRange.max) : calorieProfiles.find((item) => item.id === calorieProfile).max;
    if (!Number.isInteger(minCalories) || !Number.isInteger(maxCalories) || minCalories < 50 || maxCalories > 2000 || minCalories > maxCalories) {
      setStep(1);
      setError('Choisissez une fourchette de calories valide, entre 50 et 2 000 kcal par personne.');
      return;
    }
    setLoading(true);
    setError('');
    setResult([]);
    try {
      const dishes = await generateRecipes({
        ingredients, season, minCalories, maxCalories, equipment, diet,
        difficulty, maxTime, avoid, count,
      });
      setResult(dishes.map((dish, index) => ({
        ...dish,
        id: `search-${Date.now()}-${index}`,
        season: season === 'general' ? 'Toute l’année' : season,
        avoidIngredients: avoid,
        diet,
      })));
    } catch (generationError) {
      setError(generationError.message || 'Impossible de générer ces recettes pour le moment.');
    } finally {
      setLoading(false);
    }
  };

  const next = () => {
    setError('');
    if (step === 0 && !ingredients.trim()) {
      setError('Indique au moins un ingrédient pour commencer.');
      return;
    }
    setStep((current) => Math.min(current + 1, steps.length - 1));
  };

  return (
    <section className="recipe-search" aria-label="Recherche personnalisée de recettes">
      {!result.length && !loading && (
        <div className="recipe-wizard">
          <div className="recipe-wizard-progress" aria-label={`Étape ${step + 1} sur ${steps.length}`}>
            {steps.map((item, index) => (
              <div className={`recipe-wizard-progress-step ${index <= step ? 'is-current' : ''} ${index < step ? 'is-complete' : ''}`} key={item.title}>
                <span>{index < step ? <Check size={14} /> : index + 1}</span>
                <small>{item.title}</small>
              </div>
            ))}
          </div>

          <div className="recipe-wizard-panel" key={step}>
            <span className="recipe-wizard-step-label">Étape {step + 1} · {steps.length}</span>
            <h2 className="recipe-wizard-title">{step === 1 && <SlidersHorizontal size={23} aria-hidden="true" />}{steps[step].title}</h2>
            <p className="recipe-wizard-caption">{steps[step].caption}</p>

            {step === 0 && <label className="recipe-prompt-field">
              <span>Quels ingrédients avez-vous envie d’utiliser ?</span>
              <textarea value={ingredients} onChange={(event) => setIngredients(event.target.value)} rows="5" maxLength="700" placeholder="Ex. tomates, pois chiches, feta, citron… Vous pouvez aussi préciser les quantités ou ce qu’il faut finir dans le frigo." autoFocus />
              <small>Sépare les ingrédients par une virgule. Plus tu donnes de détails, plus les idées seront adaptées.</small>
            </label>}

            {step === 1 && <div className="recipe-preferences">
              <ChoiceGroup label="Période" options={seasons} value={season} onChange={setSeason} hint="Choisis une saison ou des plats adaptés toute l’année." icon={CalendarDays} />
              <fieldset className="recipe-choice-group">
                <legend><span className="recipe-choice-legend"><Flame size={17} aria-hidden="true" />Calories visées par personne</span></legend>
                <div className="recipe-mode-tabs" role="group" aria-label="Mode de sélection des calories">
                  <button type="button" className={calorieMode === 'profile' ? 'is-active' : ''} onClick={() => setCalorieMode('profile')}>Profil alimentaire</button>
                  <button type="button" className={calorieMode === 'range' ? 'is-active' : ''} onClick={() => setCalorieMode('range')}>Fourchette kcal</button>
                </div>
                {calorieMode === 'profile' ? <div className="recipe-profile-options">
                  {calorieProfiles.map((profile) => {
                    const ProfileIcon = profile.id === 'healthy' ? Salad : profile.id === 'moyen' ? Sparkles : Flame;
                    return <button key={profile.id} type="button" className={`recipe-profile-option ${calorieProfile === profile.id ? 'is-selected' : ''}`} aria-pressed={calorieProfile === profile.id} onClick={() => setCalorieProfile(profile.id)}><span className="recipe-profile-icon"><ProfileIcon size={17} /></span><strong>{profile.label}</strong><span>{profile.description}</span></button>;
                  })}
                </div> : <div className="recipe-calorie-range">
                  <label>Minimum<input type="number" min="50" max="2000" step="10" value={calorieRange.min} onChange={(event) => setCalorieRange({ ...calorieRange, min: event.target.value })} /></label>
                  <span>à</span>
                  <label>Maximum<input type="number" min="50" max="2000" step="10" value={calorieRange.max} onChange={(event) => setCalorieRange({ ...calorieRange, max: event.target.value })} /></label>
                  <small>kcal par personne</small>
                </div>}
              </fieldset>
              <ChoiceGroup label="Ustensiles à disposition" options={equipmentOptions} value={equipment} onChange={setEquipment} multiple hint="Sélectionne les appareils que tu veux utiliser. Sans sélection, toutes les options sont possibles." icon={Utensils} />
              <ChoiceGroup label="Type de repas" options={diets} value={diet} onChange={setDiet} icon={Salad} />
              <ChoiceGroup label="Complexité" options={difficulties} value={difficulty} onChange={setDifficulty} icon={ChefHat} />
              <fieldset className="recipe-choice-group">
                <legend><span className="recipe-choice-legend"><Clock3 size={17} aria-hidden="true" />Temps maximum en cuisine</span></legend>
                <div className="recipe-choice-options recipe-time-options">{timeOptions.map((minutes) => <button type="button" key={minutes} className={`recipe-choice-chip ${maxTime === minutes ? 'is-selected' : ''}`} aria-pressed={maxTime === minutes} onClick={() => setMaxTime(minutes)}><Clock3 size={14} />{minutes} min</button>)}</div>
              </fieldset>
            </div>}

            {step === 2 && <label className="recipe-prompt-field">
              <span>Y a-t-il des ingrédients ou allergènes à éviter ?</span>
              <textarea value={avoid} onChange={(event) => setAvoid(event.target.value)} rows="5" maxLength="500" placeholder="Ex. arachides, fruits de mer, coriandre…" autoFocus />
              <small>Indique les aliments à exclure. En cas d’allergie, vérifie toujours les ingrédients et les traces sur les emballages.</small>
            </label>}

            {step === 3 && <div className="recipe-count-picker">
              <p>Combien d’idées souhaites-tu recevoir ?</p>
              <div className="recipe-count-options">{[1, 2, 3, 4, 5, 6].map((number) => <button type="button" key={number} className={count === number ? 'is-selected' : ''} aria-pressed={count === number} onClick={() => setCount(number)}>{number}</button>)}</div>
              <div className="recipe-summary"><Sparkles size={18} /><span>On prépare <strong>{count} {count > 1 ? 'recettes' : 'recette'}</strong> avec {ingredients.trim()}.</span></div>
            </div>}

            {error && <p className="recipe-search-error" role="alert"><AlertCircle size={18} />{error}</p>}
            <div className="recipe-wizard-actions">
              {step > 0 && <button className="recipe-wizard-back" type="button" onClick={() => { setError(''); setStep((current) => current - 1); }}><ArrowLeft size={16} />Retour</button>}
              {step < steps.length - 1 ? <button className="recipe-wizard-next" type="button" onClick={next}>Continuer<ArrowRight size={16} /></button> : <button className="recipe-wizard-next" type="button" onClick={generate}><Sparkles size={16} />Générer mes recettes</button>}
            </div>
          </div>
        </div>
      )}

      {loading && <div className="recipe-search-loading"><LoaderCircle size={22} /><p>Cuist’O imagine des recettes avec tes critères…</p><div className="daily-dishes-grid" aria-hidden="true">{[0, 1, 2].slice(0, count).map((item) => <div className="daily-dish-skeleton" key={item}><span /><span /><span /><span /></div>)}</div></div>}

      {result.length > 0 && !loading && <div className="recipe-search-results">
        <div className="recipe-search-results-heading"><div><span className="menu-eyebrow"><span />TES IDÉES SUR MESURE</span><h2>{result.length} {result.length > 1 ? 'recettes à découvrir' : 'recette à découvrir'}</h2></div><button className="daily-refresh-button" type="button" onClick={generate}><RefreshCw size={16} />Autres idées</button></div>
        <div className="daily-dishes-grid" aria-live="polite">{result.map((recipe, index) => <RecipeResultCard key={recipe.id} recipe={recipe} index={index} onOpen={onOpenRecipe} />)}</div>
        <button className="recipe-search-edit" type="button" onClick={() => { setResult([]); setStep(0); setError(''); }}><Search size={16} />Modifier mes critères</button>
      </div>}

    </section>
  );
}
