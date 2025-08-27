"use client";

import React, { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableCaption,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Input } from "@/components/ui/input";
import useStore from "@/hooks/use-store";
import type { Medicine, PricingTier } from "@/lib/types";
import { Edit, Plus, Trash2, AlertTriangle } from "lucide-react";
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
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { CURRENCY_SYMBOL } from "@/config";


const pricingTierSchema = z.object({
    id: z.string().optional(),
    unitName: z.string().min(1, "Le nom de l'unité est requis"),
    price: z.coerce.number().min(0, "Le prix ne peut pas être négatif"),
    itemsPerUnit: z.coerce.number().int().min(1, "Doit contenir au moins 1 article"),
});

const medicineUpdateSchema = z.object({
  stock: z.coerce.number().int().min(0, "Le stock ne peut pas être négatif"),
  purchasePrice: z.coerce.number().min(0, "Le prix d'achat ne peut être négatif").optional(),
  expiryDate: z.string().optional(),
  pricing: z.array(pricingTierSchema).min(1, "Au moins un niveau de prix est requis"),
});

const newMedicineSchema = z.object({
    name: z.string().min(3, "Le nom est requis (3 caractères min)."),
    unit: z.string().min(1, "L'unité de base est requise."),
    stock: z.coerce.number().int().min(0, "Le stock ne peut pas être négatif").default(0),
    purchasePrice: z.coerce.number().min(0, "Le prix d'achat ne peut être négatif").default(0),
    expiryDate: z.string().optional(),
    pricing: z.array(pricingTierSchema).min(1, "Au moins un niveau de prix est requis."),
})

function AddMedicineDialog() {
    const [isOpen, setIsOpen] = useState(false);
    const { addMedicine } = useStore();
    const { toast } = useToast();

    const form = useForm<z.infer<typeof newMedicineSchema>>({
        resolver: zodResolver(newMedicineSchema),
        defaultValues: {
            name: "",
            unit: "",
            stock: 0,
            purchasePrice: 0,
            expiryDate: "",
            pricing: [{ unitName: "Unité", price: 100, itemsPerUnit: 1 }],
        },
    });

     const { fields, append, remove } = useFieldArray({
        control: form.control,
        name: "pricing",
    });

    const onSubmit = (values: z.infer<typeof newMedicineSchema>) => {
        addMedicine(values);
        toast({
            title: "Produit ajouté",
            description: `${values.name} a été ajouté à votre inventaire.`,
            className: "bg-green-100 text-green-800",
        });
        form.reset();
        setIsOpen(false);
    }
    
    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Ajouter un nouveau produit
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-3xl">
                <DialogHeader>
                    <DialogTitle>Ajouter un nouveau produit à l'inventaire</DialogTitle>
                    <DialogDescription>
                        Remplissez les informations de base pour ce nouveau produit. Vous pourrez les modifier plus tard.
                    </DialogDescription>
                </DialogHeader>
                 <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                           <FormField control={form.control} name="name" render={({ field }) => (
                                <FormItem><FormLabel>Nom du produit</FormLabel><FormControl><Input placeholder="ex: Paracétamol 500 mg" {...field} autoComplete="off" /></FormControl><FormMessage /></FormItem>
                            )}/>
                             <FormField control={form.control} name="unit" render={({ field }) => (
                                <FormItem><FormLabel>Conditionnement de base</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Sélectionner un conditionnement" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        <SelectItem value="Comprimé">Comprimé</SelectItem>
                                        <SelectItem value="Gélule">Gélule</SelectItem>
                                        <SelectItem value="Sachet">Sachet</SelectItem>
                                        <SelectItem value="Flacon">Flacon</SelectItem>
                                        <SelectItem value="Tube">Tube</SelectItem>
                                        <SelectItem value="Pommade">Pommade</SelectItem>
                                        <SelectItem value="Injectable">Injectable</SelectItem>
                                        <SelectItem value="Autre">Autre</SelectItem>
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                                </FormItem>
                            )}/>
                            <FormField control={form.control} name="stock" render={({ field }) => (
                                <FormItem><FormLabel>Quantité en stock (unités de base)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                             <FormField control={form.control} name="purchasePrice" render={({ field }) => (
                                <FormItem><FormLabel>Prix d'Achat Unitaire ({CURRENCY_SYMBOL})</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                            <FormField control={form.control} name="expiryDate" render={({ field }) => (
                                <FormItem><FormLabel>Date d'expiration</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                        </div>

                         <div>
                            <h3 className="text-lg font-medium mb-2">Formats de vente</h3>
                            <div className="space-y-4">
                                {fields.map((field, index) => (
                                    <div key={field.id} className="grid grid-cols-4 gap-2 items-center p-2 border rounded-md">
                                        <FormField control={form.control} name={`pricing.${index}.unitName`} render={({ field }) => (
                                            <FormItem><FormLabel>Nom Format</FormLabel><FormControl><Input placeholder="ex: Plaquette" {...field} /></FormControl><FormMessage /></FormItem>
                                        )}/>
                                         <FormField control={form.control} name={`pricing.${index}.itemsPerUnit`} render={({ field }) => (
                                            <FormItem><FormLabel>Articles/Format</FormLabel><FormControl><Input type="number" placeholder="ex: 10" {...field} /></FormControl><FormMessage /></FormItem>
                                        )}/>
                                        <FormField control={form.control} name={`pricing.${index}.price`} render={({ field }) => (
                                            <FormItem><FormLabel>Prix de Vente ({CURRENCY_SYMBOL})</FormLabel><FormControl><Input type="number" step="1" {...field} /></FormControl><FormMessage /></FormMessage>
                                        )}/>
                                        <Button type="button" variant="destructive" size="icon" onClick={() => remove(index)}>
                                            <Trash2 className="h-4 w-4"/>
                                        </Button>
                                    </div>
                                ))}
                            </div>
                           
                        </div>
                        <div className="flex justify-between items-center mt-4">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => append({ unitName: '', price: 0, itemsPerUnit: 1 })}
                                >
                                <Plus className="mr-2 h-4 w-4" />
                                Ajouter un format de vente
                            </Button>
                             <div className="flex gap-2">
                                <Button type="button" variant="ghost" onClick={() => setIsOpen(false)}>Annuler</Button>
                                <Button type="submit" className="bg-accent hover:bg-accent/90">Créer le produit</Button>
                            </div>
                        </div>
                    </form>
                 </Form>
            </DialogContent>
        </Dialog>
    )
}

function DeleteMedicineDialog({ medicine, onConfirm, disabled }: { medicine: Medicine, onConfirm: () => void, disabled?: boolean }) {
    if (disabled) {
        return (
            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <span tabIndex={0}>
                            <Button variant="ghost" size="icon" disabled>
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </span>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>Ce produit a des ventes associées et ne peut être supprimé.</p>
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>
        );
    }
    
    return (
        <AlertDialog>
            <AlertDialogTrigger asChild>
                <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                    <Trash2 className="h-4 w-4" />
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                <AlertDialogTitle>Êtes-vous absolument sûr?</AlertDialogTitle>
                <AlertDialogDescription>
                    Cette action ne peut pas être annulée. Cela supprimera définitivement le produit "{medicine.name}" de votre inventaire.
                </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                <AlertDialogCancel>Annuler</AlertDialogCancel>
                <AlertDialogAction onClick={onConfirm} className="bg-destructive hover:bg-destructive/90">
                    Supprimer
                </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}

export default function InventoryPage() {
  const { medicines, sales, updateMedicineDetails, deleteMedicine } = useStore();
  const [isUpdateDialogOpen, setUpdateDialogOpen] = useState(false);
  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null);
  const { toast } = useToast();
  
  const form = useForm<z.infer<typeof medicineUpdateSchema>>({
    resolver: zodResolver(medicineUpdateSchema),
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "pricing",
  });

  const handleUpdateSubmit = (values: z.infer<typeof medicineUpdateSchema>) => {
    if (selectedMedicine) {
      updateMedicineDetails(selectedMedicine.id, values);
      toast({
        title: "Succès",
        description: `Les détails pour ${selectedMedicine.name} ont été mis à jour.`,
        className: "bg-green-100 text-green-800",
      });
      setUpdateDialogOpen(false);
    }
  };

  const handleDelete = (medicineId: string) => {
    deleteMedicine(medicineId);
    toast({
        title: "Produit Supprimé",
        description: "Le produit a été retiré de l'inventaire.",
        variant: "destructive"
    });
  }

  const openUpdateDialog = (medicine: Medicine) => {
    setSelectedMedicine(medicine);
    form.reset({ 
        stock: medicine.stock,
        purchasePrice: medicine.purchasePrice,
        expiryDate: medicine.expiryDate,
        pricing: medicine.pricing?.length > 0 ? medicine.pricing : [{ unitName: "Unité", price: 0, itemsPerUnit: 1 }],
    });
    setUpdateDialogOpen(true);
  };
  
  const sortedMedicines = React.useMemo(() => {
    return [...medicines].sort((a, b) => a.name.localeCompare(b.name));
  }, [medicines]);
  
  const medicineHasSales = React.useCallback((medicineId: string) => {
    return sales.some(sale => sale.items.some(item => item.medicineId === medicineId));
  }, [sales]);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-headline">Gérer le stock et les prix</h1>
          <p className="text-muted-foreground">
            Mettez à jour les quantités, dates d'expiration et les différents formats de vente de vos produits.
          </p>
        </div>
        <AddMedicineDialog />
      </header>
      <div className="border rounded-lg w-full">
        <Table>
            <TableCaption>Liste de vos médicaments en stock.</TableCaption>
            <TableHeader>
                <TableRow>
                    <TableHead>Nom</TableHead>
                    <TableHead>Conditionnement</TableHead>
                    <TableHead>Stock de base</TableHead>
                    <TableHead>PAU ({CURRENCY_SYMBOL})</TableHead>
                    <TableHead>PAT ({CURRENCY_SYMBOL})</TableHead>
                    <TableHead>PVU ({CURRENCY_SYMBOL})</TableHead>
                    <TableHead>PV Total ({CURRENCY_SYMBOL})</TableHead>
                    <TableHead>Bénéfice ({CURRENCY_SYMBOL})</TableHead>
                    <TableHead>Date d'expiration</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {sortedMedicines.map((med) => {
                    const purchasePrice = med.purchasePrice || 0;
                    const pat = med.stock * purchasePrice;
                    const basePricing = med.pricing?.find(p => p.itemsPerUnit === 1);
                    const pvu = basePricing?.price || 0;
                    const pvt = med.stock * pvu;
                    const benefit = basePricing ? pvt - pat : 0;
                    const hasSales = medicineHasSales(med.id);

                    return (
                        <TableRow key={med.id}>
                            <TableCell className="font-medium">{med.name}</TableCell>
                            <TableCell>{med.unit}</TableCell>
                            <TableCell>{med.stock}</TableCell>
                            <TableCell>{purchasePrice.toFixed(0)}</TableCell>
                            <TableCell>{pat.toFixed(0)}</TableCell>
                             <TableCell>
                                {(!basePricing) ? (
                                    <TooltipProvider>
                                        <Tooltip>
                                            <TooltipTrigger>
                                                <Badge variant="destructive" className="flex items-center gap-1.5 cursor-help">
                                                    <AlertTriangle className="h-3 w-3" />
                                                    Manquant
                                                </Badge>
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                <p>Le format de vente "Unité" est manquant.</p>
                                            </TooltipContent>
                                        </Tooltip>
                                    </TooltipProvider>
                                ) : (
                                    pvu.toFixed(0)
                                )}
                            </TableCell>
                            <TableCell>{pvt.toFixed(0)}</TableCell>
                            <TableCell className={benefit > 0 ? 'text-green-600' : 'text-red-600'}>
                                {benefit.toFixed(0)}
                            </TableCell>
                            <TableCell>{med.expiryDate}</TableCell>
                            <TableCell className="text-right space-x-2">
                                <Button variant="ghost" size="icon" onClick={() => openUpdateDialog(med)}>
                                    <Edit className="h-4 w-4" />
                                </Button>
                                <DeleteMedicineDialog medicine={med} onConfirm={() => handleDelete(med.id)} disabled={hasSales} />
                            </TableCell>
                        </TableRow>
                    );
                })}
            </TableBody>
        </Table>
      </div>

      {selectedMedicine && (
        <Dialog open={isUpdateDialogOpen} onOpenChange={setUpdateDialogOpen}>
          <DialogContent className="sm:max-w-3xl">
            <DialogHeader>
              <DialogTitle>Mettre à jour: {selectedMedicine.name}</DialogTitle>
              <DialogDescription>
                Ajustez le stock, la date d'expiration et les prix de vente pour ce produit.
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleUpdateSubmit)} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="stock" render={({ field }) => (
                        <FormItem><FormLabel>Quantité en stock (unités de base)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                    )}
                    />
                    <FormField control={form.control} name="purchasePrice" render={({ field }) => (
                        <FormItem><FormLabel>Prix d'Achat Unitaire ({CURRENCY_SYMBOL})</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                    )}/>
                    <FormField control={form.control} name="expiryDate" render={({ field }) => (
                        <FormItem><FormLabel>Date d'expiration</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                    )}
                    />
                </div>

                <div>
                    <h3 className="text-lg font-medium mb-2">Formats de vente</h3>
                    <div className="space-y-4">
                        {fields.map((field, index) => (
                            <div key={field.id} className="grid grid-cols-4 gap-2 items-center p-2 border rounded-md">
                                <FormField control={form.control} name={`pricing.${index}.unitName`} render={({ field }) => (
                                    <FormItem><FormLabel>Nom Format</FormLabel><FormControl><Input placeholder="ex: Plaquette" {...field} /></FormControl><FormMessage /></FormItem>
                                )}/>
                                 <FormField control={form.control} name={`pricing.${index}.itemsPerUnit`} render={({ field }) => (
                                    <FormItem><FormLabel>Articles/Format</FormLabel><FormControl><Input type="number" placeholder="ex: 10" {...field} /></FormControl><FormMessage /></FormMessage>
                                )}/>
                                <FormField control={form.control} name={`pricing.${index}.price`} render={({ field }) => (
                                    <FormItem><FormLabel>Prix de Vente ({CURRENCY_SYMBOL})</FormLabel><FormControl><Input type="number" step="1" {...field} /></FormControl><FormMessage /></FormMessage>
                                )}/>
                                <Button type="button" variant="destructive" size="icon" onClick={() => remove(index)}>
                                    <Trash2 className="h-4 w-4"/>
                                </Button>
                            </div>
                        ))}
                    </div>
                    <div className="flex justify-between items-center mt-4">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => append({ unitName: '', price: 0, itemsPerUnit: 1 })}
                            >
                            <Plus className="mr-2 h-4 w-4" />
                            Ajouter un format de vente
                        </Button>
                         <div className="flex gap-2">
                            <Button type="button" variant="ghost" onClick={() => setUpdateDialogOpen(false)}>Annuler</Button>
                            <Button type="submit" className="bg-accent hover:bg-accent/90">Mettre à jour le produit</Button>
                        </div>
                    </div>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}