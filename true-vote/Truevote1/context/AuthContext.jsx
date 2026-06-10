import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../supabase/client";
import toast from "react-hot-toast";

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Register with email/password
  async function register(email, password, username) {
    try {
      // Create auth user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { username }
        }
      });

      if (authError) throw authError;

      // Create profile in database
      if (authData.user) {
        const { error: profileError } = await supabase
          .from('profiles')
          .insert([{
            id: authData.user.id,
            username: username,
            email: email,
            avatar: `https://ui-avatars.com/api/?name=${username}&background=ec4899&color=fff`
          }]);

        if (profileError) throw profileError;
        
        setCurrentUser({
          ...authData.user,
          username: username,
          avatar: `https://ui-avatars.com/api/?name=${username}&background=ec4899&color=fff`
        });
      }

      toast.success("Welcome to StreamHub!");
      return authData;
    } catch (error) {
      toast.error(error.message);
      throw error;
    }
  }

  // Login with email/password
  async function login(email, password) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;

      // Fetch user profile
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single();

      setCurrentUser({
        ...data.user,
        username: profile?.username,
        avatar: profile?.avatar,
        subscribers: profile?.subscribers
      });

      toast.success(`Welcome back, ${profile?.username}!`);
      return data;
    } catch (error) {
      toast.error("Invalid email or password");
      throw error;
    }
  }

  // Google Sign In
  async function signInWithGoogle() {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin
        }
      });

      if (error) throw error;
      
      // The redirect happens automatically
      return data;
    } catch (error) {
      toast.error(error.message);
      throw error;
    }
  }

  // Logout
  async function logout() {
    try {
      await supabase.auth.signOut();
      setCurrentUser(null);
      toast.success("Logged out");
    } catch (error) {
      toast.error(error.message);
    }
  }

  useEffect(() => {
    // Check active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        // Fetch profile
        supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single()
          .then(({ data: profile }) => {
            setCurrentUser({
              ...session.user,
              username: profile?.username,
              avatar: profile?.avatar,
              subscribers: profile?.subscribers
            });
          });
      }
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();
        
        setCurrentUser({
          ...session.user,
          username: profile?.username,
          avatar: profile?.avatar
        });
      } else {
        setCurrentUser(null);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const value = {
    currentUser,
    register,
    login,
    logout,
    signInWithGoogle,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
