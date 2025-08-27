"use client";

import React, { useCallback } from "react";
import useStore from "@/hooks/use-store";
import type { Medicine } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { allMedicinesList } from "./page-data";
import { Loader2 } from "lucide-react";

export default function ConfigureInventoryPage() {
  const { selectedConfig, setSelectedConfig, isHydrated } = useStore();
  const { toast } = useToast();

  const handleToggle = useCallback((medicineName: string) => {
    const newSelection = new Set(selectedConfig);
    if (newSelection.has(medicineName)) {
      newSelection.delete(medicineName);
    } else {
      newSelection.add(medicineName);
    }
    setSelectedConfig(newSelection);
    toast({
        title: "Configuration mise à jour",
        description: `${newSelection.size} produits sont maintenant gérés.`,
        className: "bg-green-100 text-green-800",
    });
  }, [selectedConfig, setSelectedConfig, toast]);

  const handleToggleCategory = useCallback((categoryMedicines: Omit<Medicine, "id" | "stock" | "expiryDate">[], shouldSelect: boolean) => {
    const categoryMedicineNames = categoryMedicines.map(m => m.name);
    const newSelection = new Set(selectedConfig);
    if (shouldSelect) {
        categoryMedicineNames.forEach(name => newSelection.add(name));
    } else {
        categoryMedicineNames.forEach(name => newSelection.delete(name));
    }
    setSelectedConfig(newSelection);
     toast({
        title: "Configuration mise à jour",
        description: `${newSelection.size} produits sont maintenant gérés.`,
        className: "bg-green-100 text-green-800",
    });
  }, [selectedConfig, setSelectedConfig, toast]);


  const medicineCategories = allMedicinesList.reduce((acc, med) => {
      const categoryTitleMatch = medicineCategoriesConfig.find(cat => cat.medicines.some(m => m.name === med.name));
      const title = categoryTitleMatch ? categoryTitleMatch.title : "Divers";

      if (!acc[title]) {
          acc[title] = [];
      }
      acc[title].push(med);
      return acc;
  }, {} as Record<string, typeof allMedicinesList>);

  if (!isHydrated) {
    return (
      <div className="flex flex-col gap-6 h-full items-center justify-center">
         <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <h1 className="text-xl font-bold font-headline">Chargement de la configuration...</h1>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 h-full">
      <header>
        <h1 className="text-3xl font-bold font-headline">Configuration du stock ({selectedConfig.size})</h1>
        <p className="text-muted-foreground">
          Cochez les produits à gérer. La sauvegarde est automatique.
        </p>
      </header>
      
      <div className="space-y-6 flex-1 overflow-auto pb-8">
        {Object.entries(medicineCategories).map(([title, categoryMedicines]) => {
            const categoryMedicineNames = categoryMedicines.map(m => m.name);
            const allSelected = categoryMedicineNames.every(name => selectedConfig.has(name));
            const someSelected = !allSelected && categoryMedicineNames.some(name => selectedConfig.has(name));

            return (
              <Card key={title}>
                  <CardHeader className="flex flex-row items-center justify-between">
                      <CardTitle>{title}</CardTitle>
                      <div className="flex items-center space-x-2">
                          <Checkbox
                              id={`select-all-${title}`}
                              checked={allSelected ? true : someSelected ? "indeterminate" : false}
                              onCheckedChange={(checked) => {
                                  handleToggleCategory(categoryMedicines, !!checked);
                              }}
                          />
                          <label
                              htmlFor={`select-all-${title}`}
                              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                          >
                              Tout sélectionner
                          </label>
                      </div>
                  </CardHeader>
                  <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {categoryMedicines.map((med) => (
                          <div
                              key={med.name}
                              className="flex items-start space-x-2 p-2 rounded-md transition-colors hover:bg-muted"
                          >
                              <Checkbox
                              id={med.name}
                              checked={selectedConfig.has(med.name)}
                              onCheckedChange={() => handleToggle(med.name)}
                              className="mt-1"
                              />
                              <div className="grid gap-1.5 leading-none">
                              <label
                                  htmlFor={med.name}
                                  className="text-sm font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                              >
                                  {med.name}
                              </label>
                              <p className="text-sm text-muted-foreground">{med.unit}</p>
                              </div>
                          </div>
                          ))}
                      </div>
                  </CardContent>
              </Card>
            )
        })}
      </div>
      
      <p className="text-xs text-center text-muted-foreground mt-4">
          Rendez-vous sur la page <span className="font-bold">"Gérer le stock & Prix"</span> pour ajuster les quantités et les dates d'expiration de chaque produit.
      </p>
    </div>
  );
}

const medicineCategoriesConfig: { title: string; medicines: Omit<Medicine, "id" | "stock" | "expiryDate">[] }[] = [
    {
        title: "Comprimés ",
        medicines: allMedicinesList.filter(m => m.unit === "Comprimé" || m.unit === "Traitement"),
    },
    {
        title: "Gélules & Capsules Molles",
        medicines: allMedicinesList.filter(m => m.unit === "Gélule" || m.unit === "Capsule"),
    },
    {
        title: "Sachets & Poudres",
        medicines: allMedicinesList.filter(m => m.unit === "Sachet"),
    },
    {
        title: "Liquides / Sirops ",
        medicines: allMedicinesList.filter(m => m.unit === "Flacon" && (m.name.includes("Sirop") || m.name.includes("Solution") || m.name.includes("Suspension"))),
    },
    {
        title: "Crèmes / Pommades / Gels",
        medicines: allMedicinesList.filter(m => m.unit === "Tube"),
    },
    {
        title: "Injectables ",
        medicines: allMedicinesList.filter(m => (m.unit === "Flacon" && m.name.includes("injectable")) || m.unit === "Ampoule"),
    },
     {
        title: "Ophtalmologie & ORL ",
        medicines: allMedicinesList.filter(m => m.name.includes("Collyre") || m.name.includes("Gouttes") || m.name.includes("unidoses")),
    },
    {
        title: "Produits divers de pharmacie",
        medicines: allMedicinesList.filter(m => ["Paquet", "Boîte", "Rouleau", "Unité", "Bandelette"].includes(m.unit)),
    },
];