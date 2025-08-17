// Mock authentication system for demo purposes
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

class MockAuthService {
  private state: AuthState = {
    user: null,
    isAuthenticated: false,
    isLoading: false
  };

  private listeners: ((state: AuthState) => void)[] = [];
  private users: Map<string, { email: string; password: string }> = new Map();

  constructor() {
    // Check for existing session
    const savedUser = localStorage.getItem('mockUser');
    if (savedUser) {
      this.state.user = JSON.parse(savedUser);
      this.state.isAuthenticated = true;
    }
  }

  subscribe(listener: (state: AuthState) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach(listener => listener({ ...this.state }));
  }

  async signUp(email: string, password: string): Promise<{ success: boolean; error?: string }> {
    this.state.isLoading = true;
    this.notify();

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    try {
      // Check if user already exists
      if (this.users.has(email)) {
        throw new Error('User already exists with this email');
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        throw new Error('Please enter a valid email address');
      }

      // Validate password
      if (password.length < 6) {
        throw new Error('Password must be at least 6 characters long');
      }

      // Create user
      this.users.set(email, { email, password });
      
      this.state.isLoading = false;
      this.notify();
      
      return { success: true };
    } catch (error) {
      this.state.isLoading = false;
      this.notify();
      return { success: false, error: (error as Error).message };
    }
  }

  async signIn(email: string, password: string): Promise<{ success: boolean; error?: string }> {
    this.state.isLoading = true;
    this.notify();

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    try {
      // Check if user exists
      const user = this.users.get(email);
      if (!user || user.password !== password) {
        throw new Error('Invalid email or password');
      }

      // Create user session
      const userData: User = {
        id: Math.random().toString(36).substr(2, 9),
        email: email,
        displayName: email.split('@')[0]
      };

      this.state.user = userData;
      this.state.isAuthenticated = true;
      this.state.isLoading = false;

      // Save to localStorage
      localStorage.setItem('mockUser', JSON.stringify(userData));
      
      this.notify();
      return { success: true };
    } catch (error) {
      this.state.isLoading = false;
      this.notify();
      return { success: false, error: (error as Error).message };
    }
  }

  async signOut(): Promise<void> {
    this.state.user = null;
    this.state.isAuthenticated = false;
    localStorage.removeItem('mockUser');
    this.notify();
  }

  getState(): AuthState {
    return { ...this.state };
  }
}

export const mockAuth = new MockAuthService();