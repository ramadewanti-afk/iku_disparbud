
"use client";

import { useState, useEffect } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Header } from "@/components/dashboard/header";
import { IkuCard } from "@/components/dashboard/iku-card";
import { initialIkuDataList, sasaranData, tujuanData } from "@/lib/data";
import type { IKUData } from "@/lib/types";
import { urusanList } from "@/lib/urusan-data";
import { useAuth } from "@/context/auth-context";

export default function IndikatorPage() {
  const { user } = useAuth();
  const [data, setData] = useState<IKUData[]>([]);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    try {
      const storedData = localStorage.getItem('ikuData');
      if (storedData) {
        setData(JSON.parse(storedData));
      } else {
        // If no data in local storage, use initial data and save it.
        localStorage.setItem('ikuData', JSON.stringify(initialIkuDataList));
        setData(initialIkuDataList);
      }
    } catch (error) {
      console.error("Failed to read from localStorage", error);
      setData(initialIkuDataList);
    }
  }, []);
  
  useEffect(() => {
    // Only save to localStorage if it's not the initial empty array
    if (isClient && data.length > 0) {
      try {
        localStorage.setItem('ikuData', JSON.stringify(data));
      } catch (error) {
        console.error("Failed to save to localStorage", error);
      }
    }
  }, [data, isClient]);


  const addIku = (newIku: IKUData) => {
    setData((prev) => [
      ...prev,
      { ...newIku, id: `iku-${Date.now()}` },
    ]);
  };

  const updateIku = (updatedIku: IKUData) => {
    setData((prev) =>
      prev.map((iku) => (iku.id === updatedIku.id ? updatedIku : iku))
    );
  };

  const deleteIku = (id: string) => {
    setData((prev) => prev.filter((iku) => iku.id !== id));
  };
  
  const isAdmin = user?.role === "admin";

  if (!isClient) {
    // You can render a loading skeleton or null here to avoid hydration mismatch
    return null; 
  }

  return (
    <div className="flex flex-col h-full">
      <Header isAdmin={isAdmin} addIku={addIku} />
      <main className="flex-1 space-y-6 p-4 md:p-8 pt-6 overflow-y-auto">
        {urusanList.map((urusan) => (
          <Card key={urusan}>
            <CardHeader>
              <CardTitle className="text-2xl font-headline">{`Urusan ${urusan}`}</CardTitle>
            </CardHeader>
            <CardContent>
              <Accordion type="multiple" className="w-full space-y-4">
                {tujuanData
                  .filter((t) => {
                    const ikuForTujuan = data.filter(
                      (d) =>
                        d.urusan === urusan && (
                          d.parentId === t.id || 
                          sasaranData.find(s => s.id === d.parentId)?.tujuanId === t.id
                        )
                    );
                    return ikuForTujuan.length > 0;
                  })
                  .map((tujuan) => {
                    const ikusForTujuan = data.filter(d => d.level === 'tujuan' && d.parentId === tujuan.id && d.urusan === urusan);
                    
                    return (
                      <AccordionItem value={tujuan.id} key={tujuan.id} className="border rounded-lg px-4 bg-background">
                        <AccordionTrigger className="text-lg font-semibold hover:no-underline">
                          {tujuan.description}
                        </AccordionTrigger>
                        <AccordionContent className="pt-2">
                          <div className="pb-4 space-y-4">
                            <h4 className="text-md font-semibold text-foreground">Indikator Kinerja Utama (IKU) Tujuan</h4>
                            {ikusForTujuan.length > 0 ? (
                                <div className="space-y-6">
                                  {ikusForTujuan.map((iku) => (
                                    <IkuCard
                                      key={iku.id}
                                      iku={iku}
                                      isAdmin={isAdmin}
                                      onUpdate={updateIku}
                                      onDelete={deleteIku}
                                    />
                                  ))}
                                </div>
                            ) : (
                              <p className="text-sm text-muted-foreground">Tidak ada IKU untuk tujuan ini.</p>
                            )}
                          </div>
                          <Accordion type="multiple" className="w-full space-y-2">
                            {sasaranData
                              .filter((s) => s.tujuanId === tujuan.id)
                              .map((sasaran) => {
                                const ikusForSasaran = data.filter(
                                  (d) => d.level === 'sasaran' && d.parentId === sasaran.id && d.urusan === urusan
                                );
                                if (ikusForSasaran.length === 0) return null;
                                return (
                                  <AccordionItem value={sasaran.id} key={sasaran.id} className="border-t pt-2">
                                    <AccordionTrigger className="font-medium hover:no-underline">
                                      {sasaran.description}
                                    </AccordionTrigger>
                                    <AccordionContent className="pt-4">
                                      <div className="pb-4">
                                        <h4 className="text-md font-semibold text-foreground mb-2">Indikator Kinerja Sasaran (IKS)</h4>
                                        <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
                                          {sasaran.indicators.map((indicator, index) => (
                                            <li key={index}>{indicator}</li>
                                          ))}
                                        </ul>
                                      </div>
                                      <div className="pb-2">
                                        <h4 className="text-md font-semibold text-foreground mb-2">Indikator Kinerja Utama (IKU) Sasaran</h4>
                                      </div>
                                      <div className="space-y-6">
                                        {ikusForSasaran.map((iku) => (
                                          <IkuCard
                                            key={iku.id}
                                            iku={iku}
                                            isAdmin={isAdmin}
                                            onUpdate={updateIku}
                                            onDelete={deleteIku}
                                          />
                                        ))}
                                      </div>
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
