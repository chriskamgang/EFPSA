'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { TypePaiement } from '@/types';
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
import { Plus, Loader2, ClipboardList } from 'lucide-react';

const schema = z.object({
  code: z.string().min(1, 'Le code est requis'),
  libelle: z.string().min(1, 'Le libelle est requis'),
  conditionne: z.string().min(1, 'Ce champ est requis'),
});

type FormData = z.infer<typeof schema>;

export default function TypesPaiementPage() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<TypePaiement | null>(null);
  const [deletingItem, setDeletingItem] = useState<TypePaiement | null>(null);

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const { data: typesPaiement = [], isLoading } = useQuery({
    queryKey: ['types-paiement'],
    queryFn: async () => {
      const res = await api.get('/types-paiement');
      return res.data as TypePaiement[];
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: FormData) =>
      api.post('/types-paiement', {
        code: data.code,
        libelle: data.libelle,
        conditionne: data.conditionne === 'OUI',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['types-paiement'] });
      toast.success('Type de paiement cree avec succes');
      closeDialog();
    },
    onError: () => toast.error('Erreur lors de la creation'),
  });

  const updateMutation = useMutation({
    mutationFn: (data: FormData) =>
      api.put(`/types-paiement/${editingItem?.id}`, {
        code: data.code,
        libelle: data.libelle,
        conditionne: data.conditionne === 'OUI',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['types-paiement'] });
      toast.success('Type de paiement modifie avec succes');
      closeDialog();
    },
    onError: () => toast.error('Erreur lors de la modification'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/types-paiement/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['types-paiement'] });
      toast.success('Type de paiement supprime avec succes');
      setDeleteDialogOpen(false);
      setDeletingItem(null);
    },
    onError: () => toast.error('Erreur lors de la suppression'),
  });

  const openCreate = () => {
    setEditingItem(null);
    reset({ code: '', libelle: '', conditionne: 'NON' });
    setDialogOpen(true);
  };

  const openEdit = (item: TypePaiement) => {
    setEditingItem(item);
    reset({
      code: item.code,
      libelle: item.libelle,
      conditionne: item.conditionne ? 'OUI' : 'NON',
    });
    setDialogOpen(true);
  };

  const openDelete = (item: TypePaiement) => {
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

  const columns: Column<TypePaiement>[] = [
    { key: 'code', label: 'Code' },
    { key: 'libelle', label: 'Libelle' },
    {
      key: 'conditionne',
      label: 'Sous condition',
      render: (item) => item.conditionne ? 'OUI' : 'NON',
    },
  ];

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <ClipboardList className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Types de paiement</h1>
            <p className="text-sm text-muted-foreground">Gestion des types de paiement</p>
          </div>
        </div>
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Nouveau
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Liste des types de paiement ({typesPaiement.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={typesPaiement}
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
              {editingItem ? 'Modifier le type de paiement' : 'Nouveau type de paiement'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="code">Code</Label>
                <Input id="code" {...register('code')} placeholder="Ex: TP001" />
                {errors.code && <p className="text-sm text-red-500">{errors.code.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="libelle">Libelle</Label>
                <Input id="libelle" {...register('libelle')} placeholder="Libelle du type" />
                {errors.libelle && <p className="text-sm text-red-500">{errors.libelle.message}</p>}
              </div>
            </div>
            <div className="space-y-2">
              <Label>Conditionne</Label>
              <Controller
                name="conditionne"
                control={control}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selectionner" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="OUI">OUI</SelectItem>
                      <SelectItem value="NON">NON</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.conditionne && <p className="text-sm text-red-500">{errors.conditionne.message}</p>}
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
