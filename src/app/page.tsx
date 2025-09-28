
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { IkuCard } from "@/components/dashboard/iku-card";
import type { IKUData, SasaranData, TujuanData, AppSettings } from "@/lib/types";
import { getUrusanList } from "@/lib/urusan-data";
import { getTujuanData } from "@/lib/tujuan-data";
import { getSasaranData } from "@/lib/sasaran-data";
import { Button } from "@/components/ui/button";
import { DynamicAppLogo } from "@/components/icons";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { getSettings } from "@/lib/settings-data";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { RunningText } from "@/components/ui/running-text";
import { cn } from "@/lib/utils";
import { collection, getDocs, query } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

export default function PublicDashboardPage() {
  const [data, setData] = useState<IKUData[]>([]);
  const [loading, setLoading] = useState(true);
  const [urusanList, setUrusanList] = useState<string[]>([]);
  const [tujuanList, setTujuanList] = useState<TujuanData[]>([]);
  const [sasaranList, setSasaranList] = useState<SasaranData[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [selectedUrusan, setSelectedUrusan] = useState<string>("all");
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    // Redirect if user is logged in
    if (user) {
      router.push('/dashboard');
    }
  }, [user, router]);
  
  useEffect(() => {
    if(user) return; // Don't fetch data if logged in (and about to redirect)
    
    setLoading(true);
    const fetchData = async () => {
        try {
            const [appSettings, urusan, tujuan, sasaran, ikuSnapshot] = await Promise.all([
                getSettings(),
                getUrusanList(),
                getTujuanData(),
                getSasaranData(),
                getDocs(query(collection(db, "iku")))
            ]);
            
            setSettings(appSettings);
            setUrusanList(urusan);
            setTujuanList(tujuan);
            setSasaranList(sasaran);

            const ikuData = ikuSnapshot.docs.map(doc => doc.data() as IKUData);
            setData(ikuData);

        } catch (error) {
            console.error("Failed to fetch data:", error);
            toast({
                title: "Error",
                description: "Gagal memuat data dari Firestore.",
                variant: "destructive",
            });
            // Set empty data on error
            setUrusanList([]);
            setTujuanList([]);
            setSasaranList([]);
            setData([]);
        } finally {
            setLoading(false);
        }
    };

    fetchData();
  }, [user, toast, router]);

  if (user) {
    // Render nothing or a loading indicator while redirecting
    return null;
  }

  // Handle loading state on both server and client
  if (loading || !settings) {
    return (
        <div className="flex flex-col min-h-screen">
            <header className="sticky top-0 z-40 w-full border-b bg-background">
                 <div className="container flex h-16 items-center space-x-4 sm:justify-between sm:space-x-0">
                    <div className="flex gap-4 items-center">
                        <DynamicAppLogo className="h-7 w-7 text-primary" />
                        <h1 className="text-xl font-bold font-headline">IKU Visioner</h1>
                    </div>
                 </div>
            </header>
            <main className="flex-1 p-4 md:p-8">
                <div className="space-y-4">
                    <Skeleton className="h-24 w-full" />
                    <Skeleton className="h-64 w-full" />
                    <Skeleton className="h-64 w-full" />
                </div>
            </main>
        </div>
    );
  }

  // Dummy update/delete functions as this is a read-only page
  const handleUpdate = () => {};
  const handleDelete = () => {};

  const filteredUrusanList = selectedUrusan === 'all' 
    ? urusanList 
    : urusanList.filter(u => u === selectedUrusan);

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur-sm">
         <div className="container flex h-16 items-center justify-between px-4 md:px-8">
            <div className="flex gap-4 items-center">
                <DynamicAppLogo logoUrl={settings.logoUrl} className="h-8 w-8" />
                <h1 className="text-2xl font-bold font-headline text-foreground">
                    {settings.appName}
                </h1>
            </div>
            <Link href="/login" passHref>
                <Button>Masuk</Button>
            </Link>
         </div>
      </header>
      <main className="flex-1 container space-y-6 p-4 md:p-8 pt-6">
        <Card className="bg-card/80">
            <CardHeader>
                <CardTitle className="text-3xl font-headline">{settings.publicPageTitle}</CardTitle>
                <CardContent className="pt-4 px-0 pb-0">
                    <p className="text-muted-foreground">{settings.appDescription}</p>
                </CardContent>
            </CardHeader>
            <CardContent>
               <div className="flex flex-col md:flex-row gap-4 items-start md:items-end">
                    <div className="w-full max-w-xs space-y-2">
                        <Label htmlFor="urusan-filter">Filter Berdasarkan Urusan</Label>
                        <Select value={selectedUrusan} onValueChange={setSelectedUrusan}>
                            <SelectTrigger id="urusan-filter">
                                <SelectValue placeholder="Pilih Urusan" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Semua Urusan</SelectItem>
                                {urusanList.map(urusan => (
                                    <SelectItem key={urusan} value={urusan}>{urusan}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    {settings.runningText && (
                        <div className="flex-1 w-full md:w-auto">
                             <RunningText text={settings.runningText} />
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>

        {filteredUrusanList.map((urusan) => (
          <Card key={urusan} className={cn(
                urusan === 'Pariwisata' && 'border-accent',
                urusan === 'Kebudayaan' && 'border-chart-3'
            )}>
            <CardHeader>
              <CardTitle className={cn(
                    "text-2xl font-headline",
                    urusan === 'Pariwisata' && 'text-accent',
                    urusan === 'Kebudayaan' && 'text-chart-3'
                )}>{`Urusan ${urusan}`}</CardTitle>
            </CardHeader>
            <CardContent>
              <Accordion type="multiple" className="w-full space-y-4" defaultValue={tujuanList.map(t => t.id)}>
                {tujuanList
                  .filter((t) => t.urusan === urusan)
                  .map((tujuan) => {
                    const ikusForTujuan = data.filter(d => d.level === 'tujuan' && d.parentId === tujuan.id && d.urusan === urusan);
                    const sasaranForTujuan = sasaranList.filter(s => s.tujuanId === tujuan.id);
                    
                    const ikusForAnySasaranInTujuan = data.some(d => 
                        d.level === 'sasaran' && 
                        d.urusan === urusan && 
                        sasaranForTujuan.some(s => s.id === d.parentId)
                    );

                    if (ikusForTujuan.length === 0 && !ikusForAnySasaranInTujuan) {
                      return null;
                    }
                    
                    return (
                      <AccordionItem value={tujuan.id} key={tujuan.id} className="border rounded-lg px-4 bg-background">
                         <AccordionTrigger className="hover:no-underline">
                           <div className="flex flex-col text-left">
                                <span className="text-sm font-normal text-muted-foreground">Indikator Kinerja Utama (IKU) Tujuan</span>
                                <span className="text-lg font-semibold">{tujuan.description}</span>
                           </div>
                        </AccordionTrigger>
                        <AccordionContent className="pt-2">
                          {ikusForTujuan.length > 0 && (
                            <div className="space-y-6 pb-4">
                                {ikusForTujuan.map((iku) => (
                                  <IkuCard
                                    key={iku.id}
                                    iku={iku}
                                    isAdmin={false} // Read-only
                                    onUpdate={handleUpdate}
                                    onDelete={handleDelete}
                                    pageType="indikator"
                                  />
                                ))}
                            </div>
                          )}
                          
                          <Accordion type="multiple" className="w-full space-y-2" defaultValue={sasaranForTujuan.map(s => s.id)}>
                            {sasaranForTujuan
                              .map((sasaran) => {
                                const ikusForSasaran = data.filter(
                                  (d) => d.level === 'sasaran' && d.parentId === sasaran.id && d.urusan === urusan
                                );
                                if (ikusForSasaran.length === 0) return null;
                                return (
                                  <AccordionItem value={sasaran.id} key={sasaran.id} className="border-t pt-2">
                                    <AccordionTrigger className="font-medium hover:no-underline">
                                      Indikator Kinerja Utama (IKU) Sasaran
                                    </AccordionTrigger>
                                    <AccordionContent className="pt-4 space-y-6">
                                      <div className="font-semibold text-foreground mb-4">
                                        {sasaran.description}
                                      </div>
                                      {ikusForSasaran.map((iku) => (
                                        <IkuCard
                                          key={iku.id}
                                          iku={iku}
                                          isAdmin={false} // Read-only
                                          onUpdate={handleUpdate}
                                          onDelete={handleDelete}
                                          pageType="indikator"
                                        />
                                      ))}
                                    </AccordionContent>
                                  </AccordionItem>
                                );
                              })}
                          </Accordion>
                        </AccordionContent>
                      </AccordionItem>
                    )
                  })}
              </Accordion>
            </CardContent>
          </Card>
        ))}
         {data.length === 0 && !loading && (
             <Card>
                <CardHeader>
                    <CardTitle>Belum Ada Data</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">Belum ada data Indikator Kinerja Utama yang bisa ditampilkan.</p>
                </CardContent>
            </Card>
        )}
      </main>
       <footer className="py-6 md:px-8 md:py-0 bg-background/80 border-t">
            <div className="container flex flex-col items-center justify-center gap-4 md:h-24 md:flex-row">
                <p className="text-balance text-center text-sm leading-loose text-muted-foreground">
                    {settings.footerText}
                </p>
            </div>
        </footer>
    </div>
  );
}
