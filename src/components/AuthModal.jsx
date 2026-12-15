import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { X, Mail, Lock, User, Eye, EyeOff, ArrowRight, Loader2 } from 'lucide-react';

const AuthModal = ({
  isOpen,
  onClose,
  initialMode = 'signin'
}) => {
  const { user, signIn, signUp, isLoading } = useAuth();
  const [mode, setMode] = useState(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    username: '',
    password: '',
    confirm_password: '',
    gender: ''
  });

  const handleClose = () => {
    setMode('signin');
    setShowPassword(false);
    setShowConfirmPassword(false);
    setFormData({
      full_name: '',
      email: '',
      username: '',
      password: '',
      confirm_password: '',
      gender: ''
    });
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormData(prev => ({
      ...prev,
      isLoading: true
    }));

    try {
      if (mode === 'signup') {
        // Validate signup form
        if (!formData.full_name.trim()) throw new Error('Veuillez entrer votre nom.');
        if (!formData.email.trim()) throw new Error('Veuillez entrer votre email.');
        if (!formData.password || formData.password.length < 6) throw new Error('Le mot de passe doit faire au moins 6 caractères.');
        if (formData.password !== formData.confirm_password) throw new Error('Les mots de passe ne correspondent pas.');

        await signUp({
          full_name: formData.full_name,
          email: formData.email,
          password: formData.password,
          gender: formData.gender
        });
      } else {
        // Validate signin form
        if (!formData.username.trim()) throw new Error('Veuillez entrer votre nom d utilisateur.');
        if (!formData.password) throw new Error('Veuillez entrer votre mot de passe.');
      }

      onClose();
    } catch (err) {
      // Error handled by onClose or displayed
    } finally {
      setFormData(prev => ({
        ...prev,
        isLoading: false
      }));
    }
  };

  const toggleMode = () => {
    setMode(mode === 'signup' ? 'signin' : 'signup');
    setShowPassword(false);
    setShowConfirmPassword(false);
    setFormData({
      full_name: '',
      email: '',
      username: '',
      password: '',
      confirm_password: '',
      gender: ''
    });
  };

  if (!isOpen) return null;

  // Determine transition classes based on mode change direction
  const getPageClasses = (currentMode) => {
    if (currentMode === 'signup') {
      // Signup slides in from right with amber/orange background
      return {
        signup: 'transform translate-x-full opacity-0 transition-all duration-500 ease-out',
        signin: 'transform translate-x-full opacity-0 transition-all duration-500 ease-out'
      };
    }
    // Signin slides in from left with white background
    return {
      signup: 'transform -translate-x-full opacity-0 transition-all duration-500 ease-out',
      signin: 'transform translate-x-full opacity-0 transition-all duration-500 ease-out'
    };
  };

  const classes = getPageClasses(mode);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
      {/* Background overlay with subtle gradient */}
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-sm pointer-events-auto"
        onClick={handleClose}
      />

      {/* Modal container */}
      <div
        className="
          fixed inset-0 z-50 pointer-events-auto overflow-hidden
          transition-all duration-500 ease-out
        "
      >

        {/* Signup page - slides in from right with amber/orange theme */}
        {mode === 'signup' && (
          <div
            className="
              w-full max-w-md max-h-screen bg-amber-50 rounded-2xl p-8
              transform translate-x-full opacity-0
              transition-all duration-500 ease-out
              border-l 4 border-amber-600
            "
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-2xl font-bold text-slate-900 text-center mb-6">
              Créer un compte
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Nom complet
                </label>
                <input
                  type="text"
                  name="full_name"
                  required
                  value={formData.full_name || ''}
                  onChange={(e) =>
                    setFormData({ ...formData, full_name: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-xl border border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-colors"
                  placeholder="Paul Bocuse"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Adresse e-mail
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email || ''}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-xl border border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-colors"
                  placeholder="chef@cuisto.fr"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Mot de passe
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    required
                    value={formData.password || ''}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                    className="w-full px-4 py-3 rounded-xl border border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-colors pr-12"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(true)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-amber-500 text-sm hover:text-amber-600 focus:outline-none"
                  >
                    <Eye className="w-4 h-4" />
                    <EyeOff className="w-4 h-4 hidden" />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Confirmer le mot de passe
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirm_password"
                    required
                    value={formData.confirm_password || ''}
                    onChange={(e) =>
                      setFormData({ ...formData, confirm_password: e.target.value })
                    }
                    className="w-full px-4 py-3 rounded-xl border border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-colors pr-12"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(true)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-amber-500 text-sm hover:text-amber-600 focus:outline-none"
                  >
                    <Eye className="w-4 h-4" />
                    <EyeOff className="w-4 h-4 hidden" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Genre</label>
                  <div className="space-y-2">
                    <label className="flex items-center px-3 py-2 rounded-full border border-slate-300 bg-slate-50">
                      <input
                        type="radio"
                        name="gender"
                        value="homme"
                        checked={formData.gender === 'homme'}
                        onChange={(e) =>
                          setFormData({ ...formData, gender: e.target.value })
                        }
                        className="rounded-inner w-4 h-4 cursor-pointer accent-amber-600"
                      />
                      Homme
                    </label>
                    <label className="flex items-center px-3 py-2 rounded-full border border-slate-300 bg-slate-50">
                      <input
                        type="radio"
                        name="gender"
                        value="femme"
                        checked={formData.gender === 'femme'}
                        onChange={(e) =>
                          setFormData({ ...formData, gender: e.target.value })
                        }
                        className="rounded-inner w-4 h-4 cursor-pointer accent-amber-600"
                      />
                      Femme
                    </label>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Conditions d'utilisation
                  </label>
                  <input
                    type="checkbox"
                    name="terms"
                    checked={true}
                    className="rounded border-amber-500 w-4 h-4 cursor-pointer border-amber-500 focus:ring-amber-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={formData.isLoading}
                className="w-full py-3 px-6 rounded-3xl bg-gradient-to-r from-amber-600 to-orange-500 text-white font-bold text-sm mt-6 hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {formData.isLoading ? (
                  <Loader2 className="w-5 h-5 me-2 animate-spin" />
                ) : (
                  <span>Inscription</span>
                )}
              </button>
            </form>

            <p className="text-center text-sm text-slate-500 mt-6">
              Déjà un compte ? <span
                onClick={() => setMode('signin')}
                className="text-amber-600 font-medium transition-colors"
              >Se connecter</span>
            </p>
          </div>
        )}

        {/* Signin page - slides in from left with white background and fade */}
        {mode === 'signin' && (
          <div
            className="
              w-full max-w-md max-h-screen bg-white rounded-2xl p-8
              transform translate-x-full opacity-0
              transition-all duration-500 ease-out
              border-r 4 border-amber-200
            "
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-2xl font-bold text-slate-900 text-center mb-6">
              Se connecter
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Nom d'utilisateur
                </label>
                <input
                  type="text"
                  name="username"
                  required
                  value={formData.username || ''}
                  onChange={(e) =>
                    setFormData({ ...formData, username: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-colors"
                  placeholder="Votre nom d'utilisateur"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Mot de passe
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    required
                    value={formData.password || ''}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-colors pr-12"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(true)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-amber-500 text-sm hover:text-amber-600 focus:outline-none"
                  >
                    <Eye className="w-4 h-4" />
                    <EyeOff className="w-4 h-4 hidden" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between mb-4">
                <label className="text-xs text-slate-500">
                  <input
                    type="checkbox"
                    name="remember"
                    checked={true}
                    className="w-4 h-4 rounded border-slate-300 cursor-pointer border-slate-300 focus:ring-amber-500"
                  /> Se souvenir de moi
                </label>
                <a
                  href="#"
                  className="text-amber-500 hover:text-amber-600 text-sm transition-colors forgot-pass"
                >
                  Mot de passe oublié ?
                </a>
              </div>

              <button
                type="submit"
                disabled={formData.isLoading}
                className="w-full py-3 px-6 rounded-3xl bg-gradient-to-r from-amber-600 to-orange-500 text-white font-bold text-sm mt-6 hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {formData.isLoading ? (
                  <Loader2 className="w-5 h-5 me-2 animate-spin" />
                ) : (
                  <span>Se connecter</span>
                )}
              </button>
            </form>

            <p className="text-center text-sm text-slate-500 mt-6">
              Pas encore de compte ? <span
                onClick={() => setMode('signup')}
                className="text-amber-600 font-medium transition-colors"
              >S'inscrire</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthModal;