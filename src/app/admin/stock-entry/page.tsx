"use client";

import React, { useState, useMemo } from "react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import useStore from "@/hooks/use-store";
import type { Medicine, StockEntry, PricingTier } from "@/lib/types";
import { Plus, Minus, Trash2, Search, PackagePlus, FileText, History, Edit } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import { useForm, useFieldArray } from "react-hook-form";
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
import { CURRENCY_SYMBOL } from "@/config";


interface StockCartItem {
  medicineId: string;
  name: string;
  quantity: number;
  purchasePrice: number;
  pricing: PricingTier[];
}

const pricingTierSchema = z.object({
    id: z.string().optional(),
    unitName: z.string().min(1, "Le nom de l'unité est requis"),
    price: z.coerce.number().min(0, "Le prix ne peut pas être négatif"),
    itemsPerUnit: z.coerce.number().int().min(1, "Doit contenir au moins 1 article"),
});

const stockEntryFormSchema = z.object({
  quantity: z.coerce.number().int().min(1, "La quantité doit être d'au moins 1"),
  purchasePrice: z.coerce.number().min(0, "Le prix d'achat ne peut être négatif"),
  pricing: z.array(pricingTierSchema).min(1, "Au moins un niveau de prix est requis"),
});

type StockEntryFormData = z.infer<typeof stockEntryFormSchema>;


function AddStockDialog({ medicine, onConfirm }: { medicine: Medicine; onConfirm: (data: StockCartItem) => void }) {
    const [isOpen, setIsOpen] = useState(false);

    const form = useForm<StockEntryFormData>({
        resolver: zodResolver(stockEntryFormSchema),
        defaultValues: {
            quantity: 10,
            purchasePrice: medicine.purchasePrice || 0,
            pricing: medicine.pricing,
        },
    });

    const { fields } = useFieldArray({
        control: form.control,
        name: "pricing",
    });

    const onSubmit = (values: StockEntryFormData) => {
        onConfirm({
            medicineId: medicine.id,
            name: medicine.name,
            quantity: values.quantity,
            purchasePrice: values.purchasePrice,
            pricing: values.pricing,
        });
        setIsOpen(false);
    };
    
    React.useEffect(() => {
        if(isOpen) {
            form.reset({
                quantity: 10,
                purchasePrice: medicine.purchasePrice || 0,
                pricing: medicine.pricing,
            });
        }
    }, [isOpen, medicine, form]);

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button size="sm">
                    <Plus className="mr-2 h-4 w-4" /> Ajouter
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Nouvel arrivage : {medicine.name}</DialogTitle>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                            <FormField control={form.control} name="quantity" render={({ field }) => (
                                <FormItem><FormLabel>Quantité à ajouter (unités de base)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                            <FormField control={form.control} name="purchasePrice" render={({ field }) => (
                                <FormItem><FormLabel>Nouveau Prix d'Achat Unitaire ({CURRENCY_SYMBOL})</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                        </div>
                        <div>
                            <h3 className="text-lg font-medium mb-2">Mettre à jour les prix de vente</h3>
                            <div className="space-y-4 max-h-60 overflow-y-auto pr-2">
                                {fields.map((field, index) => (
                                    <div key={field.id} className="grid grid-cols-2 gap-4 items-end p-2 border rounded-md">
                                        <FormField control={form.control} name={`pricing.${index}.unitName`} render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Format de vente</FormLabel>
                                                <FormControl><Input {...field} readOnly disabled className="bg-muted" /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}/>
                                        <FormField control={form.control} name={`pricing.${index}.price`} render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Nouveau Prix de Vente ({CURRENCY_SYMBOL})</FormLabel>
                                                <FormControl><Input type="number" {...field} /></FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}/>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <DialogFooter>
                            <DialogClose asChild><Button type="button" variant="ghost">Annuler</Button></DialogClose>
                            <Button type="submit">Confirmer l'ajout</Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}

export default function StockEntryPage() {
  const { medicines, addStockEntry } = useStore();
  const [cart, setCart] = useState<StockCartItem[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();

  const filteredMedicines = useMemo(() =>
    medicines
      .filter((med) =>
        med.name.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .sort((a, b) => a.name.localeCompare(b.name)),
    [medicines, searchTerm]
  );

  const addToCart = (item: StockCartItem) => {
    setCart((prevCart) => {
      const existingItemIndex = prevCart.findIndex(
        (cartItem) => cartItem.medicineId === item.medicineId
      );
      if (existingItemIndex > -1) {
        // Item already in cart, update it
        const newCart = [...prevCart];
        newCart[existingItemIndex] = item;
        return newCart;
      } else {
        // New item, add it to the cart
        return [...prevCart, item];
      }
    });
    toast({
        title: `${item.name} prêt pour l'entrée en stock.`,
        description: `Quantité: ${item.quantity}, PAU: ${item.purchasePrice} ${CURRENCY_SYMBOL}. Les prix de vente seront mis à jour.`,
        className: "bg-blue-100 text-blue-800",
    });
  };

  const removeFromCart = (medicineId: string) => {
      setCart(cart.filter((item) => item.medicineId !== medicineId));
  };


  const handleConfirmStockEntry = () => {
    if (cart.length === 0) return;
    const entryData = {
      items: cart.map((item) => ({
        medicineId: item.medicineId,
        name: item.name,
        quantityAdded: item.quantity,
      })),
      updates: cart.map(item => ({
        medicineId: item.medicineId,
        quantity: item.quantity,
        purchasePrice: item.purchasePrice,
        pricing: item.pricing,
      }))
    };
    
    addStockEntry(entryData);
    setCart([]);
    toast({
      title: "Stock mis à jour !",
      description: `${entryData.items.length} produit(s) ont été ajouté(s) à l'inventaire et leurs prix mis à jour.`,
      className: "bg-green-100 text-green-800",
    });
  };

  return (
    <div className="flex flex-col gap-4 h-full">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold font-headline">Alimentation du Stock</h1>
            <p className="text-muted-foreground">
              Ajoutez de nouveaux arrivages à votre inventaire et mettez à jour les prix.
            </p>
          </div>
          <Button asChild>
            <Link href="/admin/stock-history">
              <History className="mr-2 h-4 w-4" />
              Voir l'historique
            </Link>
          </Button>
        </header>
        <div className="grid md:grid-cols-2 gap-6 flex-1">
          {/* Products List */}
          <Card className="flex flex-col">
            <CardHeader>
              <CardTitle>Liste des Produits</CardTitle>
              <div className="relative pt-2">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher un produit..."
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </CardHeader>
            <CardContent className="flex-1 p-0">
              <ScrollArea className="h-[calc(100vh-22rem)]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Produit</TableHead>
                      <TableHead>Stock Actuel</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredMedicines.map((med) => (
                      <TableRow key={med.id}>
                        <TableCell className="font-medium">{med.name}</TableCell>
                        <TableCell>{med.stock}</TableCell>
                        <TableCell className="text-right">
                          <AddStockDialog medicine={med} onConfirm={addToCart} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Current Stock Entry Cart */}
          <Card className="flex flex-col">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PackagePlus className="h-6 w-6" />
                Nouvelle Entrée de Stock
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 p-0">
              <ScrollArea className="h-full">
                {cart.length > 0 ? (
                  <div className="divide-y p-6 pt-0">
                    {cart.map((item) => (
                      <div key={item.medicineId} className="py-3">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="font-medium">{item.name}</p>
                                <p className="text-sm text-muted-foreground">Quantité: +{item.quantity}</p>
                                <p className="text-sm text-muted-foreground">Nouveau PAU: {item.purchasePrice} {CURRENCY_SYMBOL}</p>
                            </div>
                            <Button size="icon" variant="ghost" className="h-8 w-8 text-red-500" onClick={() => removeFromCart(item.medicineId)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-6">
                    <FileText className="h-12 w-12 mb-4" />
                    <p>Aucun produit ajouté.</p>
                    <p className="text-xs text-center">Sélectionnez des produits dans la liste pour créer une nouvelle entrée de stock.</p>
                  </div>
                )}
              </ScrollArea>
            </CardContent>
            <CardFooter className="flex-col gap-4 !p-6 border-t">
              <Button size="lg" className="w-full bg-accent hover:bg-accent/90" onClick={handleConfirmStockEntry} disabled={cart.length === 0}>
                Confirmer l'Entrée en Stock
              </Button>
            </CardFooter>
          </Card>
        </div>
    </div>
  );
}