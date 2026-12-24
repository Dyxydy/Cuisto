import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';
import BrandMark from './BrandMark';

const authImages = [
  'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=1600&q=85',
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1600&q=85',
  'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=1600&q=85',
];

function AuthField({ id, label, icon: Icon, error, children, ...inputProps }) {
  return (
    <div className="auth-field">
      <label className="auth-field-label" htmlFor={id}>{label}</label>
      <div className="auth-field-wrapper">
        {Icon && <Icon className="auth-field-icon" size={19} aria-hidden="true" />}
        {children || (
          <input
            id={id}
            className="auth-field-input"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : undefined}
            {...inputProps}
          />
        )}
      </div>
      {error && <p className="auth-field-error" id={`${id}-error`} role="alert"><AlertCircle size={14} />{error}</p>}
    </div>
  );
}

export default function AuthPage() {
  const { user, signUp, signIn } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'signup' ? 'signup' : 'signin';
  const [mode, setMode] = useState(initialMode);
  const [isSwitchingMode, setIsSwitchingMode] = useState(false);
  const [switchDirection, setSwitchDirection] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [stayAfterSignup, setStayAfterSignup] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const modeSwitchTimer = useRef(null);

  useEffect(() => {
    const urlMode = searchParams.get('mode') === 'signup' ? 'signup' : 'signin';
    setMode(urlMode);
  }, [searchParams]);

  useEffect(() => {
    if (user && !stayAfterSignup) navigate('/menu', { replace: true });
  }, [user, stayAfterSignup, navigate]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.hidden || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      setCurrentImageIndex((index) => (index + 1) % authImages.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => () => window.clearTimeout(modeSwitchTimer.current), []);

  const changeMode = (nextMode) => {
    if (nextMode === mode || isSwitchingMode) return;
    const direction = nextMode === 'signin' ? 'left' : 'right';
    const finishSwitch = () => {
      setMode(nextMode);
      setIsSwitchingMode(false);
      setSearchParams({ mode: nextMode });
      setError('');
      setSuccess('');
      setFieldErrors({});
      setShowPassword(false);
      setShowConfirmPassword(false);
    };

    setSwitchDirection(direction);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finishSwitch();
      return;
    }
    setIsSwitchingMode(true);
    modeSwitchTimer.current = window.setTimeout(finishSwitch, 220);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    const values = new FormData(event.currentTarget);
    const email = String(values.get('email') || '').trim().toLowerCase();
    const password = String(values.get('password') || '');
    const nextErrors = {};

    if (mode === 'signup') {
      const fullName = String(values.get('full_name') || '').trim();
      const gender = String(values.get('gender') || '');
      const confirmPassword = String(values.get('confirm_password') || '');
      if (fullName.length < 2) nextErrors.full_name = 'Indiquez votre nom (2 caractères minimum).';
      if (!['femme', 'homme'].includes(gender)) nextErrors.gender = 'Choisissez Fille ou Garçon.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextErrors.email = 'Saisissez une adresse e-mail valide.';
      if (password.length < 8) nextErrors.password = 'Le mot de passe doit contenir au moins 8 caractères.';
      if (confirmPassword !== password) nextErrors.confirm_password = 'Les mots de passe ne correspondent pas.';
      if (!values.get('terms')) nextErrors.terms = 'Veuillez accepter les conditions pour continuer.';
    } else {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextErrors.email = 'Saisissez une adresse e-mail valide.';
      if (!password) nextErrors.password = 'Saisissez votre mot de passe.';
    }

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      setError('Vérifiez les champs signalés puis réessayez.');
      return;
    }

    setIsLoading(true);
    try {
      if (mode === 'signup') {
        const fullName = String(values.get('full_name')).trim();
        const gender = String(values.get('gender'));
        setStayAfterSignup(true);
        await signUp(email, password, fullName, gender);
        setSuccess('Compte créé. Consultez votre e-mail pour confirmer votre adresse, puis connectez-vous ici.');
      } else {
        setStayAfterSignup(false);
        await signIn(email, password);
        setSuccess('Connexion réussie. Vous allez être redirigé…');
        window.setTimeout(() => navigate('/menu', { replace: true }), 700);
      }
    } catch (submitError) {
      setError(submitError.message || 'Une erreur est survenue. Réessayez.');
    } finally {
      setIsLoading(false);
    }
  };

  if (user && !stayAfterSignup) return null;

  return (
    <main className="auth-page">
      <section className="auth-visual" aria-label="Cuist'O, la cuisine au quotidien">
        {authImages.map((src, index) => (
          <img
            key={src}
            className={`auth-visual-image ${index === currentImageIndex ? 'is-active' : ''}`}
            src={src}
            alt=""
            aria-hidden="true"
            loading={index === 0 ? 'eager' : 'lazy'}
          />
        ))}
        <div className="auth-visual-shade" />
        <a className="auth-wordmark" href="/" aria-label="Cuist'O, accueil">
          <span className="auth-wordmark-icon"><BrandMark className="auth-brand-symbol" /></span>
          <span>Cuist'<b>O</b></span>
        </a>
        <div className="auth-visual-copy">
          <span className="auth-overline">LA CUISINE, ENFIN SIMPLIFIÉE</span>
          <h1>De bonnes idées.<br /><em>De bons petits plats.</em></h1>
          <p>Retrouvez vos recettes, composez vos menus et cuisinez à votre rythme.</p>
          <div className="auth-image-indicators" aria-label={`Photo ${currentImageIndex + 1} sur ${authImages.length}`}>
            {authImages.map((src, index) => <span key={src} className={index === currentImageIndex ? 'is-active' : ''} />)}
          </div>
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-panel-tools">
          <a href="/" className="auth-back-link"><ArrowLeft size={16} /> Accueil</a>
          <ThemeToggle />
        </div>

        <div className={`auth-card auth-card-redesigned is-${mode}`}>
          <div className="auth-mobile-brand"><BrandMark className="auth-mobile-symbol" /> Cuist'<b>O</b></div>
          <div className="auth-mode-switch" role="tablist" aria-label="Mode d’authentification">
            <button type="button" role="tab" disabled={isSwitchingMode} aria-selected={mode === 'signin'} className={mode === 'signin' ? 'is-active' : ''} onClick={() => changeMode('signin')}>Connexion</button>
            <button type="button" role="tab" disabled={isSwitchingMode} aria-selected={mode === 'signup'} className={mode === 'signup' ? 'is-active' : ''} onClick={() => changeMode('signup')}>Inscription</button>
          </div>

          <div
            className={`auth-mode-content ${isSwitchingMode ? `is-exiting-${switchDirection}` : switchDirection ? `is-entering-from-${switchDirection === 'left' ? 'right' : 'left'}` : ''}`.trim()}
            aria-busy={isSwitchingMode}
          >
          <div className="auth-card-heading">
            <span className="auth-card-icon">{mode === 'signup' ? <BrandMark className="auth-card-brand-symbol" /> : <LockKeyhole size={21} />}</span>
            <div>
              <h2>{mode === 'signup' ? 'Bienvenue chez Cuist’O' : 'Ravi de vous revoir'}</h2>
              <p>{mode === 'signup' ? 'Créez votre compte pour vous lancer.' : 'Connectez-vous pour retrouver votre cuisine.'}</p>
            </div>
          </div>

          {error && <div className="auth-alert-error auth-alert-redesigned" role="alert"><AlertCircle size={18} /><span>{error}</span></div>}
          {success && <div className="auth-alert-success auth-alert-redesigned" role="status"><CheckCircle size={18} /><span>{success}</span></div>}

          <form className="auth-form-redesigned" onSubmit={handleSubmit} noValidate>
            {mode === 'signup' && (
              <AuthField
                id="full_name"
                name="full_name"
                label="Nom complet"
                icon={UserRound}
                placeholder="Camille Martin"
                autoComplete="name"
                disabled={isLoading}
                error={fieldErrors.full_name}
              />
            )}

            {mode === 'signup' && (
              <AuthField id="auth-gender" name="gender" label="Sexe" icon={UserRound} error={fieldErrors.gender}>
                <select
                  id="auth-gender"
                  name="gender"
                  className="auth-field-input"
                  defaultValue=""
                  disabled={isLoading}
                  aria-invalid={Boolean(fieldErrors.gender)}
                  aria-describedby={fieldErrors.gender ? 'auth-gender-error' : undefined}
                >
                  <option value="" disabled>Choisissez une option</option>
                  <option value="femme">Fille</option>
                  <option value="homme">Garçon</option>
                </select>
              </AuthField>
            )}

            <AuthField
              id="auth-email"
              name="email"
              type="email"
              label="Adresse e-mail"
              icon={Mail}
              placeholder="vous@exemple.fr"
              autoComplete="email"
              inputMode="email"
              disabled={isLoading}
              error={fieldErrors.email}
            />

            <AuthField
              id="auth-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              label="Mot de passe"
              icon={LockKeyhole}
              placeholder={mode === 'signup' ? '8 caractères minimum' : 'Votre mot de passe'}
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              disabled={isLoading}
              error={fieldErrors.password}
            >
              <input
                id="auth-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                className="auth-field-input auth-password-input"
                placeholder={mode === 'signup' ? '8 caractères minimum' : 'Votre mot de passe'}
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                disabled={isLoading}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? 'auth-password-error' : undefined}
              />
              <button
                type="button"
                className="auth-field-toggle auth-password-visibility"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                aria-pressed={showPassword}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </AuthField>

            {mode === 'signup' && (
              <AuthField
                id="auth-confirm-password"
                name="confirm_password"
                type={showConfirmPassword ? 'text' : 'password'}
                label="Confirmer le mot de passe"
                icon={LockKeyhole}
                placeholder="Répétez le mot de passe"
                autoComplete="new-password"
                disabled={isLoading}
                error={fieldErrors.confirm_password}
              >
                <input
                  id="auth-confirm-password"
                  name="confirm_password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  className="auth-field-input auth-password-input"
                  placeholder="Répétez le mot de passe"
                  autoComplete="new-password"
                  disabled={isLoading}
                  aria-invalid={Boolean(fieldErrors.confirm_password)}
                  aria-describedby={fieldErrors.confirm_password ? 'auth-confirm-password-error' : undefined}
                />
                <button
                  type="button"
                  className="auth-field-toggle auth-password-visibility"
                  onClick={() => setShowConfirmPassword((value) => !value)}
                  aria-label={showConfirmPassword ? 'Masquer la confirmation' : 'Afficher la confirmation'}
                  aria-pressed={showConfirmPassword}
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </AuthField>
            )}

            {mode === 'signup' && (
              <div className="auth-terms-field">
                <label className="auth-terms-label">
                  <input type="checkbox" name="terms" disabled={isLoading} aria-invalid={Boolean(fieldErrors.terms)} aria-describedby={fieldErrors.terms ? 'auth-terms-error' : undefined} />
                  <span>J’accepte les <a href="/cgu">conditions d’utilisation</a> et la <a href="/confidentialite">politique de confidentialité</a>.</span>
                </label>
                {fieldErrors.terms && <p className="auth-field-error" id="auth-terms-error" role="alert"><AlertCircle size={14} />{fieldErrors.terms}</p>}
              </div>
            )}

            <button type="submit" className="auth-submit-btn auth-submit-redesigned" disabled={isLoading}>
              {isLoading ? <BrandMark className="auth-loading-mark" /> : <span>{mode === 'signup' ? 'Créer mon compte' : 'Se connecter'}</span>}
              {!isLoading && <ArrowRight size={18} aria-hidden="true" />}
              {isLoading && <span>{mode === 'signup' ? 'Création du compte…' : 'Connexion…'}</span>}
            </button>
          </form>

          <p className="auth-switch-copy">
            {mode === 'signup' ? 'Vous avez déjà un compte ?' : 'Nouveau sur Cuist’O ?'}{' '}
            <button type="button" disabled={isSwitchingMode} onClick={() => changeMode(mode === 'signup' ? 'signin' : 'signup')}>
              {mode === 'signup' ? 'Se connecter' : 'Créer un compte'}
            </button>
          </p>
          <p className="auth-privacy-note">Vos informations restent privées et sécurisées.</p>
          </div>
        </div>
        <p className="auth-panel-footer">© 2026 Cuist’O · Fait pour les gourmets</p>
      </section>
    </main>
  );
}
