import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { UserProfile } from '../lib/db';

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  session: any | null;
  loading: boolean;
  signIn: (email: string, farmName?: string) => Promise<void>;
  login: (userData: UserProfile) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('kukusoft_current_user');
    try {
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [session, setSession] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setSession(session);
      if (session?.user) {
        const profile: UserProfile = {
          id: session.user.id,
          name: session.user.user_metadata?.full_name || 'Farmer',
          email: session.user.email!,
          farm_name: session.user.user_metadata?.farm_name || 'My Farm',
          created_at: new Date().toISOString()
        };
        setUser(profile);
        localStorage.setItem('kukusoft_current_user', JSON.stringify(profile));
      }
      setLoading(false);
    };

    initAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session?.user) {
        const profile: UserProfile = {
          id: session.user.id,
          name: session.user.user_metadata?.full_name || 'Farmer',
          email: session.user.email!,
          farm_name: session.user.user_metadata?.farm_name || 'My Farm',
          created_at: new Date().toISOString()
        };
        setUser(profile);
        localStorage.setItem('kukusoft_current_user', JSON.stringify(profile));
      } else {
        // Only clear if not in "offline/local" mode? 
        // No, if the user explicitly signing out of Supabase, we probably should clear.
        // But for this app, we might want to keep the local user if they logged in manually.
        const isLocal = localStorage.getItem('kukusoft_is_local') === 'true';
        if (!isLocal) {
          setUser(null);
          localStorage.removeItem('kukusoft_current_user');
        }
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, farmName?: string) => {
    const { error } = await supabase.auth.signInWithOtp({ 
      email,
      options: {
        data: {
          farm_name: farmName,
          full_name: email.split('@')[0]
        }
      }
    });
    if (error) throw error;
  };

  const login = (userData: UserProfile) => {
    setUser(userData);
    localStorage.setItem('kukusoft_current_user', JSON.stringify(userData));
    localStorage.setItem('kukusoft_is_local', 'true');
  };

  const logout = async () => {
    try {
      await supabase.auth.signOut();
    } catch (e) {
      console.error('Sign out error', e);
    }
    setUser(null);
    localStorage.removeItem('kukusoft_current_user');
    localStorage.removeItem('kukusoft_is_local');
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      isAuthenticated: !!user, 
      session, 
      loading,
      signIn, 
      login, 
      logout 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }
  return context;
}
