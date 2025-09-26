
"use client"

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Briefcase, Crosshair, Goal, LayoutDashboard, ListChecks, LogOut, Users, TrendingUp } from "lucide-react";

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
import { AppLogo } from "@/components/icons";
import { useAuth } from "@/context/auth-context";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback } from "../ui/avatar";

const protectedRoutes = [
    "/dashboard",
    "/bidang",
    "/urusan",
    "/tujuan",
    "/sasaran",
    "/indikator",
    "/progres",
];

export function AppLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const { user, logout } = useAuth();

    const menuItems = [
        { href: "/dashboard", icon: <LayoutDashboard />, label: "Dashboard" },
        { href: "/bidang", icon: <Users />, label: "Bidang" },
        { href: "/urusan", icon: <Briefcase />, label: "Urusan" },
        { href: "/tujuan", icon: <Goal />, label: "Tujuan" },
        { href: "/sasaran", icon: <Crosshair />, label: "Sasaran" },
        { href: "/indikator", icon: <ListChecks />, label: "Indikator" },
        { href: "/progres", icon: <TrendingUp />, label: "Progres IKU" },
    ];

    const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));

    if (!isProtectedRoute) {
        return <>{children}</>;
    }

    if (!user) {
        // This case should be handled by the AuthProvider redirect,
        // but as a fallback, we render nothing.
        return null;
    }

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
                <SidebarFooter className="p-2">
                    <SidebarSeparator />
                    <div className="flex items-center gap-3 p-2">
                        <Avatar className="h-9 w-9">
                            <AvatarFallback className="bg-sidebar-accent text-sidebar-accent-foreground">
                                {user.username.charAt(0).toUpperCase()}
                            </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                            <span className="text-sm font-medium text-sidebar-foreground">{user.username}</span>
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
                    <h1 className="text-xl font-bold font-headline text-foreground">IKU Visioner</h1>
                </div>
                {children}
            </SidebarInset>
        </SidebarProvider>
    );
}
