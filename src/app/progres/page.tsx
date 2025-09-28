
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
import { useAuth } from "@/context/auth-context";
import { getTujuanData } from "@/lib/tujuan-data";
import { getSasaranData } from "@/lib/sasaran-data";
import { CardDescription } from "@/components/ui/card";
import { Edit, Save } from "lucide-react";
import { cn } from "@/lib/utils";
import { collection, doc, getDocs, query, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { getInitialIkuDataWithFirestoreIds } from "@/lib/data";

export default function ProgresPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [data, setData] = useState<IKUData[]>([]);
  const [loading, setLoading] = useState(true);
  const [urusanList, setUrusanList] = useState<string[]>([]);
  const [tujuanList, setTujuanList] = useState<TujuanData[]>([]);
  const [sasaranList, setSasaranList] = useState<SasaranData[]>([]);

  const ikuCollectionRef = collection(db, "iku");

  const fetchData = async () => {
    setLoading(true);
    try {
      const [urusan, tujuan, sasaran, ikuSnapshot] = await Promise.all([
        getUrusanList(),
        getTujuanData(),
        getSasaranData(),
        getDocs(ikuCollectionRef),
      ]);

      setUrusanList(urusan);
      setTujuanList(tujuan);
      setSasaranList(sasaran);

      if (ikuSnapshot.empty) {
        // This should be handled on the 'Indikator' page, but as a fallback.
        toast({ title: "Database Kosong", description: "Silakan ke halaman Indikator untuk mengisi data awal." });
        setData([]);
      } else {
        const ikuData = ikuSnapshot.docs.map(doc => doc.data() as IKUData);
        setData(ikuData);
      }
    } catch (error) {
      console.error("Error fetching data: ", error);
      toast({
        title: "Error",
        description: "Gagal memuat data progres dari Firestore.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const updateIku = async (updatedIku: IKUData) => {
    try {
      const docRef = doc(db, "iku", updatedIku.id);
      await updateDoc(docRef, { achievements: updatedIku.achievements });
      
      setData((prev) =>
        prev.map((iku) => (iku.id === updatedIku.id ? updatedIku : iku))
      );
      toast({ title: "Sukses", description: "Progres realisasi berhasil diperbarui." });
    } catch (error) {
       console.error("Error updating IKU progress: ", error);
       toast({ title: "Error", description: "Gagal memperbarui progres.", variant: "destructive" });
    }
  };

  const deleteIku = (id: string) => {
    // Deletion is handled on the indikator page, not here.
    toast({ title: "Info", description: "Penghapusan indikator hanya dapat dilakukan di halaman 'Indikator'." });
  };
  
  const isAdmin = user?.role === "admin";

  if (loading) {
    return (
         <div className="flex flex-col h-full">
            <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 md:px-8">
                <div className="flex-1">
                    <h1 className="text-2xl font-bold font-headline">Progres Kinerja (IKU)</h1>
                    <p className="text-muted-foreground">
                        Lihat dan perbarui realisasi capaian Indikator Kinerja Utama.
                    </p>
                </div>
            </header>
            <main className="flex-1 p-4 md:p-8 space-y-6">
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-64 w-full" />
                <Skeleton className="h-64 w-full" />
            </main>
        </div>
    ); 
  }

  return (
    <div className="flex flex-col h-full">
        <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 md:px-8">
            <div className="flex-1">
                <h1 className="text-2xl font-bold font-headline">Progres Kinerja (IKU)</h1>
                <p className="text-muted-foreground">
                    Lihat dan perbarui realisasi capaian Indikator Kinerja Utama.
                </p>
            </div>
        </header>
      <main className="flex-1 space-y-6 p-4 md:p-8 pt-6 overflow-y-auto">
        <Card>
            <CardHeader>
                <CardTitle>Petunjuk Pengisian</CardTitle>
                <CardDescription>
                    Untuk memperbarui data realisasi, klik ikon <Edit className="inline h-4 w-4" /> pada baris tahun yang ingin diubah. Isi nilai "Realisasi" serta komponen "Pembilang" dan "Penyebut" jika indikator memilikinya. Klik ikon <Save className="inline h-4 w-4" /> untuk menyimpan.
                    <br/><br/>
                    <strong>Catatan:</strong> Kolom pembilang dan penyebut mungkin memiliki label spesifik (cth: "Jumlah Kunjungan") sesuai dengan definisi indikator yang telah Anda atur.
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
                                    isAdmin={isAdmin}
                                    onUpdate={updateIku}
                                    onDelete={deleteIku}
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
                                          isAdmin={isAdmin}
                                          onUpdate={updateIku}
                                          onDelete={deleteIku}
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
                    <p className="text-muted-foreground">Belum ada data Indikator Kinerja Utama yang bisa ditampilkan. Silakan ke halaman "Indikator" untuk menambahkan data.</p>
                </CardContent>
            </Card>
        )}
      </main>
    </div>
  );
}
