"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { Bot, LayoutDashboard, ShoppingCart, Warehouse, PanelLeft, LogOut, CheckSquare, List, BrainCircuit, PlusCircle, BookText, Loader2, Receipt, Users, History } from "lucide-react";
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarFooter,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { LanguageSwitcher } from "@/components/language-switcher";
import useStore from "@/hooks/use-store";
import { cn } from "@/lib/utils";
import { PHARMACY_NAME } from "@/config";

const navItems = [
  { href: "/admin/dashboard", icon: LayoutDashboard, label: "Tableau de bord" },
  { href: "/admin/reports/daily", icon: BookText, label: "Rapport Journalier" },
  { href: "/admin/new-sale", icon: ShoppingCart, label: "Nouvelle Vente" },
  { href: "/admin/sales", icon: List, label: "Historique des Ventes" },
  { href: "/admin/expenses", icon: Receipt, label: "Gestion des Dépenses" },
  { href: "/admin/inventory-config", icon: CheckSquare, label: "Configurer le stock" },
  { href: "/admin/stock-entry", icon: PlusCircle, label: "Alimentation du Stock"},
  { href: "/admin/stock-history", icon: History, label: "Hist. des Entrées" },
  { href: "/admin/inventory", icon: Warehouse, label: "Gérer le stock & Prix" },
  { href: "/admin/inventory-detail", icon: List, label: "Inventaire" },
  { href: "/admin/user-management", icon: Users, label: "Gérer les utilisateurs" },
  { href: "/admin/ai-ordering", icon: Bot, label: "Commande IA" },
  { href: "/admin/strategic-analysis", icon: BrainCircuit, label: "Analyse Stratégique IA" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { setUserRole, userRole, isHydrated } = useStore();
  const router = useRouter();

  useEffect(() => {
    if (isHydrated && userRole !== 'admin') {
      router.replace("/login");
    }
  }, [isHydrated, userRole, router]);


  const handleLogout = async () => {
    setUserRole(null);
    router.push('/login');
  }

  if (!isHydrated || userRole !== 'admin') {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen">
        <Sidebar className="bg-primary text-primary-foreground">
          <SidebarHeader>
            <Link href="/" className="flex items-center gap-2">
              <Logo className="size-8 text-primary-foreground" />
              <h1 className="text-xl font.headline font-bold">{PHARMACY_NAME}</h1>
            </Link>
          </SidebarHeader>
          <SidebarContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <Button
                    variant={pathname === item.href ? "secondary" : "ghost"}
                    className={cn("w-full justify-start text-base h-12", 
                      pathname === item.href && "bg-primary-foreground/10 text-primary-foreground",
                      "hover:bg-primary-foreground/10"
                    )}
                    asChild
                  >
                    <Link href={item.href}>
                      <item.icon className="mr-4 h-5 w-5" />
                      {item.label}
                    </Link>
                  </Button>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>
          <SidebarFooter>
            <LanguageSwitcher />
            <Button variant="destructive" onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              Déconnexion
            </Button>
          </SidebarFooter>
        </Sidebar>
        <div className="flex flex-col flex-1 h-screen">
            <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6 md:hidden">
                <SidebarTrigger>
                    <Button size="icon" variant="outline">
                        <PanelLeft className="h-5 w-5" />
                        <span className="sr-only">Ouvrir/Fermer le menu</span>
                    </Button>
                </SidebarTrigger>
                 <Link href="/" className="flex items-center gap-2">
                    <Logo className="size-7" />
                    <h1 className="text-lg font.headline font-bold">{PHARMACY_NAME}</h1>
                </Link>
            </header>
            <main className="flex-1 overflow-auto p-4 sm:p-6 bg-muted/40">
                {children}
            </main>
        </div>
      </div>
    </SidebarProvider>
  );
}