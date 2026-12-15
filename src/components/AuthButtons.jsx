import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { ChefHat, Mail, User as UserIcon, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const AuthButtons = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  if (user) {
    return (
      <div className="d-flex align-items-center gap-3 bg-white p-2 pe-4 rounded-full shadow-sm border border-slate-100">
        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-amber-500 to-orange-500 text-white flex items-center justify-center font-bold text-sm shadow-md">
          {user.user_metadata?.full_name ? user.user_metadata.full_name.charAt(0).toUpperCase() : <UserIcon className="w-5 h-5" />}
        </div>
        <div className="text-start">
          <p className="text-sm font-bold text-slate-900 m-0 leading-tight">
            {user.user_metadata?.full_name || 'Chef Cuisinier'}
          </p>
          <p className="text-xs text-slate-400 m-0">{user.email}</p>
        </div>
        <button
          onClick={signOut}
          className="btn btn-light rounded-circle p-2 ms-2 text-slate-500 hover:text-rose-600 transition border-0"
          title="Se déconnecter"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="d-flex flex-column flex-sm-row gap-3 w-100 max-w-md">
      <button
        onClick={() => navigate('/auth?mode=signup')}
        className="btn-gradient-primary py-3 px-4 rounded-4 text-white font-bold shadow-lg shadow-amber-500/30 border-0 flex-grow-1 d-flex align-items-center justify-content-center gap-2"
        type="button"
      >
        <ChefHat className="w-5 h-5" />
        <span>Créer un compte</span>
      </button>
      <button
        onClick={() => navigate('/auth?mode=signin')}
        className="btn-gradient-secondary py-3 px-4 rounded-4 text-slate-800 font-semibold border border-slate-200/80 flex-grow-1 d-flex align-items-center justify-content-center gap-2"
        type="button"
      >
        <Mail className="w-5 h-5 text-slate-500" />
        <span>Se connecter</span>
      </button>
    </div>
  );
};

export default AuthButtons;