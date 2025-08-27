"use client";

import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, Plus, Edit, Trash2, Loader2, AlertTriangle } from "lucide-react";
import useStore from "@/hooks/use-store";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
  DialogTrigger,
  DialogClose,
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
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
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
import type { User } from "@/lib/types";


const userSchema = z.object({
  email: z.string().email("L'email n'est pas valide."),
  password: z.string().min(6, "Le mot de passe doit contenir au moins 6 caractères."),
  role: z.enum(["admin", "seller"], { required_error: "Le rôle est requis." }),
});

const userEditSchema = z.object({
    role: z.enum(["admin", "seller"], { required_error: "Le rôle est requis." }),
});

type UserFormData = z.infer<typeof userSchema>;
type UserEditFormData = z.infer<typeof userEditSchema>;


function AddUserDialog() {
    const [isOpen, setIsOpen] = useState(false);
    const { signUp } = useStore();
    const { toast } = useToast();
    const form = useForm<UserFormData>({
        resolver: zodResolver(userSchema),
        defaultValues: { email: "", password: "", role: "seller" },
    });

    const onSubmit = async (values: UserFormData) => {
        try {
            await signUp(values.email, values.password, values.role);
            toast({
                title: "Utilisateur créé avec succès",
                description: `Le compte pour ${values.email} a été créé.`,
                className: "bg-green-100 text-green-800",
            });
            form.reset();
            setIsOpen(false);
        } catch (error: any) {
            toast({
                title: "Erreur de création",
                description: error.message || "Impossible de créer l'utilisateur.",
                variant: "destructive",
            });
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                 <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Ajouter un utilisateur
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Créer un nouvel utilisateur</DialogTitle>
                    <DialogDescription>
                        Remplissez les informations pour créer un nouveau compte.
                    </DialogDescription>
                </DialogHeader>
                 <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField control={form.control} name="email" render={({ field }) => (
                            <FormItem><FormLabel>Email</FormLabel><FormControl><Input type="email" placeholder="email@exemple.com" {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField control={form.control} name="password" render={({ field }) => (
                            <FormItem><FormLabel>Mot de passe</FormLabel><FormControl><Input type="password" placeholder="••••••••" {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                         <FormField control={form.control} name="role" render={({ field }) => (
                            <FormItem><FormLabel>Rôle</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl><SelectTrigger><SelectValue placeholder="Sélectionner un rôle" /></SelectTrigger></FormControl>
                                    <SelectContent>
                                        <SelectItem value="seller">Vendeur</SelectItem>
                                        <SelectItem value="admin">Administrateur</SelectItem>
                                    </SelectContent>
                                </Select>
                            <FormMessage /></FormItem>
                        )}/>
                        <DialogFooter className="pt-4">
                             <DialogClose asChild><Button type="button" variant="ghost">Annuler</Button></DialogClose>
                             <Button type="submit" disabled={form.formState.isSubmitting}>
                                {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Créer l'utilisateur
                             </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}

function EditUserDialog({ user }: { user: User }) {
    const [isOpen, setIsOpen] = useState(false);
    const { updateUserRole } = useStore();
    const { toast } = useToast();
    const form = useForm<UserEditFormData>({
        resolver: zodResolver(userEditSchema),
        defaultValues: { role: user.role ?? "seller" },
    });

    const onSubmit = async (values: UserEditFormData) => {
        try {
            await updateUserRole(user.id, values.role);
             toast({
                title: "Rôle mis à jour",
                description: `Le rôle de ${user.email} est maintenant ${values.role}.`,
                className: "bg-green-100 text-green-800",
            });
            setIsOpen(false);
        } catch (error: any) {
             toast({
                title: "Erreur de mise à jour",
                description: error.message || "Impossible de changer le rôle.",
                variant: "destructive",
            });
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button variant="ghost" size="icon">
                    <Edit className="h-4 w-4" />
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Modifier le rôle de {user.email}</DialogTitle>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                        <FormField control={form.control} name="role" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Nouveau Rôle</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                                    <SelectContent>
                                        <SelectItem value="seller">Vendeur</SelectItem>
                                        <SelectItem value="admin">Administrateur</SelectItem>
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}/>
                        <DialogFooter className="pt-4">
                            <DialogClose asChild><Button type="button" variant="ghost">Annuler</Button></DialogClose>
                            <Button type="submit" disabled={form.formState.isSubmitting}>
                                {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Mettre à jour
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}

function DeleteUserDialog({ user, onConfirm }: { user: User, onConfirm: () => void }) {
    const { user: currentUser } = useStore();
    const isSelf = currentUser?.email === user.email;

    return (
        <AlertDialog>
            <AlertDialogTrigger asChild>
                <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" disabled={isSelf}>
                    <Trash2 className="h-4 w-4" />
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                <AlertDialogTitle>Êtes-vous absolument sûr?</AlertDialogTitle>
                <AlertDialogDescription>
                    Cette action ne peut pas être annulée. Cela supprimera définitivement l'utilisateur "{user.email}" de l'application. Cette action est irréversible.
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

export default function UserManagementPage() {
    const { users, deleteUser, isHydrated, user: currentUser } = useStore();
    const { toast } = useToast();

    const handleDelete = async (userId: string) => {
        try {
            await deleteUser(userId);
            toast({
                title: "Utilisateur Supprimé",
                description: "L'utilisateur a été retiré du système.",
                className: "bg-green-100 text-green-800"
            });
        } catch (error: any) {
            toast({
                title: "Erreur de suppression",
                description: error.message || "Impossible de supprimer l'utilisateur.",
                variant: "destructive"
            });
        }
    }

  if (!isHydrated) {
    return (
        <div className="flex h-full w-full items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-headline flex items-center gap-2">
              <Users /> Gestion des Utilisateurs
          </h1>
          <p className="text-muted-foreground">
              Ajoutez, modifiez ou supprimez des comptes utilisateurs.
          </p>
        </div>
        <AddUserDialog />
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Liste des utilisateurs</CardTitle>
          <CardDescription>
            Voici la liste de tous les utilisateurs ayant accès à l'application.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Email</TableHead>
                <TableHead>Rôle</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">{user.email}</TableCell>
                  <TableCell>
                    <Badge variant={user.role === 'admin' ? 'default' : 'secondary'}>
                      {user.role === 'admin' ? 'Administrateur' : 'Vendeur'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    <EditUserDialog user={user} />
                     <DeleteUserDialog user={user} onConfirm={() => handleDelete(user.id)} />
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