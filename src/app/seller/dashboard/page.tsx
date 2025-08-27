"use client";

import React, { useMemo } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import useStore from "@/hooks/use-store";
import { format, startOfDay, endOfDay, isWithinInterval } from "date-fns";
import { fr } from 'date-fns/locale';
import { Banknote, ShoppingCart, BookText } from "lucide-react";
import Link from "next/link";
import { CURRENCY_SYMBOL } from "@/config";

export default function SellerDashboardPage() {
  const { sales, user } = useStore();

  const dailyData = useMemo(() => {
    if (!user) return { totalRevenue: 0, salesCount: 0 };
    
    const start = startOfDay(new Date());
    const end = endOfDay(new Date());

    const filteredSales = sales.filter(s => 
        isWithinInterval(new Date(s.date), { start, end }) && s.sellerName === user.email
    );

    const totalRevenue = filteredSales.reduce((acc, sale) => acc + sale.total, 0);
    
    return {
      totalRevenue,
      salesCount: filteredSales.length,
    };
  }, [sales, user]);

  return (
    <div className="flex flex-col gap-8 animation-fade-in-up">
      <header>
        <h1 className="text-3xl font-bold font-headline flex items-center gap-2">
            Bonjour, {user?.email.split('@')[0] || 'Vendeur'}!
        </h1>
        <p className="text-muted-foreground">
            Voici votre résumé pour aujourd'hui, {format(new Date(), "PPP", { locale: fr })}.
        </p>
      </header>
      
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="bg-primary text-primary-foreground">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
                <span>Ventes du Jour</span>
                <Banknote className="h-6 w-6" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold">{dailyData.totalRevenue.toFixed(0)} {CURRENCY_SYMBOL}</p>
          </CardContent>
        </Card>
         <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
                <span>Transactions</span>
                <ShoppingCart className="h-6 w-6 text-muted-foreground" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold">{dailyData.salesCount}</p>
             <p className="text-sm text-muted-foreground">ventes réalisées aujourd'hui</p>
          </CardContent>
        </Card>
      </div>

       <div>
            <h2 className="text-2xl font-bold font-headline mb-4">Actions Rapides</h2>
            <div className="grid md:grid-cols-2 gap-4">
                <Link href="/seller/sales" className="block">
                     <Card className="hover:border-primary/80 hover:bg-muted/50 transition-all">
                        <CardHeader className="flex flex-row items-center justify-between">
                           <CardTitle className="text-xl">Nouvelle Vente</CardTitle>
                           <ShoppingCart className="h-6 w-6 text-primary" />
                        </CardHeader>
                        <CardContent>
                            <p className="text-muted-foreground">Accéder au terminal de vente pour enregistrer de nouvelles transactions client.</p>
                        </CardContent>
                    </Card>
                </Link>
                <Link href="/seller/daily-report" className="block">
                     <Card className="hover:border-accent/80 hover:bg-muted/50 transition-all">
                        <CardHeader className="flex flex-row items-center justify-between">
                           <CardTitle className="text-xl">Mon Rapport</CardTitle>
                           <BookText className="h-6 w-6 text-accent" />
                        </CardHeader>
                        <CardContent>
                            <p className="text-muted-foreground">Consulter vos ventes et ajouter des dépenses pour le rapport journalier.</p>
                        </CardContent>
                    </Card>
                </Link>
            </div>
       </div>

    </div>
  );
}