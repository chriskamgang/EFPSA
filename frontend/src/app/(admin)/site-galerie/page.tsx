'use client';

import React, { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import DeleteDialog from '@/components/shared/DeleteDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, Loader2, ImageIcon, Pencil, Trash2, Filter } from 'lucide-react';

const CATEGORIES = [
  { value: 'Campus', label: 'Campus' },
  { value: 'Evenements', label: 'Evenements' },
  { value: 'Vie etudiante', label: 'Vie etudiante' },
];

const schema = z.object({
  titre: z.string().min(1, 'Titre requis'),
  description: z.string().optional(),
  categorie: z.string().optional(),
  ordre: z.coerce.number().default(0),
  actif: z.boolean().default(true),
});

type FormData = z.infer<typeof schema>;

interface GalleryItem {
  id: number;
  titre: string;
  description?: string;
  imageUrl?: string;
  categorie?: string;
  ordre: number;
  actif: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function SiteGaleriePage() {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<GalleryItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<GalleryItem | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filterCategorie, setFilterCategorie] = useState<string>('');

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const actifValue = watch('actif');

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['site-gallery'],
    queryFn: async () => {
      const res = await api.get('/site-gallery/all');
      return res.data as GalleryItem[];
    },
  });

  const filteredItems = filterCategorie
    ? items.filter((item) => item.categorie === filterCategorie)
    : items;

  const createMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const formData = new FormData();
      formData.append('titre', data.titre);
      if (data.description) formData.append('description', data.description);
      if (data.categorie) formData.append('categorie', data.categorie);
      formData.append('ordre', String(data.ordre));
      formData.append('actif', String(data.actif));
      if (selectedFile) formData.append('image', selectedFile);
      return api.post('/site-gallery', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['site-gallery'] });
      toast.success('Image ajoutee avec succes');
      closeDialog();
    },
    onError: () => toast.error('Erreur lors de la creation'),
  });

  const updateMutation = useMutation({
    mutationFn: async (data: FormData) => {
      await api.put(`/site-gallery/${editingItem?.id}`, {
        titre: data.titre,
        description: data.description,
        categorie: data.categorie,
        ordre: data.ordre,
        actif: data.actif,
      });
      if (selectedFile) {
        const formData = new FormData();
        formData.append('image', selectedFile);
        await api.post(`/site-gallery/${editingItem?.id}/image`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['site-gallery'] });
      toast.success('Image modifiee avec succes');
      closeDialog();
    },
    onError: () => toast.error('Erreur lors de la modification'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/site-gallery/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['site-gallery'] });
      toast.success('Image supprimee avec succes');
      setDeleteDialogOpen(false);
      setDeletingItem(null);
    },
    onError: () => toast.error('Erreur lors de la suppression'),
  });

  const openCreate = () => {
    setEditingItem(null);
    setSelectedFile(null);
    reset({ titre: '', description: '', categorie: '', ordre: 0, actif: true });
    if (fileInputRef.current) fileInputRef.current.value = '';
    setDialogOpen(true);
  };

  const openEdit = (item: GalleryItem) => {
    setEditingItem(item);
    setSelectedFile(null);
    reset({
      titre: item.titre,
      description: item.description || '',
      categorie: item.categorie || '',
      ordre: item.ordre,
      actif: item.actif,
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
    setDialogOpen(true);
  };

  const openDelete = (item: GalleryItem) => {
    setDeletingItem(item);
    setDeleteDialogOpen(true);
  };

  const closeDialog = () => {
    setDialogOpen(false);
    setEditingItem(null);
    setSelectedFile(null);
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

  const isSaving = createMutation.isPending || updateMutation.isPending;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-3 text-muted-foreground">Chargement...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <ImageIcon className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Galerie du site</h1>
            <p className="text-sm text-muted-foreground">Gestion des images de la galerie du site web</p>
          </div>
        </div>
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Ajouter une image
        </Button>
      </div>

      {/* Filtre par categorie */}
      <div className="flex items-center gap-3">
        <Filter className="h-4 w-4 text-muted-foreground" />
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilterCategorie('')}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              filterCategorie === ''
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            Toutes ({items.length})
          </button>
          {CATEGORIES.map((cat) => {
            const count = items.filter((i) => i.categorie === cat.value).length;
            return (
              <button
                key={cat.value}
                onClick={() => setFilterCategorie(cat.value)}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  filterCategorie === cat.value
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                }`}
              >
                {cat.label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Grille d'images */}
      {filteredItems.length === 0 ? (
        <div className="flex items-center justify-center py-12 text-muted-foreground">
          Aucune image trouvee.
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredItems.map((item) => (
            <Card key={item.id} className="overflow-hidden group">
              <div className="relative aspect-square">
                {item.imageUrl ? (
                  <img
                    src={`http://localhost:3000/${item.imageUrl}`}
                    alt={item.titre}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                    <ImageIcon className="h-12 w-12 text-primary/30" />
                  </div>
                )}
                {/* Overlay actions au hover */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                  <Button
                    variant="secondary"
                    size="icon"
                    className="h-9 w-9"
                    onClick={() => openEdit(item)}
                    title="Modifier"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="destructive"
                    size="icon"
                    className="h-9 w-9"
                    onClick={() => openDelete(item)}
                    title="Supprimer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <CardContent className="p-3 space-y-2">
                <p className="font-medium text-sm truncate" title={item.titre}>
                  {item.titre}
                </p>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {item.categorie && (
                      <Badge variant="secondary" className="text-xs">
                        {item.categorie}
                      </Badge>
                    )}
                    <Badge variant={item.actif ? 'default' : 'outline'} className="text-xs">
                      {item.actif ? 'Actif' : 'Inactif'}
                    </Badge>
                  </div>
                  <span className="text-xs text-muted-foreground">#{item.ordre}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Dialog creation/modification */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              {editingItem ? 'Modifier l\'image' : 'Ajouter une image'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="titre">Titre</Label>
              <Input id="titre" {...register('titre')} placeholder="Titre de l'image" />
              {errors.titre && <p className="text-sm text-red-500">{errors.titre.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                {...register('description')}
                placeholder="Description de l'image"
                rows={3}
              />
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
                <Label htmlFor="ordre">Ordre</Label>
                <Input id="ordre" type="number" {...register('ordre')} placeholder="0" />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="actif"
                checked={actifValue}
                onChange={(e) => setValue('actif', e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
              />
              <Label htmlFor="actif" className="cursor-pointer">Actif</Label>
            </div>

            {/* Image upload */}
            <div className="space-y-2">
              <Label>Image</Label>
              {editingItem?.imageUrl && !selectedFile && (
                <div className="mb-2 w-32 h-32 border rounded-lg overflow-hidden bg-gray-50">
                  <img
                    src={`http://localhost:3000/${editingItem.imageUrl}`}
                    alt={editingItem.titre}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              {selectedFile && (
                <div className="mb-2 w-32 h-32 border rounded-lg overflow-hidden bg-gray-50">
                  <img
                    src={URL.createObjectURL(selectedFile)}
                    alt="Apercu"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0] || null;
                  if (file && file.size > 5 * 1024 * 1024) {
                    toast.error('Le fichier ne doit pas depasser 5 Mo');
                    return;
                  }
                  setSelectedFile(file);
                }}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm file:border-0 file:bg-transparent file:text-sm file:font-medium"
              />
              <p className="text-xs text-muted-foreground">
                Formats acceptes : JPG, PNG, GIF, WebP. Max 5 Mo.
              </p>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeDialog} disabled={isSaving}>
                Annuler
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {editingItem ? 'Modifier' : 'Ajouter'}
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
        description="Etes-vous sur de vouloir supprimer cette image de la galerie ? Cette action est irreversible."
      />
    </div>
  );
}
