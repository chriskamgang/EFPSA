'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { Examen } from '@/types';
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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Loader2, FileText } from 'lucide-react';

const schema = z.object({
  code: z.string().min(1, 'Le code est requis'),
  libelle: z.string().min(1, 'Le libelle est requis'),
});

type FormData = z.infer<typeof schema>;

export default function ExamensPage() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Examen | null>(null);
  const [deletingItem, setDeletingItem] = useState<Examen | null>(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const { data: examens = [], isLoading } = useQuery({
    queryKey: ['examens'],
    queryFn: async () => {
      const res = await api.get('/examens');
      return res.data as Examen[];
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: FormData) => api.post('/examens', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['examens'] });
      toast.success('Examen cree avec succes');
      closeDialog();
    },
    onError: () => toast.error('Erreur lors de la creation'),
  });

  const updateMutation = useMutation({
    mutationFn: (data: FormData) => api.put(`/examens/${editingItem?.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['examens'] });
      toast.success('Examen modifie avec succes');
      closeDialog();
    },
    onError: () => toast.error('Erreur lors de la modification'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/examens/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['examens'] });
      toast.success('Examen supprime avec succes');
      setDeleteDialogOpen(false);
      setDeletingItem(null);
    },
    onError: () => toast.error('Erreur lors de la suppression'),
  });

  const openCreate = () => {
    setEditingItem(null);
    reset({ code: '', libelle: '' });
    setDialogOpen(true);
  };

  const openEdit = (item: Examen) => {
    setEditingItem(item);
    reset({
      code: item.code,
      libelle: item.libelle,
    });
    setDialogOpen(true);
  };

  const openDelete = (item: Examen) => {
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

  const columns: Column<Examen>[] = [
    { key: 'code', label: 'Code examen' },
    { key: 'libelle', label: 'Libelle' },
  ];

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <FileText className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Examens</h1>
            <p className="text-sm text-muted-foreground">Gestion des types d&apos;examens</p>
          </div>
        </div>
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Nouveau
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Liste des examens ({examens.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={examens}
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
              {editingItem ? 'Modifier l\'examen' : 'Nouvel examen'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="code">Code</Label>
                <Input id="code" {...register('code')} placeholder="Ex: EXA001" />
                {errors.code && <p className="text-sm text-red-500">{errors.code.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="libelle">Libelle</Label>
                <Input id="libelle" {...register('libelle')} placeholder="Libelle de l'examen" />
                {errors.libelle && <p className="text-sm text-red-500">{errors.libelle.message}</p>}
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
