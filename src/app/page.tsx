"use client";

import { useState } from "react";
import { Crosshair, Goal, LayoutDashboard } from "lucide-react";

import { Header } from "@/components/dashboard/header";
import { IkuCard } from "@/components/dashboard/iku-card";
import { initialIkuDataList } from "@/lib/data";
import type { IKUData } from "@/lib/types";
import {
  SidebarProvider,
  Sidebar,
  SidebarInset,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import { AppLogo } from "@/components/icons";

export default function DashboardPage() {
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

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2 p-2">
            <div className="p-1.5 bg-sidebar-primary rounded-lg">
              <AppLogo className="h-6 w-6 text-sidebar-primary-foreground" />
            </div>
            <h1 className="text-xl font-bold font-headline text-sidebar-foreground">
              IKU Visioner
            </h1>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton isActive>
                <LayoutDashboard />
                Dashboard
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton>
                <Goal />
                Tujuan
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton>
                <Crosshair />
                Sasaran
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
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
                />
              ))}
            </div>
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
