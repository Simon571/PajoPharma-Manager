"use client";

import React from "react";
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
import { Badge } from "@/components/ui/badge";
import useStore from "@/hooks/use-store";
import { Banknote, Package, TrendingDown, TrendingUp, Warehouse, AlertOctagon, Clock, Award, Frown } from "lucide-react";
import { format, subDays, differenceInDays, isBefore, startOfDay } from "date-fns";
import { fr } from 'date-fns/locale';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartConfig } from "@/components/ui/chart";
import { CURRENCY_SYMBOL } from "@/config";

export default function DashboardPage() {
  const { sales, medicines } = useStore();

  const totalRevenue = sales.reduce((acc, sale) => acc + sale.total, 0);
  const totalSales = sales.length;
  const lowStockItems = medicines.filter(
    (med) => med.stock > 0 && med.stock <= 10
  ).length;
  const outOfStockItems = medicines.filter((med) => med.stock === 0).length;

  const last7DaysSales = sales.filter(s => new Date(s.date) >= subDays(new Date(), 7));
  const salesByDay = last7DaysSales.reduce((acc, sale) => {
      const day = format(new Date(sale.date), 'eeee', { locale: fr });
      acc[day] = (acc[day] || 0) + sale.total;
      return acc;
  }, {} as Record<string, number>);

  const chartData = Object.keys(salesByDay).map(day => ({
    name: day.substring(0, 3),
    total: salesByDay[day]
  })).reverse();

  const stockStatusData = [
      { name: 'En Stock', value: medicines.filter(m => m.stock > 10).length, fill: 'var(--color-inStock)' },
      { name: 'Stock Faible', value: lowStockItems, fill: 'var(--color-lowStock)' },
      { name: 'En Rupture', value: outOfStockItems, fill: 'var(--color-outOfStock)' },
  ];

  const { expiredItems, expiringSoonItems } = React.useMemo(() => {
    const today = startOfDay(new Date());
    const expired = medicines.filter(
      (m) => m.expiryDate && isBefore(new Date(m.expiryDate), today)
    );
    const expiringSoon = medicines.filter((m) => {
      if (!m.expiryDate || isBefore(new Date(m.expiryDate), today)) {
        return false;
      }
      const daysUntilExpiry = differenceInDays(new Date(m.expiryDate), today);
      return daysUntilExpiry <= 60;
    });
    return { expiredItems: expired, expiringSoonItems: expiringSoon };
  }, [medicines]);

  const productPerformance = React.useMemo(() => {
    const productSales: { [key: string]: { name: string; revenue: number } } = {};
    sales.forEach(sale => {
      sale.items.forEach(item => {
        if (!productSales[item.medicineId]) {
          productSales[item.medicineId] = { name: item.name, revenue: 0 };
        }
        productSales[item.medicineId].revenue += item.pricePerUnit * item.quantity;
      });
    });
    const sortedProducts = Object.values(productSales).sort((a, b) => b.revenue - a.revenue);
    return {
      topPerforming: sortedProducts.slice(0, 5),
      leastPerforming: sortedProducts.slice(-5).reverse(),
    };
  }, [sales]);

  const chartConfig = {
    total: {
      label: "Revenu",
      color: "hsl(var(--chart-1))",
    },
    inStock: {
      label: "En Stock",
      color: "hsl(var(--chart-2))",
    },
    lowStock: {
      label: "Stock Faible",
      color: "hsl(var(--chart-4))",
    },
    outOfStock: {
      label: "En Rupture",
      color: "hsl(var(--chart-5))",
    },
  } satisfies ChartConfig

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-bold font-headline">Tableau de bord administrateur</h1>
        <p className="text-muted-foreground">
          Aperçu en temps réel des activités de votre pharmacie.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenu Total</CardTitle>
            <Banknote className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {totalRevenue.toFixed(0)} {CURRENCY_SYMBOL}
            </div>
            <p className="text-xs text-muted-foreground">
              Basé sur {totalSales} ventes
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ventes</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{totalSales}</div>
            <p className="text-xs text-muted-foreground">
              Total des transactions
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Stock Faible</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{lowStockItems}</div>
            <p className="text-xs text-muted-foreground">
              Articles avec 10 unités ou moins
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">En Rupture de Stock</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{outOfStockItems}</div>
            <p className="text-xs text-muted-foreground">Articles non disponibles</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Produits Périmés</CardTitle>
            <AlertOctagon className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{expiredItems.length}</div>
            <p className="text-xs text-muted-foreground">Articles à retirer du stock</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Expire Bientôt</CardTitle>
            <Clock className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{expiringSoonItems.length}</div>
            <p className="text-xs text-muted-foreground">Articles expirant dans les 60 jours</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Revenus des 7 derniers jours</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
             <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
                <BarChart accessibilityLayer data={chartData}>
                    <CartesianGrid vertical={false} />
                    <XAxis
                    dataKey="name"
                    tickLine={false}
                    tickMargin={10}
                    axisLine={false}
                    />
                    <YAxis tickLine={false} axisLine={false} tickFormatter={(value) => `${value} ${CURRENCY_SYMBOL}`} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="total" fill="var(--color-total)" radius={4} />
                </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card className="lg:col-span-3">
             <CardHeader>
                <CardTitle>Aperçu de l'inventaire</CardTitle>
                <CardDescription>Répartition des articles par statut.</CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center">
                 <ChartContainer
                    config={chartConfig}
                    className="mx-auto aspect-square min-h-[250px]"
                >
                    <PieChart>
                    <ChartTooltip content={<ChartTooltipContent nameKey="name" />} />
                    <Pie data={stockStatusData} dataKey="value" nameKey="name">
                        {stockStatusData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                    </Pie>
                    <Legend />
                    </PieChart>
                </ChartContainer>
            </CardContent>
        </Card>
      </div>

       <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Award className="text-amber-500" /> Top 5 des produits</CardTitle>
            <CardDescription>Produits générant le plus de revenus.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Produit</TableHead>
                  <TableHead className="text-right">Revenu</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {productPerformance.topPerforming.length > 0 ? (
                  productPerformance.topPerforming.map(p => (
                    <TableRow key={p.name}>
                      <TableCell className="font-medium">{p.name}</TableCell>
                      <TableCell className="text-right">{p.revenue.toFixed(0)} {CURRENCY_SYMBOL}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={2} className="text-center h-24">Aucune donnée de vente.</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Frown className="text-red-500" /> 5 produits les moins vendus</CardTitle>
            <CardDescription>Produits générant le moins de revenus.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Produit</TableHead>
                  <TableHead className="text-right">Revenu</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {productPerformance.leastPerforming.length > 0 ? (
                  productPerformance.leastPerforming.map(p => (
                    <TableRow key={p.name}>
                      <TableCell className="font-medium">{p.name}</TableCell>
                      <TableCell className="text-right">{p.revenue.toFixed(0)} {CURRENCY_SYMBOL}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={2} className="text-center h-24">Aucune donnée de vente.</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
          <CardTitle>Alertes d'Expiration</CardTitle>
          <CardDescription>Liste des produits périmés ou qui approchent de leur date d'expiration.</CardDescription>
          </CardHeader>
          <CardContent>
          <Table>
              <TableHeader>
              <TableRow>
                  <TableHead>Produit</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Date d'expiration</TableHead>
                  <TableHead>Statut</TableHead>
              </TableRow>
              </TableHeader>
              <TableBody>
              {[...expiredItems, ...expiringSoonItems].length > 0 ? (
                  [...expiredItems, ...expiringSoonItems].map((item) => {
                      const isExpired = isBefore(new Date(item.expiryDate), new Date());
                      return (
                        <TableRow key={item.id}>
                            <TableCell className="font-medium">{item.name}</TableCell>
                            <TableCell>{item.stock}</TableCell>
                            <TableCell>{format(new Date(item.expiryDate), 'PPP', {locale: fr})}</TableCell>
                            <TableCell>
                                <Badge variant={isExpired ? "destructive" : "secondary"} className={!isExpired ? "bg-orange-100 text-orange-800" : ""}>
                                    {isExpired ? "Périmé" : `Expire dans ${differenceInDays(new Date(item.expiryDate), new Date())} jours`}
                                </Badge>
                            </TableCell>
                        </TableRow>
                      )
                  })
              ) : (
                  <TableRow>
                  <TableCell colSpan={4} className="text-center h-24">
                      Aucun produit périmé ou expirant bientôt.
                  </TableCell>
                  </TableRow>
              )}
              </TableBody>
          </Table>
          </CardContent>
      </Card>
        <Card>
          <CardHeader>
          <CardTitle>Ventes Récentes</CardTitle>
          </CardHeader>
          <CardContent>
          <Table>
              <TableHeader>
              <TableRow>
                  <TableHead>ID Vente</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Articles</TableHead>
                  <TableHead className="text-right">Montant</TableHead>
              </TableRow>
              </TableHeader>
              <TableBody>
              {sales.length > 0 ? (
                  sales.slice(0, 10).map((sale) => (
                  <TableRow key={sale.id}>
                      <TableCell className="font-medium">
                      {sale.id.slice(-6)}
                      </TableCell>
                      <TableCell>
                      {format(new Date(sale.date), "PPP p", { locale: fr })}
                      </TableCell>
                      <TableCell>{sale.items.length}</TableCell>
                      <TableCell className="text-right">
                      {sale.total.toFixed(0)} {CURRENCY_SYMBOL}
                      </TableCell>
                  </TableRow>
                  ))
              ) : (
                  <TableRow>
                  <TableCell colSpan={4} className="text-center h-24">
                      Aucune vente pour le moment.
                  </TableCell>
                  </TableRow>
              )}
              </TableBody>
          </Table>
          </CardContent>
      </Card>
      </div>
    </div>
  );
}