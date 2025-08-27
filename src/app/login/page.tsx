"use client";

import { useState } from "react";
import useStore from "@/hooks/use-store";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/logo";
import Link from "next/link";
import { Loader2, ArrowLeft } from "lucide-react";
import { PHARMACY_NAME } from "@/config";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const { signIn } = useStore();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    try {
      const user = await signIn(email, password);
      
      setEmail("");
      setPassword("");
      
      if (user.role === 'admin') {
          router.replace("/admin/dashboard");
      } else if (user.role === 'seller') {
          router.replace("/seller/dashboard");
      } else {
          router.replace("/");
      }

    } catch (e: any) {
      setErr(e.message || "Erreur de connexion.");
      setPassword("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex items-center justify-center min-h-screen bg-gradient-to-br from-primary to-blue-800 p-6">
      <Card className="w-full max-w-sm relative shadow-2xl animation-fade-in-up bg-card text-card-foreground">
        <CardHeader className="text-center">
           <Link href="/" className="flex items-center justify-center gap-2 mb-4">
              <Logo className="h-10 w-10 text-primary" />
              <h1 className="text-2xl font-bold font-headline text-primary">{PHARMACY_NAME}</h1>
          </Link>
          <CardTitle className="text-2xl font-bold font-headline">Connexion</CardTitle>
          <CardDescription>Entrez vos identifiants pour accéder à votre session</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="votre.email@pajopharma.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
            </div>
            <div className="space-y-2">
                <Label htmlFor="password">Mot de passe</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
            </div>
            {err && <p className="text-red-500 text-sm text-center">{err}</p>}
            <div className="flex flex-col gap-2 pt-2">
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full"
                  variant="default"
                >
                  {loading ? <Loader2 className="animate-spin" /> : "Se connecter"}
                </Button>
                 <Button variant="destructive" className="w-full" asChild>
                  <Link href="/">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Retour à l'accueil
                  </Link>
                </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}