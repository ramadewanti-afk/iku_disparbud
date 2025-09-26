"use client"

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Crosshair, Goal, LayoutDashboard, ListChecks } from "lucide-react";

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

export function AppLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();

    const menuItems = [
        { href: "/dashboard", icon: <LayoutDashboard />, label: "Dashboard" },
        { href: "/indikator", icon: <ListChecks />, label: "Indikator" },
        { href: "/tujuan", icon: <Goal />, label: "Tujuan" },
        { href: "/sasaran", icon: <Crosshair />, label: "Sasaran" },
    ];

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
                        {menuItems.map((item) => (
                            <SidebarMenuItem key={item.href}>
                                <Link href={item.href} passHref>
                                    <SidebarMenuButton isActive={pathname.startsWith(item.href)}>
                                        {item.icon}
                                        {item.label}
                                    </SidebarMenuButton>
                                </Link>
                            </SidebarMenuItem>
                        ))}
                    </SidebarMenu>
                </SidebarContent>
            </Sidebar>
            <SidebarInset>
                {children}
            </SidebarInset>
        </SidebarProvider>
    );
}
