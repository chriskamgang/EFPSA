'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { AnneeAcademique } from '@/types';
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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Loader2, Calendar, CheckCircle2 } from 'lucide-react';

const schema = z.object({
  libelle: z.string().min(1, 'Le libelle est requis'),
  dateDebut: z.string().min(1, 'La date de debut est requise'),
  dateFin: z.string().min(1, 'La date de fin est requise'),
});

type FormData = z.infer<typeof schema>;

export default function AnneesAcademiquesPage() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AnneeAcademique | null>(null);
  const [deletingItem, setDeletingItem] = useState<AnneeAcademique | null>(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const { data: annees = [], isLoading } = useQuery({
    queryKey: ['annees-academiques'],
    queryFn: async () => {
      const res = await api.get('/annees-academiques');
      return res.data as AnneeAcademique[];
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: FormData) => api.post('/annees-academiques', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['annees-academiques'] });
      toast.success('Annee academique creee avec succes');
      closeDialog();
    },
    onError: () => toast.error('Erreur lors de la creation'),
  });

  const updateMutation = useMutation({
    mutationFn: (data: FormData) => api.put(`/annees-academiques/${editingItem?.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['annees-academiques'] });
      toast.success('Annee academique modifiee avec succes');
      closeDialog();
    },
    onError: () => toast.error('Erreur lors de la modification'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/annees-academiques/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['annees-academiques'] });
      toast.success('Annee academique supprimee avec succes');
      setDeleteDialogOpen(false);
      setDeletingItem(null);
    },
    onError: () => toast.error('Erreur lors de la suppression'),
  });

  const activerMutation = useMutation({
    mutationFn: (id: number) => api.patch(`/annees-academiques/${id}/activer`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['annees-academiques'] });
      toast.success('Annee academique activee avec succes');
    },
    onError: () => toast.error('Erreur lors de l\'activation'),
  });

  const openCreate = () => {
    setEditingItem(null);
    reset({ libelle: '', dateDebut: '', dateFin: '' });
    setDialogOpen(true);
  };

  const openEdit = (item: AnneeAcademique) => {
    setEditingItem(item);
    reset({
      libelle: item.libelle,
      dateDebut: item.dateDebut ? item.dateDebut.split('T')[0] : '',
      dateFin: item.dateFin ? item.dateFin.split('T')[0] : '',
    });
    setDialogOpen(true);
  };

  const openDelete = (item: AnneeAcademique) => {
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

  const columns: Column<AnneeAcademique>[] = [
    { key: 'libelle', label: 'Libelle' },
    {
      key: 'dateDebut',
      label: 'Date debut',
      render: (item) =>
        item.dateDebut
          ? new Date(item.dateDebut).toLocaleDateString('fr-FR')
          : '-',
    },
    {
      key: 'dateFin',
      label: 'Date fin',
      render: (item) =>
        item.dateFin
          ? new Date(item.dateFin).toLocaleDateString('fr-FR')
          : '-',
    },
    {
      key: 'estOuverte',
      label: 'Statut',
      render: (item) =>
        item.estOuverte ? (
          <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
            Active
          </Badge>
        ) : (
          <Badge variant="secondary">Inactive</Badge>
        ),
    },
  ];

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Calendar className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Annees academiques</h1>
            <p className="text-sm text-muted-foreground">Gestion des annees academiques</p>
          </div>
        </div>
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Nouveau
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Liste des annees academiques ({annees.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={annees}
            loading={isLoading}
            onEdit={openEdit}
            onDelete={openDelete}
            actions={(item) =>
              !item.estOuverte ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => activerMutation.mutate(item.id)}
                  disabled={activerMutation.isPending}
                  className="text-green-600 hover:text-green-800 hover:bg-green-50 text-xs"
                >
                  <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                  Activer
                </Button>
              ) : null
            }
          />
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingItem ? 'Modifier l\'annee academique' : 'Nouvelle annee academique'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="libelle">Libelle</Label>
              <Input id="libelle" {...register('libelle')} placeholder="Ex: 2025/2026" />
              {errors.libelle && <p className="text-sm text-red-500">{errors.libelle.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="dateDebut">Date de debut</Label>
                <Input id="dateDebut" type="date" {...register('dateDebut')} />
                {errors.dateDebut && <p className="text-sm text-red-500">{errors.dateDebut.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="dateFin">Date de fin</Label>
                <Input id="dateFin" type="date" {...register('dateFin')} />
                {errors.dateFin && <p className="text-sm text-red-500">{errors.dateFin.message}</p>}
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
