"use client";

import type { User, UserRole } from '@/lib/types';
import { mockUsers } from '@/lib/mock-data';
import { useRouter, usePathname } from 'next/navigation'; // Added usePathname
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface AuthContextType {
  currentUser: User | null;
  login: (email: string, role: UserRole) => Promise<boolean>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname(); // Get current pathname

  useEffect(() => {
    // Try to load user from localStorage on initial load
    try {
      const storedUser = localStorage.getItem('currentUser');
      if (storedUser) {
        const user: User = JSON.parse(storedUser);
        // Basic validation of stored user object
        if (user && user.id && user.email && user.role) {
          setCurrentUser(user);
        } else {
          localStorage.removeItem('currentUser'); // Clear invalid data
        }
      }
    } catch (error) {
      console.error("Error loading user from localStorage:", error);
      localStorage.removeItem('currentUser');
    }
    setLoading(false); // Ensure loading is set to false after initial check
  }, []); // Empty dependency array ensures this runs once on mount

  const login = async (email: string, role: UserRole): Promise<boolean> => {
    setLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));
    const user = mockUsers.find(u => u.email === email && u.role === role);
    
    if (user) {
      setCurrentUser(user);
      try {
        localStorage.setItem('currentUser', JSON.stringify(user));
      } catch (error) {
        console.error("Error saving user to localStorage:", error);
      }
      setLoading(false); // Set loading false after successful login attempt

      // Redirect based on role or previous path if redirect query param exists
      const searchParams = new URLSearchParams(window.location.search);
      const redirectPath = searchParams.get('redirect');

      if (redirectPath) {
        router.push(redirectPath);
      } else {
        switch (user.role) {
          case 'student':
            router.push('/student/dashboard');
            break;
          case 'mentor':
            router.push('/mentor/dashboard');
            break;
          case 'admin':
            router.push('/'); // Redirect admin to landing page
            break;
          default:
            router.push('/'); 
        }
      }
      return true;
    }
    setLoading(false); // Also set loading false if login fails
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem('currentUser');
    } catch (error) {
      console.error("Error removing user from localStorage:", error);
    }
    setLoading(false); // Ensure loading state is false on logout
    router.push('/'); // Redirect to landing page on logout
  };

  return (
    <AuthContext.Provider value={{ currentUser, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};