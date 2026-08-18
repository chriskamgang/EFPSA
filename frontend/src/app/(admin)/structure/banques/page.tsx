'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { Banque } from '@/types';
import DeleteDialog from '@/components/shared/DeleteDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Landmark, Loader2, Plus, Save, X, Trash2 } from 'lucide-react';

const schema = z.object({
  code: z.string().min(1, 'Le code est requis'),
  nom: z.string().min(1, 'Le nom est requis'),
  telephone1: z.string().optional(),
  telephone2: z.string().optional(),
  adresse: z.string().optional(),
  email: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function BanquesPage() {
  const queryClient = useQueryClient();
  const [editingItem, setEditingItem] = useState<Banque | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingItem, setDeletingItem] = useState<Banque | null>(null);
  const [selectedRowId, setSelectedRowId] = useState<number | null>(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { code: '', nom: '', telephone1: '', telephone2: '', adresse: '', email: '' },
  });

  const { data: banques = [], isLoading } = useQuery({
    queryKey: ['banques'],
    queryFn: async () => {
      const res = await api.get('/banques');
      return res.data as Banque[];
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: FormData) => api.post('/banques', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['banques'] });
      toast.success('Banque creee avec succes');
      handleNouveau();
    },
    onError: () => toast.error('Erreur lors de la creation'),
  });

  const updateMutation = useMutation({
    mutationFn: (data: FormData) => api.put(`/banques/${editingItem?.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['banques'] });
      toast.success('Banque modifiee avec succes');
      handleNouveau();
    },
    onError: () => toast.error('Erreur lors de la modification'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/banques/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['banques'] });
      toast.success('Banque supprimee avec succes');
      setDeleteDialogOpen(false);
      setDeletingItem(null);
      handleNouveau();
    },
    onError: () => toast.error('Erreur lors de la suppression'),
  });

  const handleNouveau = () => {
    setEditingItem(null);
    setSelectedRowId(null);
    reset({ code: '', nom: '', telephone1: '', telephone2: '', adresse: '', email: '' });
  };

  const handleSelectRow = (item: Banque) => {
    setSelectedRowId(item.id);
    setEditingItem(item);
    reset({
      code: item.code,
      nom: item.nom,
      telephone1: item.telephone1 || '',
      telephone2: item.telephone2 || '',
      adresse: item.adresse || '',
      email: item.email || '',
    });
  };

  const handleSupprimer = () => {
    if (editingItem) {
      setDeletingItem(editingItem);
      setDeleteDialogOpen(true);
    } else {
      toast.error('Veuillez selectionner une banque a supprimer');
    }
  };

  const onSubmit = (data: FormData) => {
    if (editingItem) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Landmark className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Banque</h1>
          <p className="text-sm text-muted-foreground">Gestion des banques partenaires</p>
        </div>
      </div>

      {/* Form section (inline) */}
      <Card>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
            {/* Code */}
            <div className="flex items-center gap-3">
              <Label className="text-xs w-24 shrink-0 text-right">Code :</Label>
              <Input {...register('code')} className="h-8 w-48 text-sm" placeholder="Ex: BICEC" />
            </div>
            {errors.code && <p className="text-xs text-red-500 ml-[108px]">{errors.code.message}</p>}

            {/* Nom banque */}
            <div className="flex items-center gap-3">
              <Label className="text-xs w-24 shrink-0 text-right">Nom banque :</Label>
              <Input {...register('nom')} className="h-8 flex-1 max-w-md text-sm" placeholder="Nom de la banque" />
            </div>
            {errors.nom && <p className="text-xs text-red-500 ml-[108px]">{errors.nom.message}</p>}

            {/* Telephone1 + Telephone2 */}
            <div className="flex items-center gap-3">
              <Label className="text-xs w-24 shrink-0 text-right">Telephone1 :</Label>
              <Input {...register('telephone1')} className="h-8 w-48 text-sm" />
              <Label className="text-xs w-24 shrink-0 text-right">Telephone2 :</Label>
              <Input {...register('telephone2')} className="h-8 w-48 text-sm" />
            </div>

            {/* Adresse */}
            <div className="flex items-center gap-3">
              <Label className="text-xs w-24 shrink-0 text-right">Adresse :</Label>
              <Input {...register('adresse')} className="h-8 flex-1 max-w-md text-sm" />
            </div>

            {/* Email */}
            <div className="flex items-center gap-3">
              <Label className="text-xs w-24 shrink-0 text-right">Email :</Label>
              <Input {...register('email')} className="h-8 w-64 text-sm" />
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <div className="max-h-[350px] overflow-y-auto">
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
                <span className="ml-2 text-sm text-muted-foreground">Chargement...</span>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="font-semibold text-xs">Code Banque</TableHead>
                    <TableHead className="font-semibold text-xs">Nom banque</TableHead>
                    <TableHead className="font-semibold text-xs">Telephone1</TableHead>
                    <TableHead className="font-semibold text-xs">Telephone2</TableHead>
                    <TableHead className="font-semibold text-xs">Email</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {banques.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-6 text-muted-foreground text-sm">
                        Aucune banque enregistree.
                      </TableCell>
                    </TableRow>
                  ) : (
                    banques.map((item) => (
                      <TableRow
                        key={item.id}
                        className={`cursor-pointer text-xs ${
                          selectedRowId === item.id ? 'bg-blue-600 text-white hover:bg-blue-600' : 'hover:bg-blue-50'
                        }`}
                        onClick={() => handleSelectRow(item)}
                      >
                        <TableCell>{item.code}</TableCell>
                        <TableCell>{item.nom}</TableCell>
                        <TableCell>{item.telephone1 || ''}</TableCell>
                        <TableCell>{item.telephone2 || ''}</TableCell>
                        <TableCell>{item.email || ''}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Bottom buttons */}
      <div className="flex items-center gap-3">
        <Button variant="outline" size="sm" onClick={handleNouveau}>
          <Plus className="mr-1 h-4 w-4" />
          Nouveau
        </Button>
        <Button size="sm" onClick={handleSubmit(onSubmit)} disabled={isSaving}>
          {isSaving && <Loader2 className="mr-1 h-4 w-4 animate-spin" />}
          <Save className="mr-1 h-4 w-4" />
          Enregistrer
        </Button>
        <Button variant="outline" size="sm" onClick={handleNouveau}>
          <X className="mr-1 h-4 w-4" />
          Annuler
        </Button>
        <Button variant="destructive" size="sm" onClick={handleSupprimer}>
          <Trash2 className="mr-1 h-4 w-4" />
          Supprimer
        </Button>
      </div>

      <DeleteDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={() => deletingItem && deleteMutation.mutate(deletingItem.id)}
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
