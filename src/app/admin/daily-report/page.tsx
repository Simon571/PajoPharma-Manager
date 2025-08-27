"use client";

import React, { useState, useMemo } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarIcon, Banknote, TrendingUp, TrendingDown, PackagePlus, MinusCircle, User, Users, Percent, ShoppingBasket } from "lucide-react";
import useStore from "@/hooks/use-store";
import { format, startOfDay, endOfDay, isWithinInterval } from "date-fns";
import { fr } from 'date-fns/locale';
import { Badge } from "@/components/ui/badge";
import { CURRENCY_SYMBOL } from "@/config";

export default function DailyReportPage() {
  const [date, setDate] = useState<Date>(new Date());
  const { sales, stockEntries, expenses } = useStore();

  const dailyData = useMemo(() => {
    const start = startOfDay(date);
    const end = endOfDay(date);

    const filteredSales = sales.filter(s => isWithinInterval(new Date(s.date), { start, end }));
    const filteredStockEntries = stockEntries.filter(e => isWithinInterval(new Date(e.date), { start, end }));
    const filteredExpenses = expenses.filter(e => isWithinInterval(new Date(e.date), { start, end }));

    const totalRevenue = filteredSales.reduce((acc, sale) => acc + sale.total, 0);
    const totalExpenses = filteredExpenses.reduce((acc, expense) => acc + expense.amount, 0);
    
    const totalCost = filteredSales.reduce((acc, sale) => {
      const saleCost = sale.items.reduce((itemAcc, item) => {
        // Here we use the captured purchase price
        const costOfItem = (item.purchasePricePerUnit || 0) * item.itemsPerUnit * item.quantity;
        return itemAcc + costOfItem;
      }, 0);
      return acc + saleCost;
    }, 0);

    const totalProfit = totalRevenue - totalCost - totalExpenses;
    
    const profitMargin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;
    const averageBasket = filteredSales.length > 0 ? totalRevenue / filteredSales.length : 0;

    const allSoldItems = filteredSales.flatMap(s => 
        s.items.map((i, index) => ({
            ...i,
            uniqueKey: `${s.id}-${i.medicineId}-${i.unitName}-${index}`, // Create a truly unique key
            totalSale: i.pricePerUnit * i.quantity,
            totalCost: (i.purchasePricePerUnit || 0) * i.itemsPerUnit * i.quantity,
            profit: (i.pricePerUnit * i.quantity) - ((i.purchasePricePerUnit || 0) * i.itemsPerUnit * i.quantity)
        }))
    );

    const sellerNames = Array.from(new Set([...filteredSales.map(s => s.sellerName), ...filteredExpenses.map(e => e.sellerName)]));
    
    const reportsBySeller = sellerNames.map(sellerName => {
        const sellerSales = filteredSales.filter(s => s.sellerName === sellerName);
        const sellerExpenses = filteredExpenses.filter(e => e.sellerName === sellerName);

        const sellerRevenue = sellerSales.reduce((acc, sale) => acc + sale.total, 0);
        const sellerTotalExpenses = sellerExpenses.reduce((acc, expense) => acc + expense.amount, 0);
        
        return {
            name: sellerName,
            totalRevenue: sellerRevenue,
            totalExpenses: sellerTotalExpenses,
            sales: sellerSales,
            expenses: sellerExpenses,
        };
    }).sort((a,b) => b.totalRevenue - a.totalRevenue);
    
    return {
      totalRevenue,
      totalCost,
      totalExpenses,
      totalProfit,
      profitMargin,
      averageBasket,
      filteredSales,
      filteredStockEntries,
      filteredExpenses,
      allSoldItems,
      reportsBySeller
    };
  }, [date, sales, stockEntries, expenses]);


  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
            <h1 className="text-3xl font-bold font-headline">Rapport Journalier Global</h1>
            <p className="text-muted-foreground">
                Aperçu complet des activités de la pharmacie.
            </p>
        </div>
        <Popover>
            <PopoverTrigger asChild>
                <Button
                variant={"outline"}
                className="w-[280px] justify-start text-left font-normal mt-4 md:mt-0"
                >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {date ? format(date, "PPP", {locale: fr}) : <span>Choisir une date</span>}
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
                <Calendar
                mode="single"
                selected={date}
                onSelect={(d) => d && setDate(d)}
                initialFocus
                />
            </PopoverContent>
        </Popover>
      </header>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenu Total</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dailyData.totalRevenue.toFixed(0)} {CURRENCY_SYMBOL}</div>
            <p className="text-xs text-muted-foreground">
              Basé sur {dailyData.filteredSales.length} ventes
            </p>
          </CardContent>
        </Card>
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Coût des Ventes</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dailyData.totalCost.toFixed(0)} {CURRENCY_SYMBOL}</div>
             <p className="text-xs text-muted-foreground">Coût des marchandises vendues</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Dépenses</CardTitle>
            <MinusCircle className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dailyData.totalExpenses.toFixed(0)} {CURRENCY_SYMBOL}</div>
             <p className="text-xs text-muted-foreground">{dailyData.filteredExpenses.length} dépenses enregistrées</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Bénéfice Net</CardTitle>
            <Banknote className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dailyData.totalProfit.toFixed(0)} {CURRENCY_SYMBOL}</div>
            <p className="text-xs text-muted-foreground">Revenu - Coût - Dépenses</p>
          </CardContent>
        </Card>
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Marge Bénéficiaire</CardTitle>
            <Percent className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dailyData.profitMargin.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">Rentabilité de la journée</p>
          </CardContent>
        </Card>
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Panier Moyen</CardTitle>
            <ShoppingBasket className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dailyData.averageBasket.toFixed(0)} {CURRENCY_SYMBOL}</div>
            <p className="text-xs text-muted-foreground">Revenu moyen par vente</p>
          </CardContent>
        </Card>
      </div>

       <div className="space-y-6">
        <Card>
            <CardHeader>
                <CardTitle>Détail Complet des Ventes</CardTitle>
                <CardDescription>Liste de tous les articles vendus le {format(date, "PPP", { locale: fr })}.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Produit</TableHead>
                            <TableHead>Qté</TableHead>
                            <TableHead>PV</TableHead>
                            <TableHead>Coût</TableHead>
                            <TableHead>Bénéfice</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {dailyData.allSoldItems.length > 0 ? (
                            dailyData.allSoldItems.map((item) => (
                                <TableRow key={item.uniqueKey}>
                                    <TableCell>{item.name} ({item.unitName})</TableCell>
                                    <TableCell>{item.quantity}</TableCell>
                                    <TableCell>{item.totalSale.toFixed(0)}</TableCell>
                                    <TableCell>{item.totalCost.toFixed(0)}</TableCell>
                                    <TableCell className={item.profit > 0 ? 'text-green-600' : 'text-red-600'}>
                                        {item.profit.toFixed(0)}
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center h-24">Aucune vente enregistrée pour ce jour.</TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
        
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><PackagePlus /> Entrées de Stock du Jour</CardTitle>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Produit</TableHead>
                            <TableHead>Quantité Ajoutée</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                    {dailyData.filteredStockEntries.length > 0 ? (
                            dailyData.filteredStockEntries.flatMap((entry, entryIndex) => 
                                entry.items.map((item, itemIndex) => (
                                    <TableRow key={`${entry.id}-${item.medicineId}-${entryIndex}-${itemIndex}`}>
                                        <TableCell>{item.name}</TableCell>
                                        <TableCell>+{item.quantityAdded}</TableCell>
                                    </TableRow>
                                ))
                            )
                    ) : (
                            <TableRow>
                                <TableCell colSpan={2} className="text-center h-24">Aucune entrée de stock.</TableCell>
                            </TableRow>
                    )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
      </div>

       <div className="space-y-6">
            <h2 className="text-2xl font-bold font-headline flex items-center gap-2 pt-4 border-t">
                <Users /> Rapports par Vendeur
            </h2>
            {dailyData.reportsBySeller.length > 0 ? dailyData.reportsBySeller.map(sellerReport => (
                <Card key={sellerReport.name} className="overflow-hidden">
                    <CardHeader className="bg-muted/50">
                        <CardTitle className="flex items-center justify-between">
                            <span className="flex items-center gap-2"><User /> {sellerReport.name}</span>
                             <div className="flex gap-4 text-sm">
                                <Badge variant="secondary">Ventes: {sellerReport.totalRevenue.toFixed(0)} {CURRENCY_SYMBOL}</Badge>
                                <Badge variant="destructive">Dépenses: {sellerReport.totalExpenses.toFixed(0)} {CURRENCY_SYMBOL}</Badge>
                            </div>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                         <div className="grid md:grid-cols-2">
                            <div className="p-6">
                               <h4 className="font-semibold mb-2">Ventes de {sellerReport.name}</h4>
                               <Table>
                                   <TableHeader><TableRow><TableHead>Facture</TableHead><TableHead className="text-right">Montant</TableHead></TableRow></TableHeader>
                                   <TableBody>
                                       {sellerReport.sales.length > 0 ? sellerReport.sales.map(sale => (
                                           <TableRow key={`sale-${sellerReport.name}-${sale.id}`}><TableCell>...{sale.id.slice(-6)}</TableCell><TableCell className="text-right">{sale.total.toFixed(0)} {CURRENCY_SYMBOL}</TableCell></TableRow>
                                       )) : <TableRow><TableCell colSpan={2} className="h-24 text-center">Aucune vente.</TableCell></TableRow>}
                                   </TableBody>
                               </Table>
                            </div>
                            <div className="p-6 border-l">
                                <h4 className="font-semibold mb-2">Dépenses de {sellerReport.name}</h4>
                                <Table>
                                    <TableHeader><TableRow><TableHead>Libellé</TableHead><TableHead className="text-right">Montant</TableHead></TableRow></TableHeader>
                                   <TableBody>
                                       {sellerReport.expenses.length > 0 ? sellerReport.expenses.map(expense => (
                                           <TableRow key={`exp-${sellerReport.name}-${expense.id}`}><TableCell>{expense.description}</TableCell><TableCell className="text-right">{expense.amount.toFixed(0)} {CURRENCY_SYMBOL}</TableCell></TableRow>
                                       )) : <TableRow><TableCell colSpan={2} className="h-24 text-center">Aucune dépense.</TableCell></TableRow>}
                                   </TableBody>
                                </Table>
                            </div>
                         </div>
                    </CardContent>
                </Card>
            )) : (
                 <Card>
                    <CardContent className="p-8 text-center text-muted-foreground">
                        <p>Aucune donnée de vendeur à afficher pour ce jour.</p>
                    </CardContent>
                </Card>
            )}
        </div>
    </div>
  );
}