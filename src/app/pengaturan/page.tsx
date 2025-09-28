
"use client";

import { useState, useEffect } from 'react';
import { useForm, Controller } from "react-hook-form";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/auth-context";
import { getSettings, saveSettings } from '@/lib/settings-data';
import type { AppSettings } from '@/lib/types';
import { useRouter } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';

// This component will render the skeleton loader
const SettingsSkeleton = () => (
  <div className="flex flex-col h-full">
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 md:px-8">
      <div className="flex-1">
        <h1 className="text-2xl font-bold font-headline">Pengaturan Aplikasi</h1>
      </div>
    </header>
    <main className="flex-1 p-4 md:p-8">
        <Card>
            <CardHeader>
                <Skeleton className="h-8 w-1/3" />
                <Skeleton className="h-4 w-2/3 mt-2" />
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
                <div className="space-y-2">
                    <Skeleton className="h-4 w-1/4" />
                    <Skeleton className="h-10 w-full" />
                </div>
                 <div className="space-y-2">
                    <Skeleton className="h-4 w-1/4" />
                    <Skeleton className="h-10 w-full" />
                </div>
                 <div className="space-y-2">
                    <Skeleton className="h-4 w-1/4" />
                    <Skeleton className="h-20 w-full" />
                </div>
            </CardContent>
        </Card>
    </main>
  </div>
);


export default function PengaturanPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [settingsLoading, setSettingsLoading] = useState(true);
  const { control, handleSubmit, reset, formState: { errors, isDirty, isSubmitting } } = useForm<AppSettings>();

  useEffect(() => {
    // Wait until authentication is resolved before doing anything
    if (authLoading) {
      return;
    }

    // If auth is resolved, but there's no user or the user is not an admin, redirect.
    if (!user || user.role !== 'admin') {
      router.push('/dashboard');
      return; // Stop execution to prevent fetching settings
    }

    // If we reach here, user is an admin. Proceed to fetch settings.
    const fetchSettings = async () => {
      try {
        const currentSettings = await getSettings();
        reset(currentSettings);
      } catch (error) {
        toast({
          title: "Error",
          description: "Gagal memuat pengaturan dari database.",
          variant: "destructive",
        });
      } finally {
        setSettingsLoading(false);
      }
    };
    
    fetchSettings();
    
  }, [user, authLoading, router, reset, toast]);

  const onSubmit = async (data: AppSettings) => {
    try {
        await saveSettings(data);
        reset(data); // reset form to the new values to make isDirty false
        toast({
          title: "Sukses",
          description: "Pengaturan berhasil disimpan. Mungkin diperlukan refresh halaman untuk melihat semua perubahan.",
        });
    } catch (error) {
        toast({
            title: "Error",
            description: "Gagal menyimpan pengaturan.",
            variant: "destructive",
        });
    }
  };
  
  // While auth is loading OR user is confirmed as admin but settings are still loading, show skeleton.
  if (authLoading || settingsLoading) {
    return <SettingsSkeleton />;
  }

  // If we reach here, it means auth is done, user is an admin, and settings are loaded.
  // We add an extra check just in case.
  if (user?.role !== 'admin') {
    return <SettingsSkeleton />; // Or null, to prevent flash of content before redirect completes.
  }

  return (
    <div className="flex flex-col h-full">
      <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 md:px-8">
        <div className="flex-1">
          <h1 className="text-2xl font-bold font-headline">Pengaturan Aplikasi</h1>
        </div>
      </header>
      <main className="flex-1 p-4 md:p-8">
        <Card>
          <CardHeader>
            <CardTitle>Kustomisasi Tampilan dan Teks</CardTitle>
            <CardDescription>
              Ubah teks, judul, dan logo yang ditampilkan di halaman utama dan bagian lain aplikasi.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="appName">Nama Aplikasi</Label>
                <Controller
                  name="appName"
                  control={control}
                  rules={{ required: "Nama aplikasi tidak boleh kosong" }}
                  render={({ field }) => <Input id="appName" {...field} />}
                />
                {errors.appName && <p className="text-sm text-destructive">{errors.appName.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="logoUrl">URL Logo</Label>
                <Controller
                  name="logoUrl"
                  control={control}
                  render={({ field }) => <Input id="logoUrl" {...field} placeholder="https://example.com/logo.png" />}
                />
                <p className="text-xs text-muted-foreground">Kosongkan untuk menggunakan logo default. Pastikan URL dapat diakses publik.</p>
              </div>

               <div className="space-y-2">
                <Label htmlFor="publicPageTitle">Judul Halaman Utama</Label>
                <Controller
                  name="publicPageTitle"
                  control={control}
                  rules={{ required: "Judul halaman utama tidak boleh kosong" }}
                  render={({ field }) => <Input id="publicPageTitle" {...field} />}
                />
                {errors.publicPageTitle && <p className="text-sm text-destructive">{errors.publicPageTitle.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="dinasName">Nama Dinas/Instansi</Label>
                <Controller
                  name="dinasName"
                  control={control}
                  rules={{ required: "Nama dinas tidak boleh kosong" }}
                  render={({ field }) => <Input id="dinasName" {...field} />}
                />
                {errors.dinasName && <p className="text-sm text-destructive">{errors.dinasName.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="appDescription">Deskripsi Halaman Utama</Label>
                <Controller
                  name="appDescription"
                  control={control}
                  rules={{ required: "Deskripsi tidak boleh kosong" }}
                  render={({ field }) => <Textarea id="appDescription" {...field} rows={4} />}
                />
                {errors.appDescription && <p className="text-sm text-destructive">{errors.appDescription.message}</p>}
              </div>

               <div className="space-y-2">
                <Label htmlFor="runningText">Teks Berjalan (Opsional)</Label>
                <Controller
                  name="runningText"
                  control={control}
                  render={({ field }) => <Input id="runningText" {...field} placeholder="Info terbaru: Selamat datang di aplikasi kami!" />}
                />
                <p className="text-xs text-muted-foreground">Teks ini akan ditampilkan berjalan di halaman utama jika diisi.</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="footerText">Teks Footer</Label>
                <Controller
                  name="footerText"
                  control={control}
                  rules={{ required: "Teks footer tidak boleh kosong" }}
                  render={({ field }) => <Input id="footerText" {...field} />}
                />
                {errors.footerText && <p className="text-sm text-destructive">{errors.footerText.message}</p>}
              </div>

              <div className="flex justify-end">
                <Button type="submit" disabled={!isDirty || isSubmitting}>
                  {isSubmitting ? 'Menyimpan...' : 'Simpan Perubahan'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
