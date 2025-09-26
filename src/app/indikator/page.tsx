"use client";

import { useState } from "react";

import { Header } from "@/components/dashboard/header";
import { IkuCard } from "@/components/dashboard/iku-card";
import { initialIkuDataList } from "@/lib/data";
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

  return (
    <div className="flex flex-col h-full">
      <Header role={role} setRole={setRole} addIku={addIku} />
      <main className="flex-1 space-y-4 p-4 md:p-8 pt-6 overflow-y-auto">
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {data.map((iku) => (
            <IkuCard
              key={iku.id}
              iku={iku}
              isAdmin={role === "admin"}
              onUpdate={updateIku}
              onDelete={deleteIku}
            />
          ))}
        </div>
      </main>
    </div>
  );
}
