"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useForm, SubmitHandler } from "react-hook-form";
import useStore from "@/hooks/use-store";
import { runSuggestOrderAmounts } from "./actions";
import { Loader2, Sparkles, Bot } from "lucide-react";
import { CURRENCY_SYMBOL } from "@/config";

type Inputs = {
  salesData: string;
  currentStockLevels: string;
  orderingConstraints: string;
};

type Suggestion = {
  suggestedOrders: string;
  rationale: string;
};

export default function AiOrderingPage() {
  const { medicines, sales } = useStore();
  const { register, handleSubmit, setValue } = useForm<Inputs>();
  const [isLoading, setIsLoading] = useState(false);
  const [suggestion, setSuggestion] = useState<Suggestion | null>(null);
  const [error, setError] = useState<string | null>(null);

  const prefillData = () => {
    const salesSummary = sales.slice(0, 20).map(s => 
      `Vente du ${new Date(s.date).toLocaleDateString()}: ${s.items.map(i => `${i.quantity}x ${i.name}`).join(', ')} - Total: ${s.total.toFixed(0)} ${CURRENCY_SYMBOL}`
    ).join('\n');

    const stockSummary = medicines.map(m => `${m.name}: ${m.stock} unités`).join('\n');

    setValue("salesData", salesSummary || "Aucune donnée de vente récente disponible.");
    setValue("currentStockLevels", stockSummary || "Aucune donnée de stock disponible.");
    setValue("orderingConstraints", `Limite budgétaire : 10000000 ${CURRENCY_SYMBOL}. Capacité de stockage : 2000 unités au total. Délai de livraison du fournisseur : 3-5 jours. Éviter le surstockage d'articles expirant dans les 6 mois.`);
  };

  const onSubmit: SubmitHandler<Inputs> = async (data) => {
    setIsLoading(true);
    setSuggestion(null);
    setError(null);
    try {
      const result = await runSuggestOrderAmounts(data);
      setSuggestion(result);
    } catch (err) {
      setError("Échec de l'obtention des suggestions. Veuillez réessayer.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-bold font-headline flex items-center gap-2">
          <Bot /> Commande assistée par IA
        </h1>
        <p className="text-muted-foreground">
          Obtenez des suggestions intelligentes pour votre prochaine commande de fournitures basées sur les tendances de vente.
        </p>
      </header>
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Fournir les données</CardTitle>
            <Button variant="outline" size="sm" onClick={prefillData} className="ml-auto -mt-8">
              Pré-remplir avec les données actuelles
            </Button>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="text-sm font-medium">Données de vente</label>
                <Textarea {...register("salesData")} rows={5} placeholder="ex: Ventes des 30 derniers jours : 50x Paracétamol, 20x Amoxicilline..." />
              </div>
              <div>
                <label className="text-sm font-medium">Niveaux de stock actuels</label>
                <Textarea {...register("currentStockLevels")} rows={5} placeholder="ex: Paracétamol : 150 unités, Amoxicilline : 80 unités..." />
              </div>
              <div>
                <label className="text-sm font-medium">Contraintes de commande</label>
                <Textarea {...register("orderingConstraints")} rows={3} placeholder={`ex: Limite budgétaire : 10000000 ${CURRENCY_SYMBOL}, capacité de stockage...`} />
              </div>
              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Génération en cours...</>
                ) : (
                  <><Sparkles className="mr-2 h-4 w-4" /> Obtenir des suggestions</>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
        
        <div className="flex flex-col gap-6">
          <Card className="flex-1">
            <CardHeader>
              <CardTitle>Commandes suggérées</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading && <p className="text-muted-foreground">Analyse des données...</p>}
              {error && <p className="text-destructive">{error}</p>}
              {suggestion ? (
                <pre className="whitespace-pre-wrap font-sans text-sm">{suggestion.suggestedOrders}</pre>
              ) : !isLoading && <p className="text-muted-foreground">Les suggestions apparaîtront ici.</p>}
            </CardContent>
          </Card>
          <Card className="flex-1">
            <CardHeader>
              <CardTitle>Justification</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading && <p className="text-muted-foreground">Génération de la justification...</p>}
              {error && <p className="text-destructive">Impossible de générer la justification.</p>}
              {suggestion ? (
                <p className="text-sm text-muted-foreground">{suggestion.rationale}</p>
              ) : !isLoading && <p className="text-muted-foreground">L'explication apparaîtra ici.</p>}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}