
"use client";

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { User as FirebaseUser, onAuthStateChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { auth } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';

type Role = 'admin' | 'user';

interface AppUser {
  email: string;
  role: Role;
}

interface AuthContextType {
  user: AppUser | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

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
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser: FirebaseUser | null) => {
      if (firebaseUser && firebaseUser.email) {
        const role: Role = firebaseUser.email === 'admin@iku.com' ? 'admin' : 'user';
        setUser({ email: firebaseUser.email, role: role });
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    // This effect now ONLY handles redirection for unauthenticated users on protected routes,
    // and authenticated users on public/login routes. It no longer contains role-specific logic.
    if (loading) return;

    const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));

    if (!user && isProtectedRoute) {
      router.push('/login');
    } else if (user && (pathname === '/login' || pathname === '/')) {
      router.push('/dashboard');
    }
  }, [user, loading, pathname, router]);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
        await signInWithEmailAndPassword(auth, email, password);
        return true;
    } catch (error: any) {
        let errorMessage = "Terjadi kesalahan saat login.";
        if (error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
            errorMessage = "Email atau password yang Anda masukkan salah.";
        }
        console.error("Firebase login error:", error);
        return false;
    }
  };

  const logout = async () => {
    try {
        await signOut(auth);
        router.push('/login');
    } catch(error) {
        console.error("Error signing out: ", error);
        toast({
            title: "Error",
            description: "Gagal untuk logout.",
            variant: "destructive",
        });
    }
  };

  const value = { user, login, logout, loading };

  // While the context is loading, we can return null to avoid flashing content.
  // The useEffect above will handle redirection once loading is complete.
  if (loading && protectedRoutes.some(route => pathname.startsWith(route))) {
    return null;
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
