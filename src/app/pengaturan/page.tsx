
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

export default function PengaturanPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isClient, setIsClient] = useState(false);
  const { control, handleSubmit, reset, formState: { errors, isDirty } } = useForm<AppSettings>();

  useEffect(() => {
    setIsClient(true);
    if (user && user.role !== 'admin') {
      router.push('/dashboard');
    }
    const currentSettings = getSettings();
    reset(currentSettings);
  }, [user, router, reset]);

  const onSubmit = (data: AppSettings) => {
    saveSettings(data);
    reset(data); // reset form to the new values to make isDirty false
    toast({
      title: "Sukses",
      description: "Pengaturan berhasil disimpan. Mungkin diperlukan refresh halaman untuk melihat semua perubahan.",
    });
  };
  
  if (!isClient || user?.role !== 'admin') {
    return null;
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
                <Button type="submit" disabled={!isDirty}>Simpan Perubahan</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

    