
"use client";

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';

type Role = 'admin' | 'user';

interface User {
  username: string;
  role: Role;
}

interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const DUMMY_USERS: Record<string, { password: string; role: Role }> = {
  admin: { password: 'admin', role: 'admin' },
  user: { password: 'user', role: 'user' },
};

const protectedRoutes = [
    "/dashboard",
    "/bidang",
    "/urusan",
    "/tujuan",
    "/sasaran",
    "/indikator",
    "/progres",
    "/pengaturan",
];

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Failed to parse user from localStorage", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (loading) return; 

    const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));

    if (!user && isProtectedRoute) {
      router.push('/login');
    } else if (user && pathname === '/login') {
      router.push('/dashboard');
    }
  }, [user, pathname, router, loading]);

  const login = (username: string, password: string): boolean => {
    const foundUser = DUMMY_USERS[username];
    if (foundUser && foundUser.password === password) {
      const userToStore = { username, role: foundUser.role };
      setUser(userToStore);
      try {
        localStorage.setItem('user', JSON.stringify(userToStore));
      } catch (error) {
        console.error("Failed to save user to localStorage", error);
      }
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
     try {
      localStorage.removeItem('user');
    } catch (error) {
        console.error("Failed to remove user from localStorage", error);
    }
    router.push('/login');
  };

  const value = { user, login, logout };
  
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));

  if (loading && isProtectedRoute) {
    return null; // Or a loading spinner for protected routes
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
