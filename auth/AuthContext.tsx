
import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { User, UserRole } from '../types';

// --- Mock Database ---
// In a real application, this would be your backend API calls.
const mockUsers: User[] = [
  { id: '1', name: 'Admin User', email: 'admin@lms.com', role: UserRole.Admin },
  { id: '2', name: 'Creator User', email: 'creator@lms.com', role: UserRole.Creator },
  { id: '3', name: 'Learner User', email: 'learner@lms.com', role: UserRole.Learner },
];

const mockApi = {
  login: (email: string): Promise<User | undefined> => {
    console.log(`Attempting to log in: ${email}`);
    return new Promise(resolve => setTimeout(() => resolve(mockUsers.find(u => u.email === email)), 500));
  },
  signup: (name: string, email: string, role: UserRole): Promise<User> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (mockUsers.some(u => u.email === email)) {
          reject(new Error('An account with this email already exists.'));
          return;
        }
        const newUser: User = { id: String(mockUsers.length + 1), name, email, role };
        mockUsers.push(newUser);
        console.log("Updated user list:", mockUsers);
        resolve(newUser);
      }, 500);
    });
  },
  getLoggedInUser: (): Promise<User | null> => {
     return new Promise(resolve => {
        setTimeout(() => {
            const storedUser = sessionStorage.getItem('currentUser');
            resolve(storedUser ? JSON.parse(storedUser) : null);
        }, 300)
     })
  }
};
// --- End Mock Database ---

interface AuthContextType {
  currentUser: User | null;
  loading: boolean;
  login: (email: string) => Promise<User | null>;
  logout: () => void;
  signup: (name: string, email: string, role: UserRole) => Promise<User>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkUser = async () => {
        const user = await mockApi.getLoggedInUser();
        setCurrentUser(user);
        setLoading(false);
    }
    checkUser();
  }, [])

  const login = async (email: string): Promise<User | null> => {
    const user = await mockApi.login(email);
    if (user) {
      setCurrentUser(user);
      sessionStorage.setItem('currentUser', JSON.stringify(user));
    }
    return user;
  };

  const logout = () => {
    setCurrentUser(null);
    sessionStorage.removeItem('currentUser');
  };

  const signup = async (name: string, email: string, role: UserRole): Promise<User> => {
    const newUser = await mockApi.signup(name, email, role);
    setCurrentUser(newUser);
    sessionStorage.setItem('currentUser', JSON.stringify(newUser));
    return newUser;
  };

  const value = {
    currentUser,
    loading,
    login,
    logout,
    signup,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
