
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
import { initialIkuDataList } from "@/lib/data";
import type { IKUData, SasaranData, TujuanData } from "@/lib/types";
import { getUrusanList } from "@/lib/urusan-data";
import { useAuth } from "@/context/auth-context";
import { getTujuanData } from "@/lib/tujuan-data";
import { getSasaranData } from "@/lib/sasaran-data";
import { CardDescription } from "@/components/ui/card";
import { Edit, Save } from "lucide-react";
import { cn } from "@/lib/utils";

export default function ProgresPage() {
  const { user } = useAuth();
  const [data, setData] = useState<IKUData[]>([]);
  const [isClient, setIsClient] = useState(false);
  const [urusanList, setUrusanList] = useState<string[]>([]);
  const [tujuanList, setTujuanList] = useState<TujuanData[]>([]);
  const [sasaranList, setSasaranList] = useState<SasaranData[]>([]);

  // Load initial data from localStorage
  useEffect(() => {
    setIsClient(true);
    let storedIkuData: IKUData[] | null = null;
    try {
      const storedIku = localStorage.getItem('ikuData');
      if (storedIku) {
        storedIkuData = JSON.parse(storedIku);
      } else {
        localStorage.setItem('ikuData', JSON.stringify(initialIkuDataList));
        storedIkuData = initialIkuDataList;
      }
      
      const storedUrusan = getUrusanList();
      const storedTujuan = getTujuanData();
      const storedSasaran = getSasaranData();
      
      setData(storedIkuData || initialIkuDataList);
      setUrusanList(storedUrusan);
      setTujuanList(storedTujuan);
      setSasaranList(storedSasaran);

    } catch (error) {
      console.error("Failed to read from localStorage", error);
      setData(initialIkuDataList);
      setUrusanList(getUrusanList());
      setTujuanList(getTujuanData());
      setSasaranList(getSasaranData());
    }
  }, []);
  
  // Save data to localStorage whenever it changes
  useEffect(() => {
    if (isClient) {
      try {
        localStorage.setItem('ikuData', JSON.stringify(data));
      } catch (error) {
        console.error("Failed to save to localStorage", error);
      }
    }
  }, [data, isClient]);


  const updateIku = (updatedIku: IKUData) => {
    setData((prev) =>
      prev.map((iku) => (iku.id === updatedIku.id ? updatedIku : iku))
    );
  };

  const deleteIku = (id: string) => {
    // Deletion is handled on the indikator page
  };
  
  const isAdmin = user?.role === "admin";

  if (!isClient) {
    return null; 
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
              <Accordion type="multiple" className="w-full space-y-4">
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
                          
                          <Accordion type="multiple" className="w-full space-y-2">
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
      </main>
    </div>
  );
}
