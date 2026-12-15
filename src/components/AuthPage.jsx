import { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, AlertCircle, CheckCircle, Loader2, Mail, User as UserIcon, Lock, ChefHat, Shield, Zap, UserCheck, XCircle } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';

const AuthPage = () => {
  const { user, signUp, signIn } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [mode, setMode] = useState('signin');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isAnimating, setIsAnimating] = useState(false);
  const [prevMode, setPrevMode] = useState('signin');
  const [fieldErrors, setFieldErrors] = useState({});
  const [touchedFields, setTouchedFields] = useState({});
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [submitError, setSubmitError] = useState(false);
  const prefersReducedMotion = useRef(false);

  useEffect(() => {
    prefersReducedMotion.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  // Initialize mode from URL
  useEffect(() => {
    const urlMode = searchParams.get('mode');
    if (urlMode === 'signup' || urlMode === 'signin') {
      setMode(urlMode);
      setPrevMode(urlMode);
    }
  }, [searchParams]);

  // Update URL when mode changes
  useEffect(() => {
    if (mode !== prevMode) {
      setIsAnimating(true);
      setSearchParams({ mode });
      if (!prefersReducedMotion.current) {
        setTimeout(() => setIsAnimating(false), 400);
      } else {
        setIsAnimating(false);
      }
      setPrevMode(mode);
    }
  }, [mode, setSearchParams]);

  // Clear submit error animation
  useEffect(() => {
    if (submitError) {
      const timer = setTimeout(() => setSubmitError(false), 500);
      return () => clearTimeout(timer);
    }
  }, [submitError]);

  // Password strength calculation
  const calculatePasswordStrength = useCallback((password) => {
    let strength = 0;
    if (password.length >= 8) strength += 1;
    if (password.length >= 12) strength += 1;
    if (/[A-Z]/.test(password)) strength += 1;
    if (/[a-z]/.test(password)) strength += 1;
    if (/[0-9]/.test(password)) strength += 1;
    if (/[^A-Za-z0-9]/.test(password)) strength += 1;
    return Math.min(strength, 4);
  }, []);

  const handlePasswordChange = (e) => {
    const value = e.target.value;
    setPasswordStrength(calculatePasswordStrength(value));
  };

  // Field validation
  const validateField = useCallback((name, value) => {
    switch (name) {
      case 'full_name':
        if (!value?.trim()) return 'Le nom complet est requis.';
        if (value.trim().length < 2) return 'Le nom doit contenir au moins 2 caractères.';
        return '';
      case 'email':
        if (!value?.trim()) return 'L\'email est requis.';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Format d\'email invalide.';
        return '';
      case 'password':
        if (!value) return 'Le mot de passe est requis.';
        if (value.length < 8) return 'Minimum 8 caractères.';
        return '';
      case 'confirm_password':
        return ''; // Validated on form submit
      case 'username':
        if (!value?.trim()) return 'Nom d\'utilisateur ou email requis.';
        return '';
      case 'gender':
        if (!value) return 'Veuillez sélectionner un genre.';
        return '';
      default:
        return '';
    }
  }, []);

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouchedFields(prev => ({ ...prev, [name]: true }));
    const error = validateField(name, value);
    setFieldErrors(prev => ({ ...prev, [name]: error }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'password') {
      handlePasswordChange(e);
    }
    // Clear field error on typing
    if (fieldErrors[name]) {
      setFieldErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitError(false);

    const formData = new FormData(e.target);
    const fullName = formData.get('full_name');
    const email = formData.get('email');
    const password = formData.get('password');
    const confirmPassword = formData.get('confirm_password');
    const gender = formData.get('gender');
    const terms = formData.get('terms');

    // Validate all fields
    const errors = {};
    errors.full_name = validateField('full_name', fullName);
    errors.email = validateField('email', email);
    errors.password = validateField('password', password);
    if (password !== confirmPassword) errors.confirm_password = 'Les mots de passe ne correspondent pas.';
    if (!gender) errors.gender = 'Veuillez sélectionner un genre.';
    if (!terms) errors.terms = 'Vous devez accepter les conditions.';

    const hasErrors = Object.values(errors).some(err => err);
    if (hasErrors) {
      setFieldErrors(errors);
      setTouchedFields({ full_name: true, email: true, password: true, confirm_password: true, gender: true, terms: true });
      setError('Veuillez corriger les erreurs ci-dessus.');
      setSubmitError(true);
      return;
    }

    setIsLoading(true);

    try {
      await signUp({ full_name: fullName, email, password, gender });
      setSuccess('Compte créé avec succès ! Redirection...');
      setTimeout(() => {
        navigate('/');
      }, 1500);
    } catch (err) {
      setError(err.message || 'Une erreur est survenue lors de l\'inscription.');
      setSubmitError(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignin = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitError(false);

    const formData = new FormData(e.target);
    const username = formData.get('username');
    const password = formData.get('password');

    const errors = {};
    errors.username = validateField('username', username);
    errors.password = validateField('password', password);

    const hasErrors = Object.values(errors).some(err => err);
    if (hasErrors) {
      setFieldErrors(errors);
      setTouchedFields({ username: true, password: true });
      setError('Veuillez corriger les erreurs ci-dessus.');
      setSubmitError(true);
      return;
    }

    setIsLoading(true);

    try {
      const email = username.includes('@') ? username : `${username}@cuisto.local`;
      await signIn(email, password);
      setSuccess('Connexion réussie ! Redirection...');
      setTimeout(() => {
        navigate('/');
      }, 1500);
    } catch (err) {
      setError(err.message || 'Une erreur est survenue lors de la connexion.');
      setSubmitError(true);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMode = (newMode) => {
    if (newMode === mode) return;
    // Reset form states when switching
    setFieldErrors({});
    setTouchedFields({});
    setPasswordStrength(0);
    setError('');
    setSuccess('');
    setSubmitError(false);
    setMode(newMode);
  };

  const getStrengthColor = (strength) => {
    if (strength <= 1) return 'bg-red-500';
    if (strength === 2) return 'bg-amber-500';
    if (strength === 3) return 'bg-lime-500';
    return 'bg-emerald-500';
  };

  const getStrengthLabel = (strength) => {
    if (strength <= 1) return 'Faible';
    if (strength === 2) return 'Moyen';
    if (strength === 3) return 'Fort';
    return 'Très fort';
  };

  // Carousel images for auth background - high-quality food photography from Unsplash
  const authImages = [
    'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=1200&q=80', // Rustic kitchen ingredients
    'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200&q=80', // Fresh pasta making
    'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=1200&q=80', // Wooden table with ingredients
    'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=1200&q=80', // Chef plating dish
  ];

  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % authImages.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  if (user) {
    navigate('/', { replace: true });
    return null;
  }

  const reducedMotion = prefersReducedMotion.current;

  return (
    <div className="auth-page min-vh-100 d-flex flex-column flex-lg-row overflow-hidden">
      {/* Left Side - Carousel Background */}
      <div className="auth-carousel-side d-none d-lg-flex flex-1 position-relative overflow-hidden">
        <div className="auth-carousel position-absolute top-0 start-0 w-100 h-100">
          {authImages.map((src, idx) => (
            <img
              key={idx}
              src={src}
              alt={`Ambiance culinaire ${idx + 1}`}
              className={`auth-carousel-img position-absolute w-100 h-100 object-fit-cover transition-opacity duration-1000 ${
                idx === currentImageIndex ? 'opacity-100 z-1' : 'opacity-0 z-0'
              }`}
            />
          ))}
        </div>
        {/* Gradient overlay - subtle tint for atmosphere */}
        <div className="position-absolute top-0 start-0 w-100 h-100 bg-gradient-to-tr from-amber-900/60 via-amber-700/40 to-orange-600/20 z-2" />
        {/* Bottom black gradient fade for text readability */}
        <div className="position-absolute bottom-0 start-0 w-100 h-1/2 bg-gradient-to-t from-black/85 via-black/40 to-transparent z-3" />
        {/* Brand on carousel */}
        <div className="position-absolute bottom-0 start-0 p-5 md:p-8 z-4">
          <div className="text-white max-w-md">
            <h3 className="font-serif-title text-3xl md:text-4xl lg:text-5xl font-bold mb-3 drop-shadow-lg">
              Cuist'<span className="text-amber-300">O</span>
            </h3>
            <p className="text-amber-100 text-lg md:text-xl opacity-95 drop-shadow-md leading-relaxed">
              La cuisine simplifiée pour tous les gourmets
            </p>
          </div>
        </div>
      </div>

      {/* Right Side - Forms */}
      <div className="auth-form-side flex-1 flex items-center justify-center p-4 p-lg-8 relative overflow-hidden bg-white">
        <div className="auth-forms-container w-full max-w-md relative">

          {/* Signup Form - Slides from left */}
          <div
            className={`
              auth-form signup-form absolute w-full rounded-2xl p-8 shadow-xl transition-all duration-500 ease-out
              ${mode === 'signup'
                ? 'translate-x-0 opacity-100 z-10'
                : isAnimating && prevMode === 'signup'
                  ? '-translate-x-full opacity-0 z-0'
                  : 'translate-x-full opacity-0 z-0'
              }
              ${submitError && mode === 'signup' ? 'animate-shake' : ''}
            `}
            style={{
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              boxShadow: '0 4px 24px rgba(0, 0, 0, 0.06), 0 1px 3px rgba(0, 0, 0, 0.05)',
            }}
          >
            <div className="text-center mb-8">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-amber-500/30 animate-fade-in">
                <ChefHat className="w-7 h-7 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 animate-fade-in" style={{ animationDelay: reducedMotion ? '0ms' : '50ms' }}>Créer un compte</h2>
              <p className="text-slate-500 text-sm mt-1 animate-fade-in" style={{ animationDelay: reducedMotion ? '0ms' : '100ms' }}>Rejoignez la communauté Cuist'O</p>
            </div>

            {error && mode === 'signup' && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3 text-red-700 text-sm animate-fade-in" role="alert">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-red-500" />
                <span>{error}</span>
              </div>
            )}
            {success && mode === 'signup' && (
              <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl flex items-start gap-3 text-green-700 text-sm animate-fade-in" role="status">
                <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-green-500" />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleSignup} className="space-y-6" noValidate>
              <div className="animate-fade-in" style={{ animationDelay: reducedMotion ? '0ms' : '150ms' }}>
                <div className="auth-field">
                  <label className="auth-field-label" htmlFor="full_name">Nom complet</label>
                  <div className="auth-field-wrapper">
                    <input
                      type="text"
                      id="full_name"
                      name="full_name"
                      required
                      disabled={isLoading}
                      onBlur={handleBlur}
                      onChange={handleChange}
                      className={`auth-field-input w-full px-4 py-3 rounded-xl border transition-all duration-200 disabled:bg-slate-50 disabled:cursor-not-allowed ${
                        touchedFields.full_name && fieldErrors.full_name
                          ? 'border-red-300 bg-red-50 focus:ring-2 focus:ring-red-500 focus:border-transparent'
                          : 'border-slate-200 bg-white hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent'
                      }`}
                      placeholder=" "
                      aria-invalid={touchedFields.full_name && !!fieldErrors.full_name}
                      aria-describedby={touchedFields.full_name && fieldErrors.full_name ? 'full_name-error' : undefined}
                      autoComplete="name"
                    />
                    <UserIcon className="auth-field-icon w-5 h-5 text-slate-400 transition-colors" />
                  </div>
                  {touchedFields.full_name && fieldErrors.full_name && (
                    <p id="full_name-error" className="auth-field-error mt-1.5 text-xs text-red-600 flex items-center gap-1 animate-fade-in" role="alert">
                      <AlertCircle className="w-3 h-3" />
                      {fieldErrors.full_name}
                    </p>
                  )}
                </div>
              </div>

              <div className="animate-fade-in" style={{ animationDelay: reducedMotion ? '0ms' : '200ms' }}>
                <div className="auth-field">
                  <label className="auth-field-label" htmlFor="email">Adresse e-mail</label>
                  <div className="auth-field-wrapper">
                    <input
                      type="email"
                      id="email"
                      name="email"
                      required
                      disabled={isLoading}
                      onBlur={handleBlur}
                      onChange={handleChange}
                      className={`auth-field-input w-full px-4 py-3 rounded-xl border transition-all duration-200 disabled:bg-slate-50 disabled:cursor-not-allowed ${
                        touchedFields.email && fieldErrors.email
                          ? 'border-red-300 bg-red-50 focus:ring-2 focus:ring-red-500 focus:border-transparent'
                          : 'border-slate-200 bg-white hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent'
                      }`}
                      placeholder=" "
                      aria-invalid={touchedFields.email && !!fieldErrors.email}
                      aria-describedby={touchedFields.email && fieldErrors.email ? 'email-error' : undefined}
                      autoComplete="email"
                    />
                    <Mail className="auth-field-icon w-5 h-5 text-slate-400 transition-colors" />
                  </div>
                  {touchedFields.email && fieldErrors.email && (
                    <p id="email-error" className="auth-field-error mt-1.5 text-xs text-red-600 flex items-center gap-1 animate-fade-in" role="alert">
                      <AlertCircle className="w-3 h-3" />
                      {fieldErrors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="animate-fade-in" style={{ animationDelay: reducedMotion ? '0ms' : '250ms' }}>
                <div className="auth-field">
                  <label className="auth-field-label" htmlFor="password">Mot de passe</label>
                  <div className="auth-field-wrapper">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      id="password"
                      name="password"
                      required
                      disabled={isLoading}
                      onBlur={handleBlur}
                      onChange={handleChange}
                      className={`auth-field-input w-full px-4 py-3 rounded-xl border transition-all duration-200 disabled:bg-slate-50 disabled:cursor-not-allowed pr-12 ${
                        touchedFields.password && fieldErrors.password
                          ? 'border-red-300 bg-red-50 focus:ring-2 focus:ring-red-500 focus:border-transparent'
                          : 'border-slate-200 bg-white hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent'
                      }`}
                      placeholder=" "
                      aria-invalid={touchedFields.password && !!fieldErrors.password}
                      aria-describedby={touchedFields.password && fieldErrors.password ? 'password-error' : 'password-hint'}
                      autoComplete="new-password"
                    />
                    <Lock className="auth-field-icon w-5 h-5 text-slate-400 transition-colors" />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      disabled={isLoading}
                      className="auth-field-toggle absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-amber-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  {touchedFields.password && fieldErrors.password && (
                    <p id="password-error" className="auth-field-error mt-1.5 text-xs text-red-600 flex items-center gap-1 animate-fade-in" role="alert">
                      <AlertCircle className="w-3 h-3" />
                      {fieldErrors.password}
                    </p>
                  )}
                  {!touchedFields.password && (
                    <p id="password-hint" className="auth-field-hint mt-1.5 text-xs text-slate-400">Min. 8 caractères, majuscule, minuscule, chiffre</p>
                  )}
                  {passwordStrength > 0 && (
                    <div className="mt-3" role="progressbar" aria-valuenow={passwordStrength} aria-valuemin={0} aria-valuemax={4} aria-label="Force du mot de passe">
                      <div className="flex gap-1.5 mb-1.5">
                        {[1, 2, 3, 4].map((level) => (
                          <div
                            key={level}
                            className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                              level <= passwordStrength ? getStrengthColor(passwordStrength) : 'bg-slate-200'
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-xs text-slate-500">Force : <span className="font-medium" style={{ color: getStrengthColor(passwordStrength).replace('bg-', 'text-') }}>{getStrengthLabel(passwordStrength)}</span></p>
                    </div>
                  )}
                </div>
              </div>

              <div className="animate-fade-in" style={{ animationDelay: reducedMotion ? '0ms' : '300ms' }}>
                <div className="auth-field">
                  <label className="auth-field-label" htmlFor="confirm_password">Confirmer le mot de passe</label>
                  <div className="auth-field-wrapper">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      id="confirm_password"
                      name="confirm_password"
                      required
                      disabled={isLoading}
                      onBlur={handleBlur}
                      onChange={handleChange}
                      className={`auth-field-input w-full px-4 py-3 rounded-xl border transition-all duration-200 disabled:bg-slate-50 disabled:cursor-not-allowed pr-12 ${
                        touchedFields.confirm_password && fieldErrors.confirm_password
                          ? 'border-red-300 bg-red-50 focus:ring-2 focus:ring-red-500 focus:border-transparent'
                          : 'border-slate-200 bg-white hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent'
                      }`}
                      placeholder=" "
                      aria-invalid={touchedFields.confirm_password && !!fieldErrors.confirm_password}
                      aria-describedby={touchedFields.confirm_password && fieldErrors.confirm_password ? 'confirm_password-error' : undefined}
                      autoComplete="new-password"
                    />
                    <Lock className="auth-field-icon w-5 h-5 text-slate-400 transition-colors" />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      disabled={isLoading}
                      className="auth-field-toggle absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-amber-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      aria-label={showConfirmPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                    >
                      {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  {touchedFields.confirm_password && fieldErrors.confirm_password && (
                    <p id="confirm_password-error" className="auth-field-error mt-1.5 text-xs text-red-600 flex items-center gap-1 animate-fade-in" role="alert">
                      <AlertCircle className="w-3 h-3" />
                      {fieldErrors.confirm_password}
                    </p>
                  )}
                </div>
              </div>

              <div className="animate-fade-in" style={{ animationDelay: reducedMotion ? '0ms' : '350ms' }}>
                <div className="auth-field">
                  <label className="auth-field-label">Genre</label>
                  <div className="flex gap-3">
                    <label className={`auth-radio-option flex-1 flex items-center justify-center px-4 py-3.5 rounded-xl border-2 transition-all duration-200 cursor-pointer relative ${
                      touchedFields.gender && fieldErrors.gender
                        ? 'border-red-300 bg-red-50'
                        : 'border-slate-200 bg-white hover:border-amber-300 hover:bg-amber-50/50'
                    }`}>
                      <input
                        type="radio"
                        name="gender"
                        value="homme"
                        className="auth-radio-input w-4 h-4 accent-amber-600 mr-2"
                        onBlur={handleBlur}
                        onChange={handleChange}
                        disabled={isLoading}
                      />
                      <span className="font-medium text-slate-700 transition-colors duration-200">Homme</span>
                      <span className="auth-radio-ring absolute inset-0 rounded-xl border-2 border-transparent transition-all duration-200 pointer-events-none" aria-hidden="true" />
                    </label>
                    <label className={`auth-radio-option flex-1 flex items-center justify-center px-4 py-3.5 rounded-xl border-2 transition-all duration-200 cursor-pointer relative ${
                      touchedFields.gender && fieldErrors.gender
                        ? 'border-red-300 bg-red-50'
                        : 'border-slate-200 bg-white hover:border-amber-300 hover:bg-amber-50/50'
                    }`}>
                      <input
                        type="radio"
                        name="gender"
                        value="femme"
                        className="auth-radio-input w-4 h-4 accent-amber-600 mr-2"
                        onBlur={handleBlur}
                        onChange={handleChange}
                        disabled={isLoading}
                      />
                      <span className="font-medium text-slate-700 transition-colors duration-200">Femme</span>
                      <span className="auth-radio-ring absolute inset-0 rounded-xl border-2 border-transparent transition-all duration-200 pointer-events-none" aria-hidden="true" />
                    </label>
                  </div>
                  {touchedFields.gender && fieldErrors.gender && (
                    <p className="auth-field-error mt-1.5 text-xs text-red-600 flex items-center gap-1 animate-fade-in" role="alert">
                      <AlertCircle className="w-3 h-3" />
                      {fieldErrors.gender}
                    </p>
                  )}
                </div>
              </div>

              <div className="animate-fade-in" style={{ animationDelay: reducedMotion ? '0ms' : '400ms' }}>
                <div className="auth-field">
                  <label className="flex items-start gap-2 text-sm text-slate-600 cursor-pointer auth-checkbox-label">
                    <input
                      type="checkbox"
                      name="terms"
                      required
                      disabled={isLoading}
                      onBlur={handleBlur}
                      onChange={handleChange}
                      className={`w-4 h-4 rounded mt-0.5 cursor-pointer border transition-all duration-200 ${
                        touchedFields.terms && fieldErrors.terms
                          ? 'border-red-300 focus:ring-2 focus:ring-red-500'
                          : 'border-slate-300 focus:ring-amber-500 hover:border-amber-400'
                      } disabled:opacity-50 disabled:cursor-not-allowed accent-amber-600`}
                    />
                    <span className="leading-relaxed">
                      J'accepte les <a href="/cgu" className="text-amber-600 hover:underline hover:text-amber-700 transition-colors">CGU</a> et la <a href="/confidentialite" className="text-amber-600 hover:underline hover:text-amber-700 transition-colors">politique de confidentialité</a>
                    </span>
                  </label>
                  {touchedFields.terms && fieldErrors.terms && (
                    <p className="auth-field-error mt-1.5 text-xs text-red-600 flex items-center gap-1 ml-6 animate-fade-in" role="alert">
                      <AlertCircle className="w-3 h-3" />
                      {fieldErrors.terms}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="auth-submit-btn w-full py-3.5 px-6 rounded-xl bg-amber-600 text-white font-semibold text-sm mt-8 hover:bg-amber-700 active:bg-amber-800 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-amber-600 flex items-center justify-center gap-2 relative overflow-hidden group shadow-sm hover:shadow-md active:shadow-sm animate-fade-in"
                style={{ animationDelay: reducedMotion ? '0ms' : '450ms' }}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Création...</span>
                  </>
                ) : (
                  <>
                    <UserCheck className="w-5 h-5 group-hover:scale-110 transition-transform duration-300" />
                    <span>Créer mon compte</span>
                  </>
                )}
                <Shield className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 opacity-30 group-hover:opacity-50 transition-opacity duration-300" aria-hidden="true" />
              </button>
            </form>

            <p className="text-center text-sm text-slate-500 mt-8 animate-fade-in" style={{ animationDelay: reducedMotion ? '0ms' : '500ms' }}>
              Déjà un compte ? <button type="button" onClick={() => toggleMode('signin')} className="text-amber-600 font-medium transition-colors hover:underline hover:text-amber-700 bg-transparent border-none p-0">Se connecter</button>
            </p>
          </div>

          {/* Signin Form - Slides from right */}
          <div
            className={`
              auth-form signin-form absolute w-full rounded-2xl p-8 shadow-xl transition-all duration-500 ease-out
              ${mode === 'signin'
                ? 'translate-x-0 opacity-100 z-10'
                : isAnimating && prevMode === 'signin'
                  ? 'translate-x-full opacity-0 z-0'
                  : '-translate-x-full opacity-0 z-0'
              }
              ${submitError && mode === 'signin' ? 'animate-shake' : ''}
            `}
            style={{
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              boxShadow: '0 4px 24px rgba(0, 0, 0, 0.06), 0 1px 3px rgba(0, 0, 0, 0.05)',
            }}
          >
            <div className="text-center mb-8">
              <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-slate-200/50 animate-fade-in">
                <Lock className="w-7 h-7 text-slate-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 animate-fade-in" style={{ animationDelay: reducedMotion ? '0ms' : '50ms' }}>Se connecter</h2>
              <p className="text-slate-500 text-sm mt-1 animate-fade-in" style={{ animationDelay: reducedMotion ? '0ms' : '100ms' }}>Bienvenue de retour, Chef !</p>
            </div>

            {error && mode === 'signin' && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3 text-red-700 text-sm animate-fade-in" role="alert">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-red-500" />
                <span>{error}</span>
              </div>
            )}
            {success && mode === 'signin' && (
              <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl flex items-start gap-3 text-green-700 text-sm animate-fade-in" role="status">
                <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-green-500" />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleSignin} className="space-y-6" noValidate>
              <div className="animate-fade-in" style={{ animationDelay: reducedMotion ? '0ms' : '150ms' }}>
                <div className="auth-field">
                  <label className="auth-field-label" htmlFor="username">Nom d'utilisateur ou email</label>
                  <div className="auth-field-wrapper">
                    <input
                      type="text"
                      id="username"
                      name="username"
                      required
                      disabled={isLoading}
                      onBlur={handleBlur}
                      onChange={handleChange}
                      className={`auth-field-input w-full px-4 py-3 rounded-xl border transition-all duration-200 disabled:bg-slate-50 disabled:cursor-not-allowed ${
                        touchedFields.username && fieldErrors.username
                          ? 'border-red-300 bg-red-50 focus:ring-2 focus:ring-red-500 focus:border-transparent'
                          : 'border-slate-200 bg-white hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent'
                      }`}
                      placeholder=" "
                      autoComplete="username"
                      aria-invalid={touchedFields.username && !!fieldErrors.username}
                      aria-describedby={touchedFields.username && fieldErrors.username ? 'username-error' : undefined}
                    />
                    <UserIcon className="auth-field-icon w-5 h-5 text-slate-400 transition-colors" />
                  </div>
                  {touchedFields.username && fieldErrors.username && (
                    <p id="username-error" className="auth-field-error mt-1.5 text-xs text-red-600 flex items-center gap-1 animate-fade-in" role="alert">
                      <AlertCircle className="w-3 h-3" />
                      {fieldErrors.username}
                    </p>
                  )}
                </div>
              </div>

              <div className="animate-fade-in" style={{ animationDelay: reducedMotion ? '0ms' : '200ms' }}>
                <div className="auth-field">
                  <label className="auth-field-label" htmlFor="password-signin">Mot de passe</label>
                  <div className="auth-field-wrapper">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      id="password-signin"
                      name="password"
                      required
                      disabled={isLoading}
                      onBlur={handleBlur}
                      onChange={handleChange}
                      className={`auth-field-input w-full px-4 py-3 rounded-xl border transition-all duration-200 disabled:bg-slate-50 disabled:cursor-not-allowed pr-12 ${
                        touchedFields.password && fieldErrors.password
                          ? 'border-red-300 bg-red-50 focus:ring-2 focus:ring-red-500 focus:border-transparent'
                          : 'border-slate-200 bg-white hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent'
                      }`}
                      placeholder=" "
                      autoComplete="current-password"
                      aria-invalid={touchedFields.password && !!fieldErrors.password}
                      aria-describedby={touchedFields.password && fieldErrors.password ? 'password-error-signin' : undefined}
                    />
                    <Lock className="auth-field-icon w-5 h-5 text-slate-400 transition-colors" />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      disabled={isLoading}
                      className="auth-field-toggle absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-amber-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  {touchedFields.password && fieldErrors.password && (
                    <p id="password-error-signin" className="auth-field-error mt-1.5 text-xs text-red-600 flex items-center gap-1 animate-fade-in" role="alert">
                      <AlertCircle className="w-3 h-3" />
                      {fieldErrors.password}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between mb-6 animate-fade-in" style={{ animationDelay: reducedMotion ? '0ms' : '250ms' }}>
                <label className="text-sm text-slate-600 flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    name="remember"
                    disabled={isLoading}
                    className="w-4 h-4 rounded border-slate-300 cursor-pointer focus:ring-amber-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors hover:border-amber-400 accent-amber-600"
                  />
                  <span className="select-none">Se souvenir de moi</span>
                </label>
                <button
                  type="button"
                  className="text-amber-600 hover:text-amber-700 text-sm font-medium transition-colors bg-transparent border-none p-0"
                >
                  Mot de passe oublié ?
                </button>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="auth-submit-btn w-full py-3.5 px-6 rounded-xl bg-amber-600 text-white font-semibold text-sm mt-6 hover:bg-amber-700 active:bg-amber-800 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-amber-600 flex items-center justify-center gap-2 relative overflow-hidden group shadow-sm hover:shadow-md active:shadow-sm animate-fade-in"
                style={{ animationDelay: reducedMotion ? '0ms' : '300ms' }}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Connexion...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-5 h-5 group-hover:scale-110 transition-transform duration-300" />
                    <span>Se connecter</span>
                  </>
                )}
                <Shield className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 opacity-30 group-hover:opacity-50 transition-opacity duration-300" aria-hidden="true" />
              </button>
            </form>

            <p className="text-center text-sm text-slate-500 mt-8 animate-fade-in" style={{ animationDelay: reducedMotion ? '0ms' : '350ms' }}>
              Pas encore de compte ? <button type="button" onClick={() => toggleMode('signup')} className="text-amber-600 font-medium transition-colors hover:underline hover:text-amber-700 bg-transparent border-none p-0">S'inscrire</button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;