import { useState, useEffect, createContext, useContext } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Mock database d'utilisateurs locaux (pour la démo en mode hors-ligne ou sans clé)
  const [mockUsers, setMockUsers] = useState(() => {
    const saved = localStorage.getItem('cuisto_mock_users');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    if (isSupabaseConfigured) {
      // Supabase Réel
      supabase.auth.getSession().then(({ data: { session } }) => {
        setUser(session?.user ?? null);
        setLoading(false);
      });

      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        setUser(session?.user ?? null);
        setLoading(false);
      });

      return () => subscription.unsubscribe();
    } else {
      // Mock Local
      const savedUser = localStorage.getItem('cuisto_current_user');
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
      setLoading(false);
    }
  }, []);

  // Inscription
  const signUp = async (email, password, name) => {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: name },
        },
      });
      if (error) throw error;
      return data;
    } else {
      // Mock Inscription
      if (mockUsers.some((u) => u.email === email)) {
        throw new Error('Un compte existe déjà avec cet e-mail.');
      }
      const newUser = { id: Date.now().toString(), email, user_metadata: { full_name: name } };
      const updatedMock = [...mockUsers, { ...newUser, password }];
      setMockUsers(updatedMock);
      localStorage.setItem('cuisto_mock_users', JSON.stringify(updatedMock));

      // Connexion auto
      setUser(newUser);
      localStorage.setItem('cuisto_current_user', JSON.stringify(newUser));
      return { user: newUser };
    }
  };

  // Connexion
  const signIn = async (email, password) => {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      return data;
    } else {
      // Mock Connexion
      const foundUser = mockUsers.find((u) => u.email === email && u.password === password);
      if (!foundUser) {
        throw new Error('Identifiants incorrects (Email ou mot de passe).');
      }
      const { password: _, ...userData } = foundUser;
      setUser(userData);
      localStorage.setItem('cuisto_current_user', JSON.stringify(userData));
      return { user: userData };
    }
  };

  // Déconnexion
  const signOut = async () => {
    if (isSupabaseConfigured) {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    } else {
      setUser(null);
      localStorage.removeItem('cuisto_current_user');
    }
  };

  const updateProfile = async (fullName) => {
    const name = fullName.trim();
    if (!name) throw new Error('Le nom ne peut pas être vide.');

    if (isSupabaseConfigured) {
      const { data, error } = await supabase.auth.updateUser({ data: { full_name: name } });
      if (error) throw error;
      setUser(data.user);
      return data.user;
    }

    if (!user) throw new Error('Connectez-vous pour modifier votre compte.');
    const updatedUser = { ...user, user_metadata: { ...user.user_metadata, full_name: name } };
    const updatedUsers = mockUsers.map((entry) => entry.id === user.id
      ? { ...entry, user_metadata: updatedUser.user_metadata }
      : entry);
    setMockUsers(updatedUsers);
    setUser(updatedUser);
    localStorage.setItem('cuisto_mock_users', JSON.stringify(updatedUsers));
    localStorage.setItem('cuisto_current_user', JSON.stringify(updatedUser));
    return updatedUser;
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
