import { useAuth } from '../context/AuthContext';
import { ArrowRight, ChefHat, Mail, User as UserIcon, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const AuthButtons = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  if (user) {
    return (
      <div className="auth-user-card d-flex align-items-center gap-3 p-2 pe-4 rounded-full">
        <div className="auth-user-avatar w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm">
          {user.user_metadata?.full_name ? user.user_metadata.full_name.charAt(0).toUpperCase() : <UserIcon className="w-5 h-5" />}
        </div>
        <div className="text-start">
          <p className="auth-user-name text-sm font-semibold m-0 leading-tight">
            {user.user_metadata?.full_name || 'Chef Cuisinier'}
          </p>
          <p className="auth-user-email text-xs m-0">{user.email}</p>
        </div>
        <button
          onClick={signOut}
          className="auth-signout-btn btn rounded-circle p-2 ms-2 transition border-0"
          title="Se déconnecter"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="auth-entry-actions d-flex flex-column w-100 max-w-md">
      <div className="d-flex flex-column flex-sm-row gap-3 w-100">
        <button
          onClick={() => navigate('/auth?mode=signup')}
          className="btn-cta-primary py-3 px-4 rounded-4 flex-grow-1 d-flex align-items-center justify-content-center gap-2"
          type="button"
        >
          <ChefHat className="w-5 h-5" />
          <span>Créer un compte</span>
        </button>
        <button
          onClick={() => navigate('/auth?mode=signin')}
          className="btn-cta-secondary py-3 px-4 rounded-4 flex-grow-1 d-flex align-items-center justify-content-center gap-2"
          type="button"
        >
          <Mail className="w-5 h-5" />
          <span>Se connecter</span>
        </button>
      </div>
      <button className="btn-guest-entry" type="button" onClick={() => navigate('/menu')}>
        Continuer sans compte <ArrowRight size={16} aria-hidden="true" />
      </button>
    </div>
  );
};

export default AuthButtons;
