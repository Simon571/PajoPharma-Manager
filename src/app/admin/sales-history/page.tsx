"use client";

import React, { useState, useMemo } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription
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
import useStore from " @/hooks/use-store";
import type { Sale } from " @/lib/types";
import { Printer, Search, List, Eye } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from " @/components/ui/dialog";
import { Logo } from " @/components/logo";
import { format } from "date-fns";
import { fr } from 'date-fns/locale';
import { Badge } from " @/components/ui/badge";
import { PHARMACY_NAME, CURRENCY_SYMBOL } from " @/config";


function InvoiceDialog({ isOpen, onClose, sale }: { isOpen: boolean; onClose: () => void; sale: Sale | null }) {
  const handlePrint = () => {
    // This is a browser-only API
    window.print();
  };

  if (!sale) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <div className="printable-area p-4">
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
                <p>...{sale.id.slice(-8)}</p>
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
            <Table className="mt-4">
                <TableHeader>
                    <TableRow>
                        <TableHead>Produit</TableHead>
                        <TableHead className="text-center">Qté</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {sale.items.map((item, index) => (
                        <TableRow key={index}>
                            <TableCell>{item.name} ({item.unitName})</TableCell>
                            <TableCell className="text-center">{item.quantity}</TableCell>
                            <TableCell className="text-right">{(item.pricePerUnit * item.quantity).toFixed(0)} {CURRENCY_SYMBOL}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
            <div className="border-t pt-4 mt-4 flex justify-end">
              <p className="text-lg font-bold">Total: {sale.total.toFixed(0)} {CURRENCY_SYMBOL}</p>
            </div>
          </div>
        </div>
        <DialogFooter className="mt-6 non-printable">
          <Button variant="ghost" onClick={onClose}>Fermer</Button>
          <Button onClick={handlePrint}>
            <Printer className="mr-2 h-4 w-4" /> Imprimer la facture
          </Button>
        </DialogFooter>
        <style jsx global>{`
          @media print {
            body * {
              visibility: hidden;
            }
            .printable-area, .printable-area * {
              visibility: visible;
            }
            .printable-area {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
              padding: 0;
            }
            .non-printable {
              display: none;
            }
          }
        `}</style>
      </DialogContent>
    </Dialog>
  );
}

export default function SalesHistoryPage() {
  const { sales } = useStore();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
  const [isInvoiceOpen, setInvoiceOpen] = useState(false);

  const sortedSales = useMemo(() => {
    return [...sales].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [sales]);

  const filteredSales = useMemo(() =>
    sortedSales.filter((sale) =>
      sale.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sale.sellerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sale.items.some(item => item.name.toLowerCase().includes(searchTerm.toLowerCase()))
    ), [sortedSales, searchTerm]
  );
  
  const openInvoice = (sale: Sale) => {
    setSelectedSale(sale);
    setInvoiceOpen(true);
  }

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-bold font-headline flex items-center gap-2">
            <List /> Historique des Ventes
        </h1>
        <p className="text-muted-foreground">
            Consultez et recherchez toutes les transactions effectuées.
        </p>
      </header>

      <Card>
        <CardHeader>
            <CardTitle>Toutes les transactions</CardTitle>
            <CardDescription>Liste de toutes les ventes, de la plus récente à la plus ancienne.</CardDescription>
            <div className="relative pt-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                    placeholder="Rechercher par ID, vendeur ou produit..."
                    className="pl-10 max-w-sm"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
        </CardHeader>
        <CardContent>
             <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID Facture</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Vendeur</TableHead>
                    <TableHead>Nbr Articles</TableHead>
                    <TableHead>Montant Total</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSales.map((sale) => (
                      <TableRow key={sale.id}>
                        <TableCell className="font-mono text-xs">...{sale.id.slice(-8)}</TableCell>
                        <TableCell>{format(new Date(sale.date), "PPP p", { locale: fr })}</TableCell>
                        <TableCell>
                            <Badge variant={sale.sellerName === 'Administrateur' ? 'default' : 'secondary'}>{sale.sellerName}</Badge>
                        </TableCell>
                        <TableCell>{sale.items.length}</TableCell>
                        <TableCell className="font-medium">{sale.total.toFixed(0)} {CURRENCY_SYMBOL}</TableCell>
                        <TableCell className="text-right">
                            <Button variant="ghost" size="sm" onClick={() => openInvoice(sale)}>
                                <Eye className="mr-2 h-4 w-4" />
                                Voir la facture
                            </Button>
                        </TableCell>
                      </TableRow>
                  ))}
                </TableBody>
              </Table>
              {filteredSales.length === 0 && (
                <div className="text-center p-8 text-muted-foreground">
                    Aucune vente ne correspond à votre recherche.
                </div>
              )}
        </CardContent>
      </Card>
      
      <InvoiceDialog
        isOpen={isInvoiceOpen}
        onClose={() => setInvoiceOpen(false)}
        sale={selectedSale}
      />
    </div>
  );
}