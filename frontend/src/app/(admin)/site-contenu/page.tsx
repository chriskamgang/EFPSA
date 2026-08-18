'use client';

import React, { useState, useMemo } from 'react';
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
import { Plus, Loader2, FileText } from 'lucide-react';

const PAGES = [
  { value: 'accueil', label: 'Accueil' },
  { value: 'a-propos', label: 'A propos' },
  { value: 'contact', label: 'Contact' },
  { value: 'formations', label: 'Formations' },
  { value: 'galerie', label: 'Galerie' },
];

const TYPES = [
  { value: 'text', label: 'Texte' },
  { value: 'html', label: 'HTML' },
  { value: 'image', label: 'Image' },
  { value: 'link', label: 'Lien' },
];

interface SiteContent {
  id: number;
  pageKey: string;
  sectionKey: string;
  contenu: string;
  type: string;
  updatedAt: string;
}

const schema = z.object({
  pageKey: z.string().min(1, 'Page requise'),
  sectionKey: z.string().min(1, 'Section requise'),
  contenu: z.string().min(1, 'Contenu requis'),
  type: z.string().default('text'),
});

type FormData = z.infer<typeof schema>;

export default function SiteContenuPage() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SiteContent | null>(null);
  const [deletingItem, setDeletingItem] = useState<SiteContent | null>(null);
  const [activeFilter, setActiveFilter] = useState<string>('tous');

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const { data: contenus = [], isLoading } = useQuery({
    queryKey: ['site-content'],
    queryFn: async () => {
      const res = await api.get('/site-content');
      return res.data as SiteContent[];
    },
  });

  const filteredContenus = useMemo(() => {
    if (activeFilter === 'tous') return contenus;
    return contenus.filter((c) => c.pageKey === activeFilter);
  }, [contenus, activeFilter]);

  const createMutation = useMutation({
    mutationFn: (data: FormData) => api.post('/site-content', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['site-content'] });
      toast.success('Contenu cree avec succes');
      closeDialog();
    },
    onError: () => toast.error('Erreur lors de la creation'),
  });

  const updateMutation = useMutation({
    mutationFn: (data: FormData) => api.put(`/site-content/${editingItem?.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['site-content'] });
      toast.success('Contenu modifie avec succes');
      closeDialog();
    },
    onError: () => toast.error('Erreur lors de la modification'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/site-content/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['site-content'] });
      toast.success('Contenu supprime avec succes');
      setDeleteDialogOpen(false);
      setDeletingItem(null);
    },
    onError: () => toast.error('Erreur lors de la suppression'),
  });

  const openCreate = () => {
    setEditingItem(null);
    reset({ pageKey: '', sectionKey: '', contenu: '', type: 'text' });
    setDialogOpen(true);
  };

  const openEdit = (item: SiteContent) => {
    setEditingItem(item);
    reset({
      pageKey: item.pageKey,
      sectionKey: item.sectionKey,
      contenu: item.contenu,
      type: item.type || 'text',
    });
    setDialogOpen(true);
  };

  const openDelete = (item: SiteContent) => {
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

  const getPageLabel = (key: string) => {
    return PAGES.find((p) => p.value === key)?.label || key;
  };

  const columns: Column<SiteContent>[] = [
    {
      key: 'pageKey',
      label: 'Page',
      render: (item) => (
        <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
          {getPageLabel(item.pageKey)}
        </span>
      ),
    },
    { key: 'sectionKey', label: 'Section' },
    {
      key: 'contenu',
      label: 'Contenu',
      render: (item) => (
        <span className="max-w-[300px] truncate block" title={item.contenu}>
          {item.contenu.length > 80 ? `${item.contenu.substring(0, 80)}...` : item.contenu}
        </span>
      ),
    },
    {
      key: 'type',
      label: 'Type',
      render: (item) => (
        <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700">
          {item.type}
        </span>
      ),
    },
    {
      key: 'updatedAt',
      label: 'Derniere modification',
      render: (item) =>
        item.updatedAt ? new Date(item.updatedAt).toLocaleDateString('fr-FR', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }) : '-',
    },
  ];

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <FileText className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Contenu du site</h1>
            <p className="text-sm text-muted-foreground">Gestion du contenu des pages du site web</p>
          </div>
        </div>
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Nouveau contenu
        </Button>
      </div>

      {/* Filtre par page - pills */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setActiveFilter('tous')}
          className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
            activeFilter === 'tous'
              ? 'bg-primary text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Tous ({contenus.length})
        </button>
        {PAGES.map((page) => {
          const count = contenus.filter((c) => c.pageKey === page.value).length;
          return (
            <button
              key={page.value}
              onClick={() => setActiveFilter(page.value)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                activeFilter === page.value
                  ? 'bg-primary text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {page.label} ({count})
            </button>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {activeFilter === 'tous'
              ? `Tous les contenus (${filteredContenus.length})`
              : `Contenus - ${getPageLabel(activeFilter)} (${filteredContenus.length})`}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={filteredContenus}
            loading={isLoading}
            onEdit={openEdit}
            onDelete={openDelete}
          />
        </CardContent>
      </Card>

      {/* Dialog creation/modification */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingItem ? 'Modifier le contenu' : 'Nouveau contenu'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="pageKey">Page</Label>
                <select
                  id="pageKey"
                  {...register('pageKey')}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  <option value="">-- Selectionner une page --</option>
                  {PAGES.map((page) => (
                    <option key={page.value} value={page.value}>
                      {page.label}
                    </option>
                  ))}
                </select>
                {errors.pageKey && <p className="text-sm text-red-500">{errors.pageKey.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="sectionKey">Section</Label>
                <Input id="sectionKey" {...register('sectionKey')} placeholder="Ex: hero-titre" />
                {errors.sectionKey && <p className="text-sm text-red-500">{errors.sectionKey.message}</p>}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="type">Type</Label>
              <select
                id="type"
                {...register('type')}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                {TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="contenu">Contenu</Label>
              <textarea
                id="contenu"
                {...register('contenu')}
                rows={5}
                placeholder="Saisissez le contenu ici..."
                className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring resize-y"
              />
              {errors.contenu && <p className="text-sm text-red-500">{errors.contenu.message}</p>}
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
