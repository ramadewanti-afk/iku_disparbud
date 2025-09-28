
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
import { getInitialIkuDataWithFirestoreIds } from "@/lib/data";
import type { IKUData, SasaranData, TujuanData } from "@/lib/types";
import { useAuth } from "@/context/auth-context";
import { CardDescription } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  collection,
  getDocs,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  writeBatch,
  query,
  setDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { getUrusanList } from "@/lib/urusan-data";
import { getTujuanData } from "@/lib/tujuan-data";
import { getSasaranData } from "@/lib/sasaran-data";

export default function IndikatorPage() {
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
        getDocs(ikuCollectionRef)
      ]);
      
      setUrusanList(urusan);
      setTujuanList(tujuan);
      setSasaranList(sasaran);

      if (ikuSnapshot.empty) {
        toast({ title: "Mengisi Database", description: "Database IKU kosong, mengisi dengan data awal..." });
        const initialData = await getInitialIkuDataWithFirestoreIds();
        const batch = writeBatch(db);
        initialData.forEach((iku) => {
          const docRef = doc(ikuCollectionRef);
          batch.set(docRef, { ...iku, id: docRef.id });
        });
        await batch.commit();
        
        const newSnapshot = await getDocs(ikuCollectionRef);
        const seededData = newSnapshot.docs.map(doc => doc.data() as IKUData);
        setData(seededData);
        toast({ title: "Sukses", description: "Data awal berhasil dimuat." });

      } else {
        const ikuData = ikuSnapshot.docs.map(doc => doc.data() as IKUData);
        setData(ikuData);
      }
    } catch (error) {
      console.error("Error fetching data: ", error);
      toast({
        title: "Error",
        description: "Gagal memuat data dari Firestore.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);
  
  const addIku = async (newIku: Omit<IKUData, 'id'>) => {
    try {
      const docRef = doc(ikuCollectionRef);
      const fullIku = { ...newIku, id: docRef.id };
      
      const ikuToAdd = { ...fullIku };
      if (ikuToAdd.strategicGoal === undefined) {
        delete ikuToAdd.strategicGoal;
      }

      await setDoc(docRef, ikuToAdd);
      setData((prev) => [...prev, fullIku]);
      toast({ title: "Sukses", description: "Indikator baru berhasil ditambahkan." });
    } catch (error) {
      console.error("Error adding IKU: ", error);
      toast({ title: "Error", description: "Gagal menambahkan indikator.", variant: "destructive" });
    }
  };

  const updateIku = async (updatedIku: IKUData) => {
    try {
      const docRef = doc(db, "iku", updatedIku.id);
      
      const ikuToUpdate = { ...updatedIku };
      if (ikuToUpdate.strategicGoal === undefined) {
          delete ikuToUpdate.strategicGoal;
      }

      await updateDoc(docRef, ikuToUpdate);
      setData((prev) =>
        prev.map((iku) => (iku.id === updatedIku.id ? updatedIku : iku))
      );
      toast({ title: "Sukses", description: "Indikator berhasil diperbarui." });
    } catch (error) {
      console.error("Error updating IKU: ", error);
      toast({ title: "Error", description: "Gagal memperbarui indikator.", variant: "destructive" });
    }
  };

  const deleteIku = async (id: string) => {
     try {
      await deleteDoc(doc(db, "iku", id));
      setData((prev) => prev.filter((iku) => iku.id !== id));
      toast({ title: "Sukses", description: "Indikator berhasil dihapus." });
    } catch (error) {
      console.error("Error deleting IKU: ", error);
      toast({ title: "Error", description: "Gagal menghapus indikator.", variant: "destructive" });
    }
  };
  
  const isAdmin = user?.role === "admin";

  return (
    <div className="flex flex-col h-full">
      <Header isAdmin={isAdmin} addIku={addIku} />
      <main className="flex-1 space-y-6 p-4 md:p-8 pt-6 overflow-y-auto">
        {loading ? (
            <div className="space-y-4">
                <Skeleton className="h-64 w-full" />
                <Skeleton className="h-64 w-full" />
            </div>
        ) : (
        <>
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
                                        isAdmin={isAdmin}
                                        onUpdate={updateIku}
                                        onDelete={deleteIku}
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
                                            isAdmin={isAdmin}
                                            onUpdate={updateIku}
                                            onDelete={deleteIku}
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
        </>
        )}
      </main>
    </div>
  );
}

    