import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  BookOpenText,
  ChefHat,
  DoorOpen,
  Heart,
  Search,
  UserRoundPen,
} from 'lucide-react';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle';
import DailyDishes from './DailyDishes';
import RecipeSearch from './RecipeSearch';
import RecipeDialog from './RecipeDialog';
import EquipmentBadges from './EquipmentBadges';
import BrandMark from './BrandMark';
import { useAuth } from '../context/AuthContext';
import { readFavoriteRecipes, writeFavoriteRecipes } from '../lib/favorites';
import { calorieProfiles, getCalorieProfile } from '../lib/recipeMetadata';

const sections = [
  {
    id: 'search',
    label: 'Chercher une recette',
    icon: Search,
    eyebrow: 'À VOS FOURNEAUX',
    title: 'Une envie en tête ?',
    description: 'Indiquez ce que vous avez sous la main et vos envies. Cuist’O imagine des recettes rien que pour vous.',
  },
  {
    id: 'daily',
    label: 'Plat du jour',
    icon: ChefHat,
    eyebrow: 'L’INSPIRATION DU JOUR',
    title: 'Et si on se régalait ?',
    description: 'Trois idées de plats de saison, imaginées par Cuist\u0027o pour varier les plaisirs.',
    emptyTitle: 'Trois idées de saison',
    emptyDescription: 'Des plats inspirés des produits de saison.',
  },
  {
    id: 'favorites',
    label: 'Mes favoris',
    icon: Heart,
    eyebrow: 'VOS INCONTOURNABLES',
    title: 'Vos recettes préférées',
    description: 'Retrouvez au même endroit les recettes que vous aimez refaire.',
    emptyTitle: 'Vos favoris prendront place ici',
    emptyDescription: 'Enregistrez une recette pour la retrouver facilement.',
  },
  {
    id: 'journal',
    label: 'Journal',
    icon: BookOpenText,
    eyebrow: 'VOTRE CARNET DE CUISINE',
    title: 'Gardez une trace de vos essais',
    description: 'Notez vos découvertes, vos ajustements et les plats à refaire.',
    emptyTitle: 'Votre journal de cuisine',
    emptyDescription: 'Vos notes et vos expériences culinaires apparaîtront ici.',
  },
];

const journalEntries = [
  {
    title: 'Lancement du site',
    date: '15/12/26',
    dateTime: '2026-12-15',
    description: 'Cuist’O ouvre ses portes : découvrez un nouvel espace pour trouver des idées de recettes, garder vos favoris et suivre vos inspirations culinaires.',
  },
  {
    title: 'Découverte au grand public',
    date: '25/12/2026',
    dateTime: '2026-12-25',
    description: 'Cuist’O est désormais accessible au grand public. Explorez les recettes, trouvez l’inspiration et composez vos menus au quotidien.',
  },
];

export default function MainMenu() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [activeSection, setActiveSection] = useState('search');
  const [favorites, setFavorites] = useState(() => user ? readFavoriteRecipes(user.id) : []);
  const [activeRecipe, setActiveRecipe] = useState(null);
  const [welcomeVisible, setWelcomeVisible] = useState(false);
  const [favoriteSeasonFilter, setFavoriteSeasonFilter] = useState('all');
  const [favoriteCalorieFilter, setFavoriteCalorieFilter] = useState('all');
  const section = sections.find((item) => item.id === activeSection) || sections[0];
  const SectionIcon = section.icon;
  const closeRecipe = useCallback(() => setActiveRecipe(null), []);

  useEffect(() => {
    setFavorites(user ? readFavoriteRecipes(user.id) : []);
  }, [user?.id]);

  useEffect(() => {
    if (authLoading || !user) return undefined;
    setWelcomeVisible(true);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timeout = window.setTimeout(() => setWelcomeVisible(false), reducedMotion ? 450 : 1900);
    return () => window.clearTimeout(timeout);
  }, [authLoading, user?.id]);

  const toggleFavorite = (recipe) => {
    if (!user) {
      navigate('/auth?mode=signin');
      return;
    }
    const alreadySaved = favorites.some((favorite) => favorite.id === recipe.id);
    const nextFavorites = alreadySaved
      ? favorites.filter((favorite) => favorite.id !== recipe.id)
      : [{ ...recipe, savedAt: new Date().toISOString() }, ...favorites];
    writeFavoriteRecipes(user?.id, nextFavorites);
    setFavorites(nextFavorites);
  };

  const onRecipeDetailsLoaded = useCallback((recipe) => {
    setActiveRecipe((current) => current?.id === recipe.id ? recipe : current);
    if (!user || !favorites.some((favorite) => favorite.id === recipe.id)) return;
    const updatedFavorites = favorites.map((favorite) => favorite.id === recipe.id ? { ...favorite, ...recipe } : favorite);
    writeFavoriteRecipes(user?.id, updatedFavorites);
    setFavorites(updatedFavorites);
  }, [favorites, user]);

  const openAccount = () => {
    if (authLoading) return;
    if (user) navigate('/user', { viewTransition: true });
    else navigate('/auth?mode=signin');
  };
  const profileName = typeof user?.user_metadata?.full_name === 'string' ? user.user_metadata.full_name.trim() : '';
  const greetingName = profileName || user?.email?.split('@')[0] || 'chef';

  const favoriteSeasons = [...new Set(favorites.map((recipe) => recipe.season).filter(Boolean))];
  const filteredFavorites = favorites.filter((recipe) => {
    const profile = getCalorieProfile(recipe.caloriesPerServing);
    return (favoriteSeasonFilter === 'all' || recipe.season === favoriteSeasonFilter) &&
      (favoriteCalorieFilter === 'all' || profile?.id === favoriteCalorieFilter);
  });

  return (
    <main className={`menu-page ${activeSection === 'search' ? 'is-search-page' : ''} ${welcomeVisible ? 'has-welcome-screen' : ''}`}>
      {welcomeVisible && (
        <div className="menu-welcome-screen" role="status" aria-live="polite">
          <div className="menu-welcome-content">
            <BrandMark className="menu-welcome-mark" />
            <span className="menu-welcome-brand">Cuist’O</span>
            <p>Quoi de neuf, {greetingName} ?</p>
          </div>
        </div>
      )}
      <header className="menu-topbar">
        <a href="/" className="menu-home-link" aria-label="Retour à l’accueil"><Logo /></a>
        <div className="menu-topbar-actions">
          <ThemeToggle />
          <button className="account-fab" type="button" onClick={openAccount} disabled={authLoading} aria-label={authLoading ? 'Chargement du compte' : user ? 'Modifier mon profil' : 'Se connecter'} title={authLoading ? 'Chargement du compte' : user ? 'Modifier mon profil' : 'Se connecter'}>
            {user ? <UserRoundPen size={21} aria-hidden="true" /> : <DoorOpen size={21} aria-hidden="true" />}
          </button>
        </div>
      </header>

      <section key={activeSection} className={`menu-content ${activeSection === 'journal' ? 'is-journal' : ''} ${activeSection === 'daily' ? 'is-daily' : ''} ${activeSection === 'search' ? 'is-search' : ''}`} aria-live="polite">
        {activeSection === 'search' ? null : activeSection === 'journal' ? (
          <header className="journal-masthead"><span>Cuist’O · Actualités</span><h1>Le journal</h1></header>
        ) : (
          <div className="menu-intro">
            <span className="menu-eyebrow"><span />{section.eyebrow}</span>
            <h1>{section.title}</h1>
            <p>{section.description}</p>
          </div>
        )}
        {activeSection === 'daily' ? (
          <DailyDishes onOpenRecipe={setActiveRecipe} />
        ) : activeSection === 'search' ? (
          <RecipeSearch onOpenRecipe={setActiveRecipe} />
        ) : activeSection === 'journal' ? (
          <div className="journal-entries" aria-label="Informations du journal">
            {journalEntries.map((entry) => (
              <article className="menu-section-card journal-entry" key={entry.title}>
                <time className="menu-card-label" dateTime={entry.dateTime}>{entry.date}</time>
                <h2>{entry.title}</h2>
                <p>{entry.description}</p>
              </article>
            ))}
          </div>
        ) : activeSection === 'favorites' ? (
          !user ? (
            <div className="favorites-empty-state">
              <span className="menu-section-card-icon"><Heart size={23} /></span>
              <h2>Connectez-vous pour vos favoris</h2>
              <p>Créez un compte ou connectez-vous pour enregistrer vos recettes préférées.</p>
              <button type="button" onClick={() => navigate('/auth?mode=signin')}>Se connecter</button>
            </div>
          ) : favorites.length ? (
            <div className="favorite-library">
              <div className="favorite-filters" aria-label="Filtrer les favoris">
                <label className="favorite-filter">
                  <span>Saison</span>
                  <select value={favoriteSeasonFilter} onChange={(event) => setFavoriteSeasonFilter(event.target.value)}>
                    <option value="all">Toutes les saisons</option>
                    {favoriteSeasons.map((season) => <option value={season} key={season}>{season}</option>)}
                  </select>
                </label>
                <label className="favorite-filter">
                  <span>Profil calorique</span>
                  <select value={favoriteCalorieFilter} onChange={(event) => setFavoriteCalorieFilter(event.target.value)}>
                    <option value="all">Tous les profils</option>
                    {calorieProfiles.map((profile) => <option value={profile.id} key={profile.id}>{profile.label}</option>)}
                  </select>
                </label>
              </div>
              <div className="favorite-recipes-grid" aria-label="Recettes enregistrées">
                {filteredFavorites.length ? filteredFavorites.map((recipe) => {
                  const profile = getCalorieProfile(recipe.caloriesPerServing);
                  return (
                    <article
                      className="favorite-recipe-card"
                      key={recipe.id}
                      role="button"
                      tabIndex={0}
                      aria-haspopup="dialog"
                      aria-label={`Ouvrir la recette ${recipe.title}`}
                      onClick={() => setActiveRecipe(recipe)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          setActiveRecipe(recipe);
                        }
                      }}
                    >
                      <span className="favorite-recipe-season"><Heart size={13} fill="currentColor" /> {recipe.season}</span>
                      <h2>{recipe.title}</h2>
                      <p>{recipe.description}</p>
                      <span className="favorite-recipe-meta">{recipe.durationMinutes} min · {recipe.difficulty}</span>
                      <span className={`calorie-profile-badge is-${profile?.id || 'unknown'}`}>
                        <span>{profile?.label || 'Profil calorique à compléter'}</span>
                        {profile && <strong>≈ {recipe.caloriesPerServing} kcal / personne</strong>}
                      </span>
                      <EquipmentBadges equipment={recipe.equipment || []} compact />
                    </article>
                  );
                }) : (
                  <div className="favorite-filter-empty">
                    <p>Aucune recette ne correspond à ces filtres.</p>
                    <button type="button" onClick={() => { setFavoriteSeasonFilter('all'); setFavoriteCalorieFilter('all'); }}>Réinitialiser les filtres</button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="favorites-empty-state">
              <span className="menu-section-card-icon"><Heart size={23} /></span>
              <h2>Votre carnet de recettes commence ici</h2>
              <p>Enregistrez une recette avec son signet pour la retrouver à tout moment.</p>
              <button type="button" onClick={() => setActiveSection('daily')}>Découvrir les plats de saison</button>
            </div>
          )
        ) : (
          <article className="menu-section-card">
            <div className="menu-section-card-icon"><SectionIcon size={24} strokeWidth={1.8} /></div>
            <span className="menu-card-label">{section.label}</span>
            <h2>{section.emptyTitle}</h2>
            <p>{section.emptyDescription}</p>
            <span className="menu-card-decoration" aria-hidden="true"><ArrowUpRight size={22} /></span>
          </article>
        )}
      </section>

      <nav className="main-bottom-nav" aria-label="Menu principal">
        {sections.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            className={`main-nav-item ${activeSection === id ? 'is-active' : ''}`}
            aria-current={activeSection === id ? 'page' : undefined}
            onClick={() => setActiveSection(id)}
          >
            <Icon size={20} strokeWidth={activeSection === id ? 2.2 : 1.8} aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      {activeRecipe && (
        <RecipeDialog
          key={activeRecipe.id}
          recipe={activeRecipe}
          isFavorite={favorites.some((favorite) => favorite.id === activeRecipe.id)}
          onToggleFavorite={toggleFavorite}
          onDetailsLoaded={onRecipeDetailsLoaded}
          onClose={closeRecipe}
        />
      )}
    </main>
  );
}

