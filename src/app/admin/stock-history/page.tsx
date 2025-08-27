"use client";

import React from "react";
import useStore from "@/hooks/use-store";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { History } from "lucide-react";
import { format } from "date-fns";
import { fr } from 'date-fns/locale';
import type { StockEntry } from "@/lib/types";

// Helper function to group entries
const groupEntriesByYearAndMonth = (entries: StockEntry[]) => {
  if (!entries) return {};

  return entries.reduce((acc, entry) => {
    const date = new Date(entry.date);
    const year = date.getFullYear();
    // Use a consistent, sortable format for month key, but a display-friendly one for the value
    const monthKey = format(date, "yyyy-MM");
    const monthDisplay = format(date, "MMMM yyyy", { locale: fr });


    if (!acc[year]) {
      acc[year] = {};
    }
    if (!acc[year][monthKey]) {
      acc[year][monthKey] = {
          display: monthDisplay,
          entries: []
      };
    }
    acc[year][monthKey].entries.push(entry);
    acc[year][monthKey].entries.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return acc;
  }, {} as Record<string, Record<string, { display: string; entries: StockEntry[] }>>);
};


export default function StockHistoryPage() {
  const { stockEntries } = useStore();

  const groupedEntries = React.useMemo(
    () => groupEntriesByYearAndMonth(stockEntries || []),
    [stockEntries]
  );
  
  const sortedYears = Object.keys(groupedEntries).sort((a, b) => parseInt(b) - parseInt(a));

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-bold font-headline flex items-center gap-2">
          <History /> Historique des Entrées de Stock
        </h1>
        <p className="text-muted-foreground">
          Consultez toutes les entrées de stock, organisées par date.
        </p>
      </header>

      {sortedYears.length > 0 ? (
        sortedYears.map((year, yearIndex) => (
          <div key={year}>
            <h2 className="text-2xl font-bold font-headline mb-4">{year}</h2>
            <Accordion type="multiple" defaultValue={yearIndex === 0 ? Object.keys(groupedEntries[parseInt(year)]) : undefined} className="w-full space-y-4">
               {Object.entries(groupedEntries[parseInt(year)])
                .sort(([monthKeyA], [monthKeyB]) => monthKeyB.localeCompare(monthKeyA))
                .map(([monthKey, monthData]) => (
                <Card key={monthKey}>
                  <AccordionItem value={monthKey} className="border-b-0">
                    <AccordionTrigger className="p-6">
                      <div className="text-left">
                        <h3 className="text-lg font-semibold capitalize">{monthData.display}</h3>
                        <p className="text-sm text-muted-foreground">
                          {monthData.entries.length} entrée(s) de stock ce mois-ci.
                        </p>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="px-6 pb-6">
                      <div className="space-y-4">
                        {monthData.entries.map((entry) => (
                          <Card key={entry.id} className="bg-muted/50">
                            <CardHeader>
                              <CardTitle className="text-base">
                                Entrée du {format(new Date(entry.date), "PPP p", { locale: fr })}
                              </CardTitle>
                              <CardDescription>ID: ...{entry.id.slice(-6)}</CardDescription>
                            </CardHeader>
                            <CardContent>
                              <ul className="divide-y divide-border">
                                {entry.items.map((item, index) => (
                                  <li key={index} className="flex justify-between py-2">
                                    <span>{item.name}</span>
                                    <span className="font-medium">+{item.quantityAdded} unités</span>
                                  </li>
                                ))}
                              </ul>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Card>
              ))}
            </Accordion>
          </div>
        ))
      ) : (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">
            <p>Aucune entrée de stock enregistrée pour le moment.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}