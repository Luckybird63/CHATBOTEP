import { useState, useEffect } from 'react';
import { mockAuth } from '../lib/mockAuth';

interface User {
  id: string;
  email: string;
  displayName?: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export const useAuth = () => {
  const [authState, setAuthState] = useState<AuthState>(mockAuth.getState());

  useEffect(() => {
    const unsubscribe = mockAuth.subscribe(setAuthState);
    return unsubscribe;
  }, []);

  const signUp = async (email: string, password: string) => {
    return await mockAuth.signUp(email, password);
  };

  const signIn = async (email: string, password: string) => {
    return await mockAuth.signIn(email, password);
  };

  const signOut = async () => {
    await mockAuth.signOut();
  };

  return {
    ...authState,
    signUp,
    signIn,
    signOut
  };
};