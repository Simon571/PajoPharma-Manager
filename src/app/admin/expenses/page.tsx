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
import { format } from "date-fns";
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
import { Plus, Receipt } from "lucide-react";
import { CURRENCY_SYMBOL } from "@/config";

const expenseSchema = z.object({
  description: z.string().min(3, "La description est requise (3 caractères min)."),
  amount: z.coerce.number().min(1, "Le montant doit être supérieur à 0."),
});

type ExpenseFormData = z.infer<typeof expenseSchema>;

export default function ExpensesPage() {
  const { expenses, addExpense } = useStore();
  const { toast } = useToast();

  const form = useForm<ExpenseFormData>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      description: "",
      amount: 0,
    },
  });
  
  const sortedExpenses = useMemo(() => {
    return [...expenses].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [expenses]);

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
        <h1 className="text-3xl font-bold font-headline flex items-center gap-2">
            <Receipt /> Gestion des Dépenses
        </h1>
        <p className="text-muted-foreground">
            Suivez et enregistrez toutes les dépenses opérationnelles de la pharmacie.
        </p>
      </header>
       <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2">
            <Card>
                <CardHeader>
                    <CardTitle>Historique des Dépenses</CardTitle>
                    <CardDescription>Liste de toutes les dépenses enregistrées, de la plus récente à la plus ancienne.</CardDescription>
                </CardHeader>
                <CardContent>
                     <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Libellé</TableHead>
                                <TableHead>Enregistré par</TableHead>
                                <TableHead className="text-right">Montant</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {sortedExpenses.length > 0 ? (
                                sortedExpenses.map((expense) => (
                                    <TableRow key={expense.id}>
                                        <TableCell>{format(new Date(expense.date), "PPP", { locale: fr })}</TableCell>
                                        <TableCell className="font-medium">{expense.description}</TableCell>
                                        <TableCell className="text-muted-foreground">{expense.sellerName}</TableCell>
                                        <TableCell className="text-right">{expense.amount.toFixed(0)} {CURRENCY_SYMBOL}</TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center h-24">Aucune dépense enregistrée pour le moment.</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
         <div>
            <Card>
            <CardHeader>
                <CardTitle>Nouvelle Dépense</CardTitle>
                <CardDescription>Ajoutez une dépense (ex: loyer, salaire, etc.).</CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField control={form.control} name="description" render={({ field }) => (
                        <FormItem><FormLabel>Libellé de la dépense</FormLabel><FormControl><Input placeholder="ex: Facture d'électricité" {...field} /></FormControl><FormMessage /></FormItem>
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
      </div>
    </div>
  );
}