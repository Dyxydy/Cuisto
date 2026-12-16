import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowUpRight,
  BookOpenText,
  ChefHat,
  Check,
  Heart,
  LogOut,
  Search,
  UserRoundPen,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle';

const sections = [
  {
    id: 'search',
    label: 'Chercher une recette',
    icon: Search,
    eyebrow: 'À VOS FOURNEAUX',
    title: 'Une envie en tête ?',
    description: 'Parcourez vos idées et trouvez la recette qui vous donnera envie de passer en cuisine.',
    emptyTitle: 'Votre prochaine recette commence ici',
    emptyDescription: 'La recherche de recettes sera accessible depuis cet espace.',
  },
  {
    id: 'daily',
    label: 'Plat du jour',
    icon: ChefHat,
    eyebrow: 'L’INSPIRATION DU JOUR',
    title: 'Et si on se régalait ?',
    description: 'Une nouvelle idée de plat à découvrir pour varier les plaisirs au quotidien.',
    emptyTitle: 'L’inspiration du jour arrive bientôt',
    emptyDescription: 'Retrouvez ici une suggestion de plat chaque jour.',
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

export default function MainMenu() {
  const { user, updateProfile, signOut } = useAuth();
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('search');
  const [accountOpen, setAccountOpen] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [profileError, setProfileError] = useState('');
  const [profileSaved, setProfileSaved] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const section = sections.find((item) => item.id === activeSection) || sections[0];
  const SectionIcon = section.icon;

  useEffect(() => {
    if (!accountOpen) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setAccountOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [accountOpen]);

  const openAccount = () => {
    if (!user) {
      navigate('/auth?mode=signin');
      return;
    }
    setProfileName(user.user_metadata?.full_name || '');
    setProfileError('');
    setProfileSaved(false);
    setAccountOpen(true);
  };

  const saveProfile = async (event) => {
    event.preventDefault();
    setProfileError('');
    setProfileSaved(false);
    setProfileLoading(true);
    try {
      await updateProfile(profileName);
      setProfileSaved(true);
    } catch (error) {
      setProfileError(error.message || 'Impossible de modifier le compte.');
    } finally {
      setProfileLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      setAccountOpen(false);
    } catch (error) {
      setProfileError(error.message || 'Impossible de se déconnecter.');
    }
  };

  return (
    <main className="menu-page">
      <header className="menu-topbar">
        <a href="/" className="menu-home-link" aria-label="Retour à l’accueil"><Logo /></a>
        <div className="menu-topbar-actions">
          <ThemeToggle />
          <button className="account-fab" type="button" onClick={openAccount} aria-label={user ? 'Modifier mon compte' : 'Se connecter'} title={user ? 'Modifier mon compte' : 'Se connecter'}>
            <UserRoundPen size={21} aria-hidden="true" />
          </button>
        </div>
      </header>

      <section className="menu-content" aria-live="polite">
        <div className="menu-intro">
          <span className="menu-eyebrow"><span />{section.eyebrow}</span>
          <h1>{section.title}</h1>
          <p>{section.description}</p>
        </div>
        <article className="menu-section-card">
          <div className="menu-section-card-icon"><SectionIcon size={24} strokeWidth={1.8} /></div>
          <span className="menu-card-label">{section.label}</span>
          <h2>{section.emptyTitle}</h2>
          <p>{section.emptyDescription}</p>
          <span className="menu-card-decoration" aria-hidden="true"><ArrowUpRight size={22} /></span>
        </article>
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

      {accountOpen && (
        <div className="account-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setAccountOpen(false); }}>
          <section className="account-modal" role="dialog" aria-modal="true" aria-labelledby="account-modal-title">
            <div className="account-modal-heading">
              <span className="account-modal-icon"><UserRoundPen size={21} /></span>
              <div><h2 id="account-modal-title">Mon compte</h2><p>Modifiez les informations de votre profil.</p></div>
              <button type="button" className="account-modal-close" onClick={() => setAccountOpen(false)} aria-label="Fermer"><X size={19} /></button>
            </div>
            <form onSubmit={saveProfile} className="account-form">
              <label htmlFor="profile-name">Nom affiché</label>
              <input id="profile-name" value={profileName} onChange={(event) => setProfileName(event.target.value)} autoComplete="name" required minLength={2} />
              <label htmlFor="profile-email">Adresse e-mail</label>
              <input id="profile-email" value={user?.email || ''} readOnly />
              {profileError && <p className="account-feedback is-error" role="alert"><AlertCircle size={16} />{profileError}</p>}
              {profileSaved && <p className="account-feedback is-success" role="status"><Check size={16} />Profil mis à jour.</p>}
              <button className="account-save-button" type="submit" disabled={profileLoading}>{profileLoading ? 'Enregistrement…' : 'Enregistrer les modifications'}</button>
            </form>
            <button type="button" className="account-signout-button" onClick={handleSignOut}><LogOut size={17} />Se déconnecter</button>
          </section>
        </div>
      )}
    </main>
  );
}
