
"use client";

import { useState } from "react";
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

export default function IndikatorPage() {
  const [role, setRole] = useState<"admin" | "user">("user");
  const [data, setData] = useState<IKUData[]>(initialIkuDataList);

  const addIku = (newIku: IKUData) => {
    setData((prev) => [
      ...prev,
      { ...newIku, id: `iku-${(prev.length + 1).toString().padStart(3, '0')}` },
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

  const urusanList = ["Pariwisata", "Kebudayaan"];

  return (
    <div className="flex flex-col h-full">
      <Header role={role} setRole={setRole} addIku={addIku} />
      <main className="flex-1 space-y-6 p-4 md:p-8 pt-6 overflow-y-auto">
        {urusanList.map((urusan) => (
          <Card key={urusan}>
            <CardHeader>
              <CardTitle className="text-2xl font-headline">{`Urusan ${urusan}`}</CardTitle>
            </CardHeader>
            <CardContent>
              <Accordion type="multiple" className="w-full space-y-2">
                {tujuanData
                  .filter((t) => {
                    const ikuForTujuan = data.filter(
                      (d) =>
                        d.urusan === urusan &&
                        sasaranData.find((s) => s.description === d.strategicGoal)?.tujuanId === t.id
                    );
                    return ikuForTujuan.length > 0;
                  })
                  .map((tujuan) => (
                  <AccordionItem value={tujuan.id} key={tujuan.id} className="border rounded-lg px-4 bg-background">
                    <AccordionTrigger className="text-lg font-semibold hover:no-underline">
                      {tujuan.description}
                    </AccordionTrigger>
                    <AccordionContent className="pt-2">
                      <div className="pl-4 pb-4">
                        <h4 className="text-sm font-semibold text-muted-foreground mb-2">Indikator Tujuan</h4>
                        <ul className="list-disc pl-5 space-y-1 text-sm">
                          {tujuan.indicators.map((indicator, index) => (
                            <li key={index}>{indicator}</li>
                          ))}
                        </ul>
                      </div>
                      <Accordion type="multiple" className="w-full space-y-2">
                        {sasaranData
                          .filter((s) => s.tujuanId === tujuan.id)
                          .map((sasaran) => {
                            const ikusForSasaran = data.filter(
                              (d) => d.strategicGoal === sasaran.description && d.urusan === urusan
                            );
                            if (ikusForSasaran.length === 0) return null;
                            return (
                              <AccordionItem value={sasaran.id} key={sasaran.id} className="border-t pt-2">
                                <AccordionTrigger className="font-medium hover:no-underline">
                                  {sasaran.description}
                                </AccordionTrigger>
                                <AccordionContent className="pt-4">
                                   <div className="pl-4 pb-4">
                                    <h4 className="text-sm font-semibold text-muted-foreground mb-2">Indikator Kinerja Sasaran (IKS)</h4>
                                    <ul className="list-disc pl-5 space-y-1 text-sm">
                                      {sasaran.indicators.map((indicator, index) => (
                                        <li key={index}>{indicator}</li>
                                      ))}
                                    </ul>
                                  </div>
                                  <div className="pl-4 pb-2">
                                     <h4 className="text-sm font-semibold text-muted-foreground mb-2">Indikator Kinerja Utama (IKU)</h4>
                                  </div>
                                  <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                                    {ikusForSasaran.map((iku) => (
                                      <IkuCard
                                        key={iku.id}
                                        iku={iku}
                                        isAdmin={role === "admin"}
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
                ))}
              </Accordion>
            </CardContent>
          </Card>
        ))}
      </main>
    </div>
  );
}

