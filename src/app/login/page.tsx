
"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/auth-context';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { DynamicAppLogo } from '@/components/icons';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { getSettings } from '@/lib/settings-data';
import type { AppSettings } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, loading: authLoading } = useAuth();
  const router = useRouter();
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
        try {
            const appSettings = await getSettings();
            setSettings(appSettings);
        } catch (e) {
            console.error("Failed to load settings");
        } finally {
            setSettingsLoading(false);
        }
    };
    fetchSettings();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    const loggedIn = await login(email, password);
    if (!loggedIn) {
      // Error is handled by the toast in auth-context, but you could set a local error too
      setError('Email atau password salah.');
    }
    // No need to router.push here, the AuthProvider's useEffect will handle it.
    setIsSubmitting(false);
  };
  
  const isLoading = authLoading || settingsLoading;

  if (isLoading || !settings) {
    return (
        <div className="flex items-center justify-center min-h-screen bg-background">
            <Card className="w-full max-w-sm">
                <CardHeader className="text-center">
                    <div className="flex justify-center items-center gap-2 mb-4">
                        <Skeleton className="h-8 w-8 rounded-full" />
                        <Skeleton className="h-8 w-32" />
                    </div>
                    <Skeleton className="h-6 w-24 mx-auto" />
                    <Skeleton className="h-4 w-48 mx-auto mt-2" />
                </CardHeader>
                <CardContent className="space-y-4">
                     <div className="space-y-2">
                        <Skeleton className="h-4 w-16" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                     <div className="space-y-2">
                        <Skeleton className="h-4 w-16" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                     <Skeleton className="h-10 w-full" />
                </CardContent>
                 <CardFooter className="flex justify-center">
                     <Skeleton className="h-4 w-36" />
                </CardFooter>
            </Card>
        </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
            <div className="flex justify-center items-center gap-2 mb-4">
                <DynamicAppLogo logoUrl={settings.logoUrl} className="h-8 w-8 text-primary" />
                 <h1 className="text-3xl font-bold font-headline text-foreground">
                    {settings.appName}
                </h1>
            </div>
          <CardTitle>Selamat Datang</CardTitle>
          <CardDescription>Masuk untuk mengakses dasbor Anda</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            {error && (
                <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="cth: admin@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="cth: password123"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Memproses...' : 'Masuk'}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex justify-center">
          <Link href="/" className="text-sm text-muted-foreground hover:text-primary transition-colors">
            Kembali ke Halaman Utama
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
