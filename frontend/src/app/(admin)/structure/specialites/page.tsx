'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { Specialite, Filiere, Etablissement, AnneeAcademique } from '@/types';
import DataTable, { Column } from '@/components/shared/DataTable';
import DeleteDialog from '@/components/shared/DeleteDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
import { Plus, Loader2, BookOpen } from 'lucide-react';

const schema = z.object({
  code: z.string().min(1, 'Le code est requis'),
  libelle: z.string().min(1, 'Le libelle est requis'),
  filiereId: z.string().min(1, 'La filiere est requise'),
  etablissementId: z.string().min(1, "L'etablissement est requis"),
  anneeAcademiqueId: z.string().min(1, "L'annee academique est requise"),
});

type FormData = z.infer<typeof schema>;

export default function SpecialitesPage() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Specialite | null>(null);
  const [deletingItem, setDeletingItem] = useState<Specialite | null>(null);

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const { data: specialites = [], isLoading } = useQuery({
    queryKey: ['specialites'],
    queryFn: async () => {
      const res = await api.get('/specialites');
      return res.data as Specialite[];
    },
  });

  const { data: filieres = [] } = useQuery({
    queryKey: ['filieres'],
    queryFn: async () => {
      const res = await api.get('/filieres');
      return res.data as Filiere[];
    },
  });

  const { data: etablissements = [] } = useQuery({
    queryKey: ['etablissements'],
    queryFn: async () => {
      const res = await api.get('/etablissements');
      return res.data as Etablissement[];
    },
  });

  const { data: anneesAcademiques = [] } = useQuery({
    queryKey: ['annees-academiques'],
    queryFn: async () => {
      const res = await api.get('/annees-academiques');
      return res.data as AnneeAcademique[];
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: FormData) =>
      api.post('/specialites', {
        code: data.code,
        libelle: data.libelle,
        filiereId: Number(data.filiereId),
        etablissementId: Number(data.etablissementId),
        anneeAcademiqueId: Number(data.anneeAcademiqueId),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['specialites'] });
      toast.success('Specialite creee avec succes');
      closeDialog();
    },
    onError: () => toast.error('Erreur lors de la creation'),
  });

  const updateMutation = useMutation({
    mutationFn: (data: FormData) =>
      api.put(`/specialites/${editingItem?.id}`, {
        code: data.code,
        libelle: data.libelle,
        filiereId: Number(data.filiereId),
        etablissementId: Number(data.etablissementId),
        anneeAcademiqueId: Number(data.anneeAcademiqueId),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['specialites'] });
      toast.success('Specialite modifiee avec succes');
      closeDialog();
    },
    onError: () => toast.error('Erreur lors de la modification'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/specialites/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['specialites'] });
      toast.success('Specialite supprimee avec succes');
      setDeleteDialogOpen(false);
      setDeletingItem(null);
    },
    onError: () => toast.error('Erreur lors de la suppression'),
  });

  const openCreate = () => {
    setEditingItem(null);
    reset({ code: '', libelle: '', filiereId: '', etablissementId: '', anneeAcademiqueId: '' });
    setDialogOpen(true);
  };

  const openEdit = (item: Specialite) => {
    setEditingItem(item);
    reset({
      code: item.code,
      libelle: item.libelle,
      filiereId: String(item.filiere?.id || ''),
      etablissementId: String(item.etablissement?.id || ''),
      anneeAcademiqueId: String(item.anneeAcademique?.id || ''),
    });
    setDialogOpen(true);
  };

  const openDelete = (item: Specialite) => {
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
      createMutation.mutate(data);
    }
  };

  const columns: Column<Specialite>[] = [
    { key: 'code', label: 'Code specialite' },
    { key: 'libelle', label: 'Libelle specialite' },
    {
      key: 'etablissement',
      label: 'Code Etablissement',
      render: (item) => item.etablissement?.code || '-',
    },
    {
      key: 'anneeAcademique',
      label: 'Code Exercice',
      render: (item) => item.anneeAcademique?.libelle || '-',
    },
  ];

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <BookOpen className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Specialites</h1>
            <p className="text-sm text-muted-foreground">Gestion des specialites</p>
          </div>
        </div>
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Nouveau
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Liste des specialites ({specialites.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={specialites}
            loading={isLoading}
            onEdit={openEdit}
            onDelete={openDelete}
          />
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingItem ? 'Modifier la specialite' : 'Nouvelle specialite'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="code">Code</Label>
                <Input id="code" {...register('code')} placeholder="Ex: IDE" />
                {errors.code && <p className="text-sm text-red-500">{errors.code.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="libelle">Libelle</Label>
                <Input id="libelle" {...register('libelle')} placeholder="INFIRMIERS DIPLOMES D'ETAT" />
                {errors.libelle && <p className="text-sm text-red-500">{errors.libelle.message}</p>}
              </div>
            </div>
            <div className="space-y-2">
              <Label>Filiere</Label>
              <Controller
                name="filiereId"
                control={control}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selectionner une filiere" />
                    </SelectTrigger>
                    <SelectContent>
                      {filieres.map((f) => (
                        <SelectItem key={f.id} value={String(f.id)}>
                          {f.libelle}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.filiereId && <p className="text-sm text-red-500">{errors.filiereId.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Ecole</Label>
                <Controller
                  name="etablissementId"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selectionner un etablissement" />
                      </SelectTrigger>
                      <SelectContent>
                        {etablissements.map((e) => (
                          <SelectItem key={e.id} value={String(e.id)}>
                            {e.nom}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.etablissementId && <p className="text-sm text-red-500">{errors.etablissementId.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Annee academique</Label>
                <Controller
                  name="anneeAcademiqueId"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selectionner une annee" />
                      </SelectTrigger>
                      <SelectContent>
                        {anneesAcademiques.map((a) => (
                          <SelectItem key={a.id} value={String(a.id)}>
                            {a.libelle}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.anneeAcademiqueId && <p className="text-sm text-red-500">{errors.anneeAcademiqueId.message}</p>}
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
