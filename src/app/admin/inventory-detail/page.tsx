"use client";

import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableCaption,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import useStore from "@/hooks/use-store";
import { Badge } from "@/components/ui/badge";

export default function InventoryDetailPage() {
  const { medicines, sales } = useStore();

  const getStockBadgeVariant = (stock: number) => {
    if (stock === 0) return "destructive";
    if (stock <= 10) return "secondary";
    return "default";
  };

  const inventoryDetails = React.useMemo(() => {
    const detailsMap = new Map(medicines.map(med => [{
        ...med,
        sold: 0,
    }]));

    sales.forEach(sale => {
      sale.items.forEach(item => {
        const detail = detailsMap.get(item.medicineId);
        if (detail) {
           detail.sold += item.quantity * (item.itemsPerUnit || 1);
        }
      });
    });

    const details = Array.from(detailsMap.values()).map(detail => ({
        ...detail,
        initialStock: detail.stock + detail.sold,
    }));

    return details.sort((a, b) => a.name.localeCompare(b.name));
  }, [sales, medicines]);

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-bold font-headline">Inventaire Détaillé</h1>
        <p className="text-muted-foreground">
          Consultez la liste complète de tous les produits, les quantités vendues et le stock restant.
        </p>
      </header>
      <Card>
        <CardHeader>
          <CardTitle>Liste des Produits</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableCaption>
              Liste complète de tous les médicaments enregistrés dans votre système.
            </TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Nom du produit</TableHead>
                <TableHead>Stock Initial</TableHead>
                <TableHead>Quantité Vendue</TableHead>
                <TableHead>Stock Restant</TableHead>
                <TableHead>Date d'expiration</TableHead>
                <TableHead className="text-right">Statut</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {inventoryDetails.map((med) => (
                <TableRow key={med.id}>
                  <TableCell className="font-medium">{med.name}</TableCell>
                  <TableCell>{med.initialStock}</TableCell>
                  <TableCell>{med.sold}</TableCell>
                  <TableCell>{med.stock}</TableCell>
                  <TableCell>{med.expiryDate || "N/A"}</TableCell>
                  <TableCell className="text-right">
                    <Badge variant={getStockBadgeVariant(med.stock)}>
                      {med.stock === 0 ? "En Rupture" : med.stock <= 10 ? "Stock Faible" : "En Stock"}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}