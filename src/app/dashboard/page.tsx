
"use client";

import { useState, useEffect } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { IkuCard } from "@/components/dashboard/iku-card";
import type { IKUData, SasaranData, TujuanData } from "@/lib/types";
import { getUrusanList } from "@/lib/urusan-data";
import { getTujuanData } from "@/lib/tujuan-data";
import { getSasaranData } from "@/lib/sasaran-data";
import { CardDescription } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { collection, getDocs, query } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardPage() {
  const [data, setData] = useState<IKUData[]>([]);
  const [loading, setLoading] = useState(true);
  const [urusanList, setUrusanList] = useState<string[]>([]);
  const [tujuanList, setTujuanList] = useState<TujuanData[]>([]);
  const [sasaranList, setSasaranList] = useState<SasaranData[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    setLoading(true);
    const fetchData = async () => {
      try {
        const [urusan, tujuan, sasaran, ikuSnapshot] = await Promise.all([
          getUrusanList(),
          getTujuanData(),
          getSasaranData(),
          getDocs(query(collection(db, "iku"))),
        ]);

        setUrusanList(urusan);
        setTujuanList(tujuan);
        setSasaranList(sasaran);
        
        const ikuData = ikuSnapshot.docs.map(doc => doc.data() as IKUData);
        setData(ikuData);

      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
        toast({
            title: "Error",
            description: "Gagal memuat data ringkasan dari Firestore.",
            variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [toast]);

  if (loading) {
    return (
        <div className="flex flex-col h-full">
            <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 md:px-8">
                <h1 className="text-2xl font-bold font-headline">Dashboard Ringkasan Kinerja</h1>
            </header>
            <main className="flex-1 p-4 md:p-8 space-y-6">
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

  return (
    <div className="flex flex-col h-full">
      <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 md:px-8">
        <h1 className="text-2xl font-bold font-headline">Dashboard Ringkasan Kinerja</h1>
      </header>
      <main className="flex-1 space-y-6 p-4 md:p-8 pt-6 overflow-y-auto">
        <Card>
            <CardHeader>
                <CardTitle>Selamat Datang di Dashboard</CardTitle>
                <CardDescription>
                    Halaman ini menyediakan ringkasan lengkap dari semua Indikator Kinerja Utama (IKU) dan progres capaiannya. Gunakan menu "Progres IKU" untuk menginput atau memperbarui data realisasi.
                </CardDescription>
            </CardHeader>
        </Card>
        {urusanList.map((urusan) => (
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
                                <span className="text-sm font-normal text-muted-foreground">Progres Indikator Kinerja Utama (IKU) Tujuan</span>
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
                                    pageType="progres"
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
                                      Progres Indikator Kinerja Utama (IKU) Sasaran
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
                                          pageType="progres"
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
                    <p className="text-muted-foreground">Belum ada data Indikator Kinerja Utama yang bisa ditampilkan. Silakan mulai dengan menambahkan Urusan, Tujuan, Sasaran, dan Indikator melalui menu di samping.</p>
                </CardContent>
            </Card>
        )}
      </main>
    </div>
  );
}
