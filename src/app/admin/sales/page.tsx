"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from " @/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from " @/components/ui/table";
import { Button } from " @/components/ui/button";
import { Input } from " @/components/ui/input";
import { ScrollArea } from " @/components/ui/scroll-area";
import useStore from " @/hooks/use-store";
import type { CartItem, Sale, Medicine, PricingTier } from " @/lib/types";
import { Plus, Minus, Trash2, Search, Printer, ShoppingCart, FileText, Package, AlertTriangle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
  DialogClose
} from " @/components/ui/dialog";
import { useToast } from " @/hooks/use-toast";
import { Logo } from " @/components/logo";
import { format, isBefore, startOfDay, differenceInDays } from "date-fns";
import { fr } from 'date-fns/locale';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from " @/components/ui/select";
import { Badge } from " @/components/ui/badge";
import { PHARMACY_NAME, CURRENCY_SYMBOL } from " @/config";
import { Tooltip, TooltipProvider, TooltipContent, TooltipTrigger } from " @/components/ui/tooltip";


function InvoiceDialog({ isOpen, onClose, sale }: { isOpen: boolean; onClose: () => void; sale: Sale | null }) {
  const handlePrint = () => window.print();

  if (!sale) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg printable-area">
        <div>
          <DialogHeader className="mb-4">
            <DialogTitle className="flex items-center gap-2">
              <Logo className="h-8 w-8 text-primary" />
              <span className="text-2xl font-headline">Facture {PHARMACY_NAME}</span>
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex justify-between text-sm">
              <div>
                <p className="font-bold">ID Facture:</p>
                <p>{sale.id.slice(-8)}</p>
              </div>
              <div>
                <p className="font-bold">Date:</p>
                <p>{format(new Date(sale.date), "PPP p", { locale: fr })}</p>
              </div>
              <div>
                <p className="font-bold">Vendeur:</p>
                <p>{sale.sellerName}</p>
              </div>
            </div>
            <div className="border-t pt-4">
              {sale.items.map((item, index) => (
                <div key={index} className="flex justify-between items-center py-1">
                  <span>{item.name} ({item.unitName}) x {item.quantity}</span>
                  <span>{(item.pricePerUnit * item.quantity).toFixed(0)} {CURRENCY_SYMBOL}</span>
                </div>
              ))}
            </div>
            <div className="border-t pt-2 mt-2 flex justify-end">
              <p className="text-lg font-bold">Total: {sale.total.toFixed(0)} {CURRENCY_SYMBOL}</p>
            </div>
          </div>
        </div>
        <DialogFooter className="mt-6 non-printable">
          <Button variant="outline" onClick={onClose}>Fermer</Button>
          <Button onClick={handlePrint} className="bg-accent hover:bg-accent/90">
            <Printer className="mr-2 h-4 w-4" /> Imprimer la facture
          </Button>
        </DialogFooter>
        <style jsx global>{`
          @media print {
            .non-printable {
              display: none;
            }
            .printable-area {
              padding: 0 !important;
            }
          }
        `}</style>
      </DialogContent>
    </Dialog>
  );
}

function AddToCartDialog({ medicine, onAddToCart, children }: { medicine: Medicine, onAddToCart: (pricing: PricingTier, quantity: number) => void, children: React.ReactNode }) {
    const [isOpen, setIsOpen] = useState(false);
    const [selectedPricingId, setSelectedPricingId] = useState<string | undefined>(medicine.pricing?.[0]?.id);
    const [quantity, setQuantity] = useState(1);
    
    useEffect(() => {
        if (isOpen) {
            const defaultPricing = medicine.pricing?.[0];
            setSelectedPricingId(defaultPricing?.id);
            setQuantity(1);
        }
    }, [isOpen, medicine.pricing]);

    const selectedPricing = medicine.pricing.find(p => p.id === selectedPricingId);
    const stockForUnit = selectedPricing ? Math.floor(medicine.stock / selectedPricing.itemsPerUnit) : 0;

    const handleConfirm = () => {
        if (selectedPricing) {
            onAddToCart(selectedPricing, quantity);
            setIsOpen(false);
        }
    }

    const handleQuantityChange = (newQuantity: number) => {
        if (newQuantity > 0 && newQuantity <= stockForUnit) {
            setQuantity(newQuantity);
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                {children}
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Ajouter {medicine.name}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                    <div>
                        <label className="text-sm font-medium">Format de vente</label>
                        <Select onValueChange={(value) => { setSelectedPricingId(value); setQuantity(1); }} value={selectedPricingId}>
                            <SelectTrigger>
                                <SelectValue placeholder="Choisir un format de vente" />
                            </SelectTrigger>
                            <SelectContent>
                                {medicine.pricing.map(p => {
                                    const availableStock = Math.floor(medicine.stock / p.itemsPerUnit);
                                    const isAvailable = availableStock > 0;
                                    return (
                                        <SelectItem key={`${medicine.id}-${p.id}`} value={p.id!} disabled={!isAvailable}>
                                            {p.unitName} - {p.price.toFixed(0)} {CURRENCY_SYMBOL} ({isAvailable ? `${availableStock} disp.` : 'Stock insuffisant'})
                                        </SelectItem>
                                    );
                                })}
                            </SelectContent>
                        </Select>
                    </div>

                    <div>
                        <label className="text-sm font-medium">Quantité</label>
                        <div className="flex items-center gap-2 mt-1">
                            <Button size="icon" variant="outline" className="h-8 w-8" onClick={() => handleQuantityChange(quantity - 1)} disabled={quantity <= 1}>
                                <Minus className="h-4 w-4" />
                            </Button>
                            <Input
                                type="number"
                                className="w-16 text-center"
                                value={quantity}
                                onChange={(e) => handleQuantityChange(parseInt(e.target.value, 10) || 1)}
                                min="1"
                                max={stockForUnit}
                                disabled={stockForUnit === 0}
                            />
                            <Button size="icon" variant="outline" className="h-8 w-8" onClick={() => handleQuantityChange(quantity + 1)} disabled={quantity >= stockForUnit}>
                                <Plus className="h-4 w-4" />
                            </Button>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">Stock disponible pour ce format : {stockForUnit}</p>
                    </div>
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button type="button" variant="secondary">Annuler</Button>
                    </DialogClose>
                    <Button onClick={handleConfirm} disabled={!selectedPricingId || stockForUnit === 0}>Confirmer</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

const ExpiryBadge = ({ expiryDate }: { expiryDate: string | undefined }) => {
    if (!expiryDate) return <Badge variant="secondary">N/A</Badge>;

    const today = startOfDay(new Date());
    const date = new Date(expiryDate);
    
    if (isBefore(date, today)) {
        return <Badge variant="destructive">Périmé</Badge>;
    }
    
    const daysLeft = differenceInDays(date, today);
    
    if (daysLeft <= 60) {
        return (
            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger>
                        <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                            <AlertTriangle className="h-3 w-3 mr-1.5" />
                            Expire Bientôt
                        </Badge>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>Expire dans {daysLeft} jour(s)</p>
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>
        );
    }
    
    return <span>{format(date, "MMM yyyy", { locale: fr })}</span>;
}


export default function AdminSalesPage() {
  const { medicines, addSale } = useStore();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [lastSale, setLastSale] = useState<Sale | null>(null);
  const [isInvoiceOpen, setInvoiceOpen] = useState(false);
  const { toast } = useToast();

  const filteredMedicines = useMemo(() => {
    const today = startOfDay(new Date());
    return medicines
      .filter((med) =>
          med.name.toLowerCase().includes(searchTerm.toLowerCase()) && 
          med.stock > 0 && 
          med.pricing?.length > 0 &&
          (!med.expiryDate || !isBefore(new Date(med.expiryDate), today))
      )
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [medicines, searchTerm]);

  const addToCart = (medicine: Medicine, pricing: PricingTier, quantity: number) => {
    const stockForUnit = Math.floor(medicine.stock / pricing.itemsPerUnit);
    if (stockForUnit <= 0 || quantity > stockForUnit) return;

    const existingItem = cart.find((item) => item.pricingId === pricing.id && item.medicineId === medicine.id);

    if (existingItem) {
        const newQuantity = existingItem.quantity + quantity;
        if (newQuantity <= stockForUnit) {
            setCart(cart.map((item) =>
                (item.pricingId === pricing.id && item.medicineId === medicine.id)
                ? { ...item, quantity: newQuantity }
                : item
            ));
        }
    } else {
      setCart([...cart, { 
          medicineId: medicine.id, 
          name: medicine.name, 
          unit: medicine.unit, 
          quantity: quantity, 
          stock: medicine.stock,
          purchasePrice: medicine.purchasePrice,
          pricingId: pricing.id!,
          price: pricing.price,
          unitName: pricing.unitName,
          itemsPerUnit: pricing.itemsPerUnit
        }]);
    }
  };

  const updateQuantity = (pricingId: string, newQuantity: number) => {
    const cartItem = cart.find((item) => item.pricingId === pricingId);
    if(!cartItem) return;

    const medicine = medicines.find(m => m.id === cartItem.medicineId);
    if (!medicine) return;

    if (newQuantity <= 0) {
      setCart(cart.filter((item) => item.pricingId !== pricingId));
    } else {
      const stockForUnit = Math.floor(medicine.stock / cartItem.itemsPerUnit);
      if (newQuantity <= stockForUnit) {
        setCart(cart.map((item) =>
            item.pricingId === pricingId ? { ...item, quantity: newQuantity } : item
        ));
      }
    }
  };

  const total = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const handleConfirmSale = () => {
    if (cart.length === 0) return;
    const saleData = {
      items: cart.map((item) => ({
        medicineId: item.medicineId,
        name: item.name,
        quantity: item.quantity,
        pricePerUnit: item.price,
        unitName: item.unitName,
        itemsPerUnit: item.itemsPerUnit,
      })),
      total: total,
    };
    
    const newSale = addSale(saleData);
    setLastSale(newSale);
    setInvoiceOpen(true);
    setCart([]);
    toast({
      title: "Vente confirmée !",
      description: `Total : ${total.toFixed(0)} ${CURRENCY_SYMBOL}`,
      className: "bg-green-100 text-green-800",
    });
  };

  return (
    <div className="grid md:grid-cols-3 gap-6 h-[calc(100vh-8rem)]">
      <div className="md:col-span-2 flex flex-col gap-4">
        <header>
          <h1 className="text-3xl font-bold font-headline">Terminal de vente (Admin)</h1>
          <p className="text-muted-foreground">Traitez les ventes des clients efficacement.</p>
        </header>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher des médicaments..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Card className="flex-1">
          <CardHeader>
            <CardTitle>Médicaments disponibles</CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[calc(100vh-22rem)]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Produit</TableHead>
                    <TableHead>Prix de base</TableHead>
                    <TableHead>Stock</TableHead>
                    <TableHead>Expiration</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMedicines.map((med) => {
                    const basePricing = med.pricing.find(p => p.itemsPerUnit === 1);
                    return (
                      <TableRow key={med.id}>
                        <TableCell className="font-medium">{med.name}</TableCell>
                        <TableCell>
                          {basePricing ? `${basePricing.price.toFixed(0)} ${CURRENCY_SYMBOL}` : 
                            <Badge variant="outline">N/A</Badge>
                          }
                        </TableCell>
                        <TableCell>{med.stock}</TableCell>
                        <TableCell>
                            <ExpiryBadge expiryDate={med.expiryDate} />
                        </TableCell>
                        <TableCell className="text-right">
                          <AddToCartDialog 
                            medicine={med}
                            onAddToCart={(pricing, quantity) => addToCart(med, pricing, quantity)}
                          >
                             <Button size="sm" variant="outline">
                                <Plus className="mr-2 h-4 w-4" /> Ajouter
                             </Button>
                          </AddToCartDialog>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart className="h-6 w-6" />
            Vente actuelle
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 p-0">
          <ScrollArea className="h-full">
            {cart.length > 0 ? (
              <div className="divide-y p-6 pt-0">
                {cart.map((item) => (
                   <div key={item.pricingId} className="py-3">
                    <div className="flex justify-between">
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-muted-foreground">{item.unitName} - {item.price.toFixed(0)} {CURRENCY_SYMBOL}/unité</p>
                      </div>
                       <p className="font-medium">{(item.price * item.quantity).toFixed(0)} {CURRENCY_SYMBOL}</p>
                    </div>
                    <div className="flex items-center justify-end text-sm mt-1">
                      <div className="flex items-center gap-2">
                        <Button size="icon" variant="outline" className="h-6 w-6" onClick={() => updateQuantity(item.pricingId, item.quantity - 1)}>
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span>{item.quantity}</span>
                        <Button size="icon" variant="outline" className="h-6 w-6" onClick={() => updateQuantity(item.pricingId, item.quantity + 1)}>
                          <Plus className="h-3 w-3" />
                        </Button>
                        <Button size="icon" variant="ghost" className="h-6 w-6 text-red-500" onClick={() => updateQuantity(item.pricingId, 0)}>
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-6">
                <FileText className="h-12 w-12 mb-4" />
                <p>Votre panier est vide.</p>
                <p className="text-xs">Ajoutez des articles de la liste pour commencer.</p>
              </div>
            )}
          </ScrollArea>
        </CardContent>
        <CardFooter className="flex-col gap-4 !p-6 border-t">
          <div className="flex justify-between w-full text-lg font-bold">
            <span>Total</span>
            <span>{total.toFixed(0)} {CURRENCY_SYMBOL}</span>
          </div>
          <Button size="lg" className="w-full bg-accent hover:bg-accent/90" onClick={handleConfirmSale} disabled={cart.length === 0}>
            Confirmer la vente
          </Button>
        </CardFooter>
      </Card>
      
      <InvoiceDialog
        isOpen={isInvoiceOpen}
        onClose={() => setInvoiceOpen(false)}
        sale={lastSale}
      />
    </div>
  );
}