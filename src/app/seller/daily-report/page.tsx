"use client";

import React, { useMemo } from "react";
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
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import useStore from "@/hooks/use-store";
import { format, startOfDay, endOfDay, isWithinInterval } from "date-fns";
import { fr } from 'date-fns/locale';
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Banknote, MinusCircle, Plus } from "lucide-react";
import { CURRENCY_SYMBOL } from "@/config";

const expenseSchema = z.object({
  description: z.string().min(3, "La description est requise (3 caractères min)."),
  amount: z.coerce.number().min(1, "Le montant doit être supérieur à 0."),
});

type ExpenseFormData = z.infer<typeof expenseSchema>;

export default function SellerDailyReportPage() {
  const { sales, expenses, addExpense, userRole } = useStore();
  const { toast } = useToast();

  const form = useForm<ExpenseFormData>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      description: "",
      amount: 0,
    },
  });

  const dailyData = useMemo(() => {
    const start = startOfDay(new Date());
    const end = endOfDay(new Date());

    const myName = userRole === 'admin' ? 'Administrateur' : 'Vendeur';

    const filteredSales = sales.filter(s => 
        isWithinInterval(new Date(s.date), { start, end }) && s.sellerName === myName
    ).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const filteredExpenses = expenses.filter(e => 
        isWithinInterval(new Date(e.date), { start, end }) && e.sellerName === myName
    ).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const totalRevenue = filteredSales.reduce((acc, sale) => acc + sale.total, 0);
    const totalExpenses = filteredExpenses.reduce((acc, expense) => acc + expense.amount, 0);
    
    return {
      totalRevenue,
      totalExpenses,
      filteredSales,
      filteredExpenses,
    };
  }, [sales, expenses, userRole]);

  const onSubmit = (values: ExpenseFormData) => {
    addExpense(values);
    toast({
        title: "Dépense enregistrée",
        description: `${values.description} - ${values.amount} ${CURRENCY_SYMBOL}`,
        className: "bg-green-100 text-green-800",
    });
    form.reset();
  };

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-bold font-headline">Mon Rapport du Jour</h1>
        <p className="text-muted-foreground">
            Consultez vos ventes et enregistrez vos dépenses pour la journée du {format(new Date(), "PPP", { locale: fr })}.
        </p>
      </header>
      
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Résumé de la journée</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-200 rounded-full">
                        <Banknote className="h-6 w-6 text-blue-700" />
                    </div>
                    <div>
                        <p className="text-sm text-blue-600">Ventes totales</p>
                        <p className="text-2xl font-bold text-blue-800">{dailyData.totalRevenue.toFixed(0)} {CURRENCY_SYMBOL}</p>
                    </div>
                </div>
            </div>
             <div className="flex items-center justify-between p-4 bg-orange-50 rounded-lg">
                 <div className="flex items-center gap-3">
                    <div className="p-2 bg-orange-200 rounded-full">
                        <MinusCircle className="h-6 w-6 text-orange-700" />
                    </div>
                    <div>
                        <p className="text-sm text-orange-600">Dépenses totales</p>
                        <p className="text-2xl font-bold text-orange-800">{dailyData.totalExpenses.toFixed(0)} {CURRENCY_SYMBOL}</p>
                    </div>
                </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Enregistrer une nouvelle dépense</CardTitle>
            <CardDescription>Ajoutez une dépense effectuée aujourd'hui.</CardDescription>
          </a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+`
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                 <FormField control={form.control} name="description" render={({ field }) => (
                    <FormItem><FormLabel>Libellé de la dépense</FormLabel><FormControl><Input placeholder="ex: Achat d'eau" {...field} /></FormControl><FormMessage /></FormItem>
                )}/>
                 <FormField control={form.control} name="amount" render={({ field }) => (
                    <FormItem><FormLabel>Montant ({CURRENCY_SYMBOL})</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                )}/>
                <Button type="submit" className="w-full">
                    <Plus className="mr-2 h-4 w-4" />
                    Ajouter la dépense
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
            <CardHeader>
                <CardTitle>Détail de mes ventes du jour</CardTitle>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Heure</TableHead>
                            <TableHead>N° Facture</TableHead>
                            <TableHead className="text-right">Montant</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {dailyData.filteredSales.length > 0 ? (
                            dailyData.filteredSales.map((sale) => (
                                <TableRow key={sale.id}>
                                    <TableCell>{format(new Date(sale.date), "p", { locale: fr })}</TableCell>
                                    <TableCell>...{sale.id.slice(-6)}</TableCell>
                                    <TableCell className="text-right">{sale.total.toFixed(0)} {CURRENCY_SYMBOL}</TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={3} className="text-center h-24">Aucune vente enregistrée pour aujourd'hui.</TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>Détail de mes dépenses du jour</CardTitle>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                             <TableHead>Heure</TableHead>
                            <TableHead>Libellé</TableHead>
                            <TableHead className="text-right">Montant</_TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                         {dailyData.filteredExpenses.length > 0 ? (
                            dailyData.filteredExpenses.map((expense) => (
                                <TableRow key={expense.id}>
                                    <TableCell>{format(new Date(expense.date), "p", { locale: fr })}</TableCell>
                                    <TableCell>{expense.description}</TableCell>
                                    <TableCell className="text-right">{expense.amount.toFixed(0)} {CURRENCY_SYMBOL}</TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={3} className="text-center h-24">Aucune dépense enregistrée pour aujourd'hui.</TableCell>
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