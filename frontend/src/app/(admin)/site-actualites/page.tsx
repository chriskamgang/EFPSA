'use client';

import React, { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import api from '@/lib/api';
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
import { Plus, Loader2, Newspaper, Upload } from 'lucide-react';

interface Article {
  id: number;
  titre: string;
  contenu: string;
  resume?: string;
  imageUrl?: string;
  categorie?: string;
  publie: boolean;
  datePublication?: string;
  createdAt?: string;
  updatedAt?: string;
}

const CATEGORIES = [
  { value: 'actualite', label: 'Actualite' },
  { value: 'evenement', label: 'Evenement' },
  { value: 'annonce', label: 'Annonce' },
];

const schema = z.object({
  titre: z.string().min(1, 'Titre requis'),
  contenu: z.string().min(1, 'Contenu requis'),
  resume: z.string().optional(),
  categorie: z.string().optional(),
  publie: z.boolean().default(false),
  datePublication: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function SiteActualitesPage() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Article | null>(null);
  const [deletingItem, setDeletingItem] = useState<Article | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const { data: articles = [], isLoading } = useQuery({
    queryKey: ['site-articles'],
    queryFn: async () => {
      const res = await api.get('/site-articles/all');
      return res.data as Article[];
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const formData = new FormData();
      formData.append('titre', data.titre);
      formData.append('contenu', data.contenu);
      if (data.resume) formData.append('resume', data.resume);
      if (data.categorie) formData.append('categorie', data.categorie);
      formData.append('publie', String(data.publie));
      if (data.datePublication) formData.append('datePublication', data.datePublication);
      if (fileInputRef.current?.files?.[0]) {
        formData.append('image', fileInputRef.current.files[0]);
      }
      return api.post('/site-articles', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['site-articles'] });
      toast.success('Article cree avec succes');
      closeDialog();
    },
    onError: () => toast.error('Erreur lors de la creation'),
  });

  const updateMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const formData = new FormData();
      formData.append('titre', data.titre);
      formData.append('contenu', data.contenu);
      if (data.resume) formData.append('resume', data.resume);
      if (data.categorie) formData.append('categorie', data.categorie);
      formData.append('publie', String(data.publie));
      if (data.datePublication) formData.append('datePublication', data.datePublication);
      if (fileInputRef.current?.files?.[0]) {
        formData.append('image', fileInputRef.current.files[0]);
      }
      return api.put(`/site-articles/${editingItem?.id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['site-articles'] });
      toast.success('Article modifie avec succes');
      closeDialog();
    },
    onError: () => toast.error('Erreur lors de la modification'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/site-articles/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['site-articles'] });
      toast.success('Article supprime avec succes');
      setDeleteDialogOpen(false);
      setDeletingItem(null);
    },
    onError: () => toast.error('Erreur lors de la suppression'),
  });

  const openCreate = () => {
    setEditingItem(null);
    reset({ titre: '', contenu: '', resume: '', categorie: '', publie: false, datePublication: '' });
    if (fileInputRef.current) fileInputRef.current.value = '';
    setDialogOpen(true);
  };

  const openEdit = (item: Article) => {
    setEditingItem(item);
    reset({
      titre: item.titre,
      contenu: item.contenu,
      resume: item.resume || '',
      categorie: item.categorie || '',
      publie: item.publie,
      datePublication: item.datePublication ? item.datePublication.split('T')[0] : '',
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
    setDialogOpen(true);
  };

  const openDelete = (item: Article) => {
    setDeletingItem(item);
    setDeleteDialogOpen(true);
  };

  const closeDialog = () => {
    setDialogOpen(false);
    setEditingItem(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    reset();
  };

  const onSubmit = (data: FormData) => {
    if (editingItem) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const columns: Column<Article>[] = [
    {
      key: 'imageUrl',
      label: 'Image',
      render: (item) =>
        item.imageUrl ? (
          <img
            src={`http://localhost:3000/${item.imageUrl}`}
            alt={item.titre}
            className="h-10 w-14 rounded object-cover"
          />
        ) : (
          <div className="h-10 w-14 rounded bg-gray-100 flex items-center justify-center">
            <Newspaper className="h-4 w-4 text-gray-400" />
          </div>
        ),
    },
    { key: 'titre', label: 'Titre' },
    {
      key: 'categorie',
      label: 'Categorie',
      render: (item) => {
        const cat = CATEGORIES.find((c) => c.value === item.categorie);
        return cat ? cat.label : item.categorie || '-';
      },
    },
    {
      key: 'publie',
      label: 'Statut',
      render: (item) => (
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
            item.publie
              ? 'bg-green-100 text-green-800'
              : 'bg-red-100 text-red-800'
          }`}
        >
          {item.publie ? 'Publie' : 'Brouillon'}
        </span>
      ),
    },
    {
      key: 'datePublication',
      label: 'Date publication',
      render: (item) =>
        item.datePublication
          ? new Date(item.datePublication).toLocaleDateString('fr-FR')
          : '-',
    },
  ];

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Newspaper className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Actualites du site</h1>
            <p className="text-sm text-muted-foreground">Gestion des articles et actualites du site web</p>
          </div>
        </div>
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Nouvel article
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Liste des articles ({articles.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={articles}
            loading={isLoading}
            onEdit={openEdit}
            onDelete={openDelete}
          />
        </CardContent>
      </Card>

      {/* Dialog creation/modification */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingItem ? 'Modifier l\'article' : 'Nouvel article'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="titre">Titre</Label>
              <Input id="titre" {...register('titre')} placeholder="Titre de l'article" />
              {errors.titre && <p className="text-sm text-red-500">{errors.titre.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="resume">Resume</Label>
              <textarea
                id="resume"
                {...register('resume')}
                placeholder="Resume court de l'article"
                rows={2}
                className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring resize-none"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contenu">Contenu</Label>
              <textarea
                id="contenu"
                {...register('contenu')}
                placeholder="Contenu complet de l'article"
                rows={8}
                className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring resize-none"
              />
              {errors.contenu && <p className="text-sm text-red-500">{errors.contenu.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="categorie">Categorie</Label>
                <select
                  id="categorie"
                  {...register('categorie')}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  <option value="">-- Selectionner --</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="datePublication">Date de publication</Label>
                <Input id="datePublication" type="date" {...register('datePublication')} />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                id="publie"
                type="checkbox"
                {...register('publie')}
                className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
              />
              <Label htmlFor="publie" className="cursor-pointer">Publier l&apos;article</Label>
            </div>

            <div className="space-y-2">
              <Label>Image</Label>
              {editingItem?.imageUrl && (
                <div className="mb-2">
                  <p className="text-xs text-muted-foreground mb-1">Image actuelle :</p>
                  <img
                    src={`http://localhost:3000/${editingItem.imageUrl}`}
                    alt="Image actuelle"
                    className="h-24 w-auto rounded border object-cover"
                  />
                </div>
              )}
              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  {editingItem?.imageUrl ? 'Changer l\'image' : 'Ajouter une image'}
                </Button>
                <span className="text-xs text-muted-foreground" id="file-name">
                  Aucun fichier selectionne
                </span>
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

      {/* Dialog suppression */}
      <DeleteDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={() => deletingItem && deleteMutation.mutate(deletingItem.id)}
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
