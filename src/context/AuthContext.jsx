import { createContext, useContext, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../supabase/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);

  async function loadUserProfile(authUser) {
    if (!authUser || !supabase) {
      setUser(null);
      setUserRole(null);
      setLoading(false);
      return;
    }

    const enrichedUser = {
      ...authUser,
      uid: authUser.id,
      displayName: authUser.user_metadata?.full_name || authUser.email?.split('@')[0] || 'Guest',
    };
    setUser(enrichedUser);

    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('role, full_name')
        .eq('id', authUser.id)
        .maybeSingle();

      if (profile?.full_name) {
        enrichedUser.displayName = profile.full_name;
        setUser({ ...enrichedUser });
      }
      setUserRole(profile?.role || 'customer');
    } catch {
      setUserRole('customer');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      loadUserProfile(session?.user || null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      loadUserProfile(session?.user || null);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function login(email, password) {
    if (!supabase) throw new Error('Supabase is not configured.');
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data.user;
  }

  async function registerCustomer({ name, email, password, phone, birthday }) {
    if (!supabase) throw new Error('Supabase is not configured.');
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name,
          phone: phone || '',
          birthday: birthday || '',
        },
      },
    });
    if (error) throw error;
    return data.user;
  }

  async function logout() {
    if (!supabase) return;
    await supabase.auth.signOut();
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        userRole,
        isAdmin: userRole === 'admin',
        loading,
        login,
        registerCustomer,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
