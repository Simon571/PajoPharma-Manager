use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useForm } from "react-hook-form";
import useStore from "@/hooks/use-store";
import { getStrategicAnalysis } from "./actions";
import { Loader2, Sparkles, BrainCircuit, TrendingUp, TrendingDown, Lightbulb } from "lucide-react";
import { CURRENCY_SYMBOL } from "@/config";

type Inputs = {
  salesData: string;
  inventoryData: string;
};

type Analysis = {
    topPerformingProducts: string;
    underperformingProducts: string;
    strategicRecommendations: string;
};

export default function StrategicAnalysisPage() {
  const { medicines, sales } = useStore();
  const { handleSubmit, setValue } = useForm<Inputs>();
  const [isLoading, setIsLoading] = useState(false);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [error, setError] = useState<string | null>(null);

  const prefillAndAnalyze = async () => {
    setIsLoading(true);
    setAnalysis(null);
    setError(null);

    const salesSummary = sales.map(s => 
      `Vente du ${new Date(s.date).toLocaleDateString()}: ${s.items.map(i => `${i.quantity}x ${i.unitName} de ${i.name}`).join(', ')} - Total: ${s.total.toFixed(0)} ${CURRENCY_SYMBOL}`
    ).join('\n');

    const inventorySummary = medicines.map(m => 
        `Produit: ${m.name}, Stock: ${m.stock} ${m.unit}, Date d'expiration: ${m.expiryDate || 'N/A'}`
    ).join('\n');

    setValue("salesData", salesSummary || "Aucune donnée de vente disponible.");
    setValue("inventoryData", inventorySummary || "Aucune donnée de stock disponible.");
    
    try {
      const result = await getStrategicAnalysis({
          salesData: salesSummary || "Aucune donnée de vente disponible.",
          inventoryData: inventorySummary || "Aucune donnée de stock disponible."
      });
      setAnalysis(result);
    } catch (err) {
      setError("Échec de l'obtention de l'analyse. Veuillez réessayer.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-3xl font-bold font-headline flex items-center gap-2">
          <BrainCircuit /> Analyse Stratégique par IA
        </h1>
        <p className="text-muted-foreground">
          Obtenez des informations et des recommandations pour optimiser la performance de votre pharmacie.
        </p>
      </header>

       <Card>
        <CardHeader>
          <CardTitle>Lancer une nouvelle analyse</CardTitle>
          <CardDescription>
            Cliquez sur le bouton ci-dessous pour utiliser les données de ventes et d'inventaire les plus récentes afin de générer un rapport stratégique.
          </CardDescription>
        </CardHeader>
        <CardContent>
           <form onSubmit={handleSubmit(prefillAndAnalyze)}>
            <Button type="submit" disabled={isLoading} size="lg">
              {isLoading ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Analyse en cours...</>
              ) : (
                <><Sparkles className="mr-2 h-4 w-4" /> Générer une analyse stratégique</>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
        
      {isLoading && (
         <div className="flex justify-center items-center p-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="ml-4 text-muted-foreground">L'IA prépare votre rapport...</p>
        </div>
      )}

      {error && <p className="text-destructive">{error}</p>}

      {analysis && (
        <div className="grid md:grid-cols-1 lg:grid-cols-3 gap-6 animation-fade-in">
           <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><TrendingUp className="text-green-500" /> Meilleurs produits</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{analysis.topPerformingProducts}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><TrendingDown className="text-red-500" /> Produits à surveiller</CardTitle>
            </CardHeader>
            <CardContent>
                 <p className="text-sm text-muted-foreground whitespace-pre-wrap">{analysis.underperformingProducts}</p>
            </CardContent>
          </Card>
           <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Lightbulb className="text-yellow-500" /> Recommandations</CardTitle>
            </CardHeader>
            <CardContent>
                 <p className="text-sm text-muted-foreground whitespace-pre-wrap">{analysis.strategicRecommendations}</p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}