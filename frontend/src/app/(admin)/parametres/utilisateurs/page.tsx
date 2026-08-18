'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { Utilisateur } from '@/types';
import DataTable, { Column } from '@/components/shared/DataTable';
import DeleteDialog from '@/components/shared/DeleteDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Loader2, Users } from 'lucide-react';

const schema = z.object({
  compte: z.string().min(1, 'Le compte est requis'),
  motDePasse: z.string().optional(),
  nom: z.string().min(1, 'Le nom est requis'),
  prenom: z.string().min(1, 'Le prenom est requis'),
  email: z.string().email('Email invalide').optional().or(z.literal('')),
  telephone: z.string().optional(),
  role: z.string().min(1, 'Le role est requis'),
  estActif: z.string(),
});

type FormData = z.infer<typeof schema>;

const ROLES = [
  { value: 'ADMIN', label: 'Administrateur' },
  { value: 'COMPTABLE', label: 'Comptable' },
  { value: 'SECRETAIRE', label: 'Secretaire' },
  { value: 'CAISSIER', label: 'Caissier' },
  { value: 'DIRECTEUR', label: 'Directeur' },
];

export default function UtilisateursPage() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Utilisateur | null>(null);
  const [deletingItem, setDeletingItem] = useState<Utilisateur | null>(null);

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const { data: utilisateurs = [], isLoading } = useQuery({
    queryKey: ['utilisateurs'],
    queryFn: async () => {
      const res = await api.get('/utilisateurs');
      return res.data as Utilisateur[];
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: FormData) =>
      api.post('/utilisateurs', {
        ...data,
        estActif: data.estActif === 'true',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['utilisateurs'] });
      toast.success('Utilisateur cree avec succes');
      closeDialog();
    },
    onError: () => toast.error('Erreur lors de la creation'),
  });

  const updateMutation = useMutation({
    mutationFn: (data: FormData) => {
      const payload: Record<string, unknown> = {
        compte: data.compte,
        nom: data.nom,
        prenom: data.prenom,
        email: data.email,
        telephone: data.telephone,
        role: data.role,
        estActif: data.estActif === 'true',
      };
      if (data.motDePasse) {
        payload.motDePasse = data.motDePasse;
      }
      return api.put(`/utilisateurs/${editingItem?.id}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['utilisateurs'] });
      toast.success('Utilisateur modifie avec succes');
      closeDialog();
    },
    onError: () => toast.error('Erreur lors de la modification'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/utilisateurs/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['utilisateurs'] });
      toast.success('Utilisateur supprime avec succes');
      setDeleteDialogOpen(false);
      setDeletingItem(null);
    },
    onError: () => toast.error('Erreur lors de la suppression'),
  });

  const openCreate = () => {
    setEditingItem(null);
    reset({
      compte: '',
      motDePasse: '',
      nom: '',
      prenom: '',
      email: '',
      telephone: '',
      role: '',
      estActif: 'true',
    });
    setDialogOpen(true);
  };

  const openEdit = (item: Utilisateur) => {
    setEditingItem(item);
    reset({
      compte: item.compte,
      motDePasse: '',
      nom: item.nom,
      prenom: item.prenom,
      email: item.email || '',
      telephone: item.telephone || '',
      role: item.role,
      estActif: item.estActif ? 'true' : 'false',
    });
    setDialogOpen(true);
  };

  const openDelete = (item: Utilisateur) => {
    setDeletingItem(item);
    setDeleteDialogOpen(true);
  };

  const closeDialog = () => {
    setDialogOpen(false);
    setEditingItem(null);
    reset();
  };

  const onSubmit = (data: FormData) => {
    if (editingItem) {
      updateMutation.mutate(data);
    } else {
      if (!data.motDePasse) {
        toast.error('Le mot de passe est requis pour un nouvel utilisateur');
        return;
      }
      createMutation.mutate(data);
    }
  };

  const columns: Column<Utilisateur>[] = [
    { key: 'compte', label: 'Compte' },
    { key: 'nom', label: 'Nom' },
    { key: 'prenom', label: 'Prenom' },
    {
      key: 'role',
      label: 'Role',
      render: (item) => {
        const role = ROLES.find((r) => r.value === item.role);
        return (
          <Badge variant="outline">
            {role?.label || item.role}
          </Badge>
        );
      },
    },
    {
      key: 'estActif',
      label: 'Statut',
      render: (item) =>
        item.estActif ? (
          <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
            Actif
          </Badge>
        ) : (
          <Badge variant="destructive">Inactif</Badge>
        ),
    },
  ];

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Users className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Utilisateurs</h1>
            <p className="text-sm text-muted-foreground">Gestion des comptes utilisateurs</p>
          </div>
        </div>
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Nouveau
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Liste des utilisateurs ({utilisateurs.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={utilisateurs}
            loading={isLoading}
            onEdit={openEdit}
            onDelete={openDelete}
          />
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[550px]">
          <DialogHeader>
            <DialogTitle>
              {editingItem ? 'Modifier l\'utilisateur' : 'Nouvel utilisateur'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="nom">Nom</Label>
                <Input id="nom" {...register('nom')} placeholder="Nom" />
                {errors.nom && <p className="text-sm text-red-500">{errors.nom.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="prenom">Prenom</Label>
                <Input id="prenom" {...register('prenom')} placeholder="Prenom" />
                {errors.prenom && <p className="text-sm text-red-500">{errors.prenom.message}</p>}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="compte">Compte (login)</Label>
                <Input id="compte" {...register('compte')} placeholder="Identifiant de connexion" />
                {errors.compte && <p className="text-sm text-red-500">{errors.compte.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="motDePasse">
                  Mot de passe {editingItem && '(laisser vide pour ne pas changer)'}
                </Label>
                <Input
                  id="motDePasse"
                  type="password"
                  {...register('motDePasse')}
                  placeholder={editingItem ? '********' : 'Mot de passe'}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" {...register('email')} placeholder="email@example.com" />
                {errors.email && <p className="text-sm text-red-500">{errors.email.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="telephone">Telephone</Label>
                <Input id="telephone" {...register('telephone')} placeholder="Ex: +237 6XX XXX XXX" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Role</Label>
                <Controller
                  name="role"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selectionner un role" />
                      </SelectTrigger>
                      <SelectContent>
                        {ROLES.map((r) => (
                          <SelectItem key={r.value} value={r.value}>
                            {r.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.role && <p className="text-sm text-red-500">{errors.role.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Statut</Label>
                <Controller
                  name="estActif"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selectionner" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="true">Actif</SelectItem>
                        <SelectItem value="false">Inactif</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeDialog} disabled={isSaving}>
                Annuler
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {editingItem ? 'Modifier' : 'Creer'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={() => deletingItem && deleteMutation.mutate(deletingItem.id)}
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
