
"use client"

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Briefcase, Crosshair, Goal, LayoutDashboard, ListChecks, LogOut, Users, TrendingUp, Settings } from "lucide-react";
import React, { useState, useEffect } from "react";

import {
  SidebarProvider,
  Sidebar,
  SidebarInset,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarSeparator,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { DynamicAppLogo } from "@/components/icons";
import { useAuth } from "@/context/auth-context";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { getSettings } from "@/lib/settings-data";
import type { AppSettings } from "@/lib/types";

const protectedRoutes = [
    "/dashboard",
    "/bidang",
    "/urusan",
    "/tujuan",
    "/sasaran",
    "/indikator",
    "/progres",
    "/pengaturan",
];

export function AppLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const { user, logout, loading: authLoading } = useAuth();
    const [settings, setSettings] = useState<AppSettings | null>(null);

     useEffect(() => {
        const fetchSettings = async () => {
            const appSettings = await getSettings();
            setSettings(appSettings);
        };
        
        if (typeof window !== 'undefined') {
            fetchSettings();
        }
    }, [pathname]); // Refetch on path change to reflect new settings

    const menuItems = [
        { href: "/dashboard", icon: <LayoutDashboard />, label: "Dashboard" },
        { href: "/progres", icon: <TrendingUp />, label: "Progres IKU" },
        { type: 'divider', key: 'div1' },
        { href: "/indikator", icon: <ListChecks />, label: "Indikator" },
        { href: "/sasaran", icon: <Crosshair />, label: "Sasaran" },
        { href: "/tujuan", icon: <Goal />, label: "Tujuan" },
        { href: "/urusan", icon: <Briefcase />, label: "Urusan" },
        { href: "/bidang", icon: <Users />, label: "Bidang/Bagian" },
        { type: 'divider', key: 'div2' },
        { href: "/pengaturan", icon: <Settings />, label: "Pengaturan", adminOnly: true },
    ];

    const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));

    if (!isProtectedRoute) {
        return <>{children}</>;
    }

    if (authLoading || !user || !settings) {
        // This case is handled by the AuthProvider redirect,
        // but as a fallback, we render nothing or a loading skeleton.
        return null;
    }

    return (
        <SidebarProvider>
            <Sidebar>
                <SidebarHeader>
                    <div className="flex items-center gap-3 p-2">
                        <DynamicAppLogo logoUrl={settings.logoUrl} className="h-8 w-8 text-sidebar-foreground" />
                        <h1 className="text-xl font-bold font-headline text-sidebar-foreground">
                            {settings.appName}
                        </h1>
                    </div>
                </SidebarHeader>
                <SidebarContent>
                    <SidebarMenu>
                        {menuItems.map((item) => {
                            if (item.type === 'divider') {
                                return <SidebarSeparator key={item.key} className="my-1" />;
                            }
                            if (item.adminOnly && user.role !== 'admin') {
                                return null;
                            }
                            return (
                                <SidebarMenuItem key={item.href}>
                                    <Link href={item.href!} passHref>
                                        <SidebarMenuButton isActive={pathname.startsWith(item.href!)}>
                                            {item.icon}
                                            {item.label}
                                        </SidebarMenuButton>
                                    </Link>
                                </SidebarMenuItem>
                            )
                        })}
                    </SidebarMenu>
                </SidebarContent>
                <SidebarFooter className="p-2">
                    <SidebarSeparator />
                    <div className="flex items-center gap-3 p-2">
                        <Avatar className="h-9 w-9">
                            <AvatarFallback className="bg-sidebar-accent text-sidebar-accent-foreground">
                                {user.email.charAt(0).toUpperCase()}
                            </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                            <span className="text-sm font-medium text-sidebar-foreground">{user.email}</span>
                            <span className="text-xs text-muted-foreground">{user.role}</span>
                        </div>
                        <Button variant="ghost" size="icon" className="ml-auto text-sidebar-foreground hover:text-sidebar-accent-foreground hover:bg-sidebar-accent" onClick={logout}>
                            <LogOut className="h-5 w-5" />
                        </Button>
                    </div>
                </SidebarFooter>
            </Sidebar>
            <SidebarInset>
                 <div className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 md:hidden">
                    <SidebarTrigger />
                    <h1 className="text-xl font-bold font-headline text-foreground">{settings.appName}</h1>
                </div>
                {children}
            </SidebarInset>
        </SidebarProvider>
    );
}
