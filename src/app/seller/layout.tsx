"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShoppingCart, LogOut, BookText, Loader2, LayoutDashboard } from "lucide-react";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import useStore from "@/hooks/use-store";
import { usePathname } from 'next/navigation';
import { cn } from "@/lib/utils";
import { PHARMACY_NAME } from "@/config";

export default function SellerLayout({ children }: { children: React.ReactNode }) {
  const { setUserRole, userRole, isHydrated } = useStore();
  const router = useRouter();
  const pathname = usePathname();
  
  useEffect(() => {
    if (isHydrated && (userRole !== 'seller' && userRole !== 'admin')) {
      router.replace("/login");
    }
  }, [isHydrated, userRole, router]);

  const handleLogout = async () => {
    setUserRole(null);
    router.push('/login');
  }
  
  if (!isHydrated || (userRole !== 'seller' && userRole !== 'admin')) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const dashboardActive = pathname === '/seller/dashboard';
  const salesActive = pathname === '/seller/sales';
  const reportActive = pathname === '/seller/daily-report';

  const dashboardClasses = dashboardActive ? "bg-primary text-primary-foreground hover:bg-primary/90" : "hover:bg-primary/5 text-primary";
  const salesClasses = salesActive ? "bg-secondary text-secondary-foreground hover:bg-secondary/90" : "hover:bg-secondary/5 text-secondary";
  const reportClasses = reportActive ? "bg-amber-500 text-white hover:bg-amber-500/90" : "hover:bg-amber-500/5 text-amber-600";
  
  // Classes for the mobile footer nav
  const mobileDashboardClasses = dashboardActive ? "bg-primary/10 text-primary" : "text-muted-foreground";
  const mobileSalesClasses = salesActive ? "bg-secondary/10 text-secondary" : "text-muted-foreground";
  const mobileReportClasses = reportActive ? "bg-amber-500/10 text-amber-600" : "text-muted-foreground";

  return (
      <div className="flex flex-col min-h-screen bg-background">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b bg-card px-4 sm:px-6">
            <Link href="/seller/dashboard" className="flex items-center gap-2">
              <Logo className="size-8 text-primary" />
              <h1 className="text-xl font-headline font-bold">{PHARMACY_NAME} Vendeur</h1>
            </Link>
            <nav className="hidden md:flex items-center gap-2">
                 <Button asChild variant="ghost" className={cn("h-10 justify-start font-bold", dashboardClasses)}>
                    <Link href="/seller/dashboard"><LayoutDashboard className="mr-2 h-4 w-4" />Tableau de bord</Link>
                  </Button>
                  <Button asChild variant="ghost" className={cn("h-10 justify-start font-bold", salesClasses)}>
                    <Link href="/seller/sales"><ShoppingCart className="mr-2 h-4 w-4" />Ventes</Link>
                  </Button>
                  <Button asChild variant="ghost" className={cn("h-10 justify-start font-bold", reportClasses)}>
                    <Link href="/seller/daily-report"><BookText className="mr-2 h-4 w-4" />Rapport Journalier</Link>
                  </Button>
            </nav>
            <Button variant="destructive" onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                Déconnexion
            </Button>
        </header>
        <main className="flex-1 p-4 sm:p-6 bg-muted/40">
            {children}
        </main>
         <footer className="md:hidden sticky bottom-0 z-30 flex h-16 items-center justify-around gap-4 border-t bg-card px-4 sm:px-6">
            <Link href="/seller/dashboard" className={cn("flex flex-col items-center gap-1 p-2 rounded-md transition-colors w-24", mobileDashboardClasses)}>
              <LayoutDashboard className="h-6 w-6" />
              <span className="text-xs">Tableau de bord</span>
            </Link>
            <Link href="/seller/sales" className={cn("flex flex-col items-center gap-1 p-2 rounded-md transition-colors w-24", mobileSalesClasses)}>
              <ShoppingCart className="h-6 w-6" />
              <span className="text-xs">Ventes</span>
            </Link>
            <Link href="/seller/daily-report" className={cn("flex flex-col items-center gap-1 p-2 rounded-md transition-colors w-24", mobileReportClasses)}>
              <BookText className="h-6 w-6" />
              <span className="text-xs">Rapport</span>
            </Link>
        </footer>
      </div>
  );
}