import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, role?: User['role']) => Promise<boolean>;
  register: (name: string, email: string, role: User['role'], institution: string) => Promise<boolean>;
  logout: () => void;
  switchDemoUser: (profile: 'neuro' | 'student') => void;
}

const DEMO_USERS: Record<'neuro' | 'student', User> = {
  neuro: {
    id: 'usr-neuro-01',
    name: 'Dr. Elena Rostova, MD',
    email: 'e.rostova@neuromed-institute.org',
    role: 'oncologist',
    institution: 'Institute for Advanced Neuro-Oncology',
    avatarUrl: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=120'
  },
  student: {
    id: 'usr-student-03',
    name: 'Gowtham N.D. (Lead Researcher)',
    email: 'gowthamnd06@gmail.com',
    role: 'student',
    institution: 'Department of Computer Science & Engineering',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120'
  }
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('medvision_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse user', e);
      }
    }
    // Default active user is Dr. Elena Rostova for instant ready-to-test authentication
    return DEMO_USERS.neuro;
  });

  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem('medvision_token') || 'token_demo_valid_bearer_session_jwt';
  });

  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user && token) {
      localStorage.setItem('medvision_user', JSON.stringify(user));
      localStorage.setItem('medvision_token', token);
    } else {
      localStorage.removeItem('medvision_user');
      localStorage.removeItem('medvision_token');
    }
  }, [user, token]);

  const login = async (email: string, role: User['role'] = 'radiologist'): Promise<boolean> => {
    setIsLoading(true);
    try {
      // Call backend auth API
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, role })
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        setToken(data.token);
        setIsLoading(false);
        return true;
      }
    } catch (e) {
      console.warn('Backend login fallback to local session', e);
    }

    // Fallback if server is still spinning up
    const fallbackUser: User = {
      id: `usr-${Date.now().toString(36)}`,
      name: email.split('@')[0].replace('.', ' ').toUpperCase(),
      email,
      role,
      institution: 'Academic Neuro-Oncology Center'
    };
    setUser(fallbackUser);
    setToken(`jwt_token_${Date.now()}`);
    setIsLoading(false);
    return true;
  };

  const register = async (name: string, email: string, role: User['role'], institution: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, role, institution })
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        setToken(data.token);
        setIsLoading(false);
        return true;
      }
    } catch (e) {
      console.warn('Backend register fallback', e);
    }

    const newUser: User = {
      id: `usr-${Date.now().toString(36)}`,
      name,
      email,
      role,
      institution
    };
    setUser(newUser);
    setToken(`jwt_token_${Date.now()}`);
    setIsLoading(false);
    return true;
  };

  const logout = () => {
    setUser(null);
    setToken(null);
  };

  const switchDemoUser = (profile: 'neuro' | 'student') => {
    const selected = DEMO_USERS[profile];
    setUser(selected);
    setToken(`jwt_token_${selected.id}`);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user && !!token,
        isLoading,
        login,
        register,
        logout,
        switchDemoUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
