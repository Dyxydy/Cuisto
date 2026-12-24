import { useState, useEffect, createContext, useContext } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return undefined;
    }

    let active = true;
    supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (!active) return;
      if (error) console.error('Impossible de restaurer la session Supabase.', error);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  // Inscription
  const signUp = async (email, password, name, gender) => {
    if (!isSupabaseConfigured) throw new Error('Le service d’authentification Supabase n’est pas configuré.');
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: name, gender },
        emailRedirectTo: new URL('/auth?mode=signin', window.location.origin).toString(),
      },
    });
    if (error) throw error;
    return data;
  };

  // Connexion
  const signIn = async (email, password) => {
    if (!isSupabaseConfigured) throw new Error('Le service d’authentification Supabase n’est pas configuré.');
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  };

  // Déconnexion
  const signOut = async () => {
    if (!isSupabaseConfigured) throw new Error('Le service d’authentification Supabase n’est pas configuré.');
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  const updateProfile = async (fullName, avatarUrl, gender) => {
    const name = typeof fullName === 'string' ? fullName.trim() : '';
    const userMetadata = {
      ...user?.user_metadata,
      full_name: name,
      ...(avatarUrl !== undefined ? { avatar_url: avatarUrl } : {}),
      ...(gender !== undefined ? { gender } : {}),
    };
    if (!name) throw new Error('Le nom ne peut pas être vide.');

    if (!isSupabaseConfigured) throw new Error('Le service d’authentification Supabase n’est pas configuré.');
    if (!user) throw new Error('Connectez-vous pour modifier votre compte.');
    const { data, error } = await supabase.auth.updateUser({ data: userMetadata });
    if (error) throw error;
    setUser(data.user);
    return data.user;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signUp,
        signIn,
        signOut,
        updateProfile,
        isSupabaseConfigured,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
