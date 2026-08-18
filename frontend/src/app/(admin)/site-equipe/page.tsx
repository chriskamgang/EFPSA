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
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Loader2, Users, Upload } from 'lucide-react';

interface TeamMember {
  id: number;
  nom: string;
  prenom: string;
  titre: string;
  bio?: string;
  photoUrl?: string;
  ordre: number;
  actif: boolean;
  createdAt: string;
  updatedAt: string;
}

const schema = z.object({
  nom: z.string().min(1, 'Nom requis'),
  prenom: z.string().min(1, 'Prenom requis'),
  titre: z.string().min(1, 'Titre requis'),
  bio: z.string().optional(),
  ordre: z.coerce.number().default(0),
  actif: z.boolean().default(true),
});

type FormData = z.infer<typeof schema>;

export default function SiteEquipePage() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<TeamMember | null>(null);
  const [deletingItem, setDeletingItem] = useState<TeamMember | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { actif: true, ordre: 0 },
  });

  const actifValue = watch('actif');

  const { data: members = [], isLoading } = useQuery({
    queryKey: ['site-team'],
    queryFn: async () => {
      const res = await api.get('/site-team/all');
      return res.data as TeamMember[];
    },
  });

  const uploadPhoto = async (memberId: number, file: File) => {
    const formData = new FormData();
    formData.append('photo', file);
    await api.post(`/site-team/${memberId}/photo`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  };

  const createMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const res = await api.post('/site-team', data);
      const newMember = res.data as TeamMember;
      if (photoFile) {
        setUploadingPhoto(true);
        try {
          await uploadPhoto(newMember.id, photoFile);
        } catch {
          toast.error('Membre cree mais erreur lors du chargement de la photo');
        } finally {
          setUploadingPhoto(false);
        }
      }
      return newMember;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['site-team'] });
      toast.success('Membre cree avec succes');
      closeDialog();
    },
    onError: () => toast.error('Erreur lors de la creation'),
  });

  const updateMutation = useMutation({
    mutationFn: async (data: FormData) => {
      await api.put(`/site-team/${editingItem?.id}`, data);
      if (photoFile && editingItem) {
        setUploadingPhoto(true);
        try {
          await uploadPhoto(editingItem.id, photoFile);
        } catch {
          toast.error('Infos mises a jour mais erreur lors du chargement de la photo');
        } finally {
          setUploadingPhoto(false);
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['site-team'] });
      toast.success('Membre modifie avec succes');
      closeDialog();
    },
    onError: () => toast.error('Erreur lors de la modification'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/site-team/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['site-team'] });
      toast.success('Membre supprime avec succes');
      setDeleteDialogOpen(false);
      setDeletingItem(null);
    },
    onError: () => toast.error('Erreur lors de la suppression'),
  });

  const openCreate = () => {
    setEditingItem(null);
    setPhotoFile(null);
    setPhotoPreview(null);
    reset({ nom: '', prenom: '', titre: '', bio: '', ordre: 0, actif: true });
    setDialogOpen(true);
  };

  const openEdit = (item: TeamMember) => {
    setEditingItem(item);
    setPhotoFile(null);
    setPhotoPreview(null);
    reset({
      nom: item.nom,
      prenom: item.prenom,
      titre: item.titre,
      bio: item.bio || '',
      ordre: item.ordre,
      actif: item.actif,
    });
    setDialogOpen(true);
  };

  const openDelete = (item: TeamMember) => {
    setDeletingItem(item);
    setDeleteDialogOpen(true);
  };

  const closeDialog = () => {
    setDialogOpen(false);
    setEditingItem(null);
    setPhotoFile(null);
    setPhotoPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    reset();
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Le fichier ne doit pas depasser 5 Mo');
      return;
    }

    setPhotoFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setPhotoPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const onSubmit = (data: FormData) => {
    if (editingItem) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const getInitials = (nom: string, prenom: string) => {
    return `${prenom.charAt(0)}${nom.charAt(0)}`.toUpperCase();
  };

  const columns: Column<TeamMember>[] = [
    {
      key: 'photo',
      label: 'Photo',
      render: (item) => (
        <div className="flex items-center justify-center">
          {item.photoUrl ? (
            <img
              src={`http://localhost:3000/${item.photoUrl}`}
              alt={`${item.prenom} ${item.nom}`}
              className="h-10 w-10 rounded-full object-cover"
            />
          ) : (
            <div className="h-10 w-10 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-semibold">
              {getInitials(item.nom, item.prenom)}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'nomComplet',
      label: 'Nom complet',
      render: (item) => `${item.prenom} ${item.nom}`,
    },
    { key: 'titre', label: 'Titre / Poste' },
    { key: 'ordre', label: 'Ordre' },
    {
      key: 'actif',
      label: 'Statut',
      render: (item) => (
        <Badge
          variant={item.actif ? 'default' : 'secondary'}
          className={item.actif ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-400 hover:bg-gray-500 text-white'}
        >
          {item.actif ? 'Actif' : 'Inactif'}
        </Badge>
      ),
    },
  ];

  const isSaving = createMutation.isPending || updateMutation.isPending || uploadingPhoto;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Users className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Equipe du site</h1>
            <p className="text-sm text-muted-foreground">Gestion des membres de l&apos;equipe affiches sur le site</p>
          </div>
        </div>
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Nouveau membre
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Liste des membres ({members.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={members}
            loading={isLoading}
            onEdit={openEdit}
            onDelete={openDelete}
          />
        </CardContent>
      </Card>

      {/* Dialog creation/modification */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[550px]">
          <DialogHeader>
            <DialogTitle>
              {editingItem ? 'Modifier le membre' : 'Nouveau membre'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Photo section */}
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-full overflow-hidden bg-gray-100 flex items-center justify-center flex-shrink-0">
                {photoPreview ? (
                  <img src={photoPreview} alt="Preview" className="h-full w-full object-cover" />
                ) : editingItem?.photoUrl ? (
                  <img
                    src={`http://localhost:3000/${editingItem.photoUrl}`}
                    alt="Photo actuelle"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Users className="h-8 w-8 text-gray-400" />
                )}
              </div>
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  {editingItem?.photoUrl || photoPreview ? 'Changer la photo' : 'Ajouter une photo'}
                </Button>
                <p className="text-xs text-muted-foreground mt-1">JPG, PNG. Max 5 Mo.</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="prenom">Prenom</Label>
                <Input id="prenom" {...register('prenom')} placeholder="Prenom" />
                {errors.prenom && <p className="text-sm text-red-500">{errors.prenom.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="nom">Nom</Label>
                <Input id="nom" {...register('nom')} placeholder="Nom" />
                {errors.nom && <p className="text-sm text-red-500">{errors.nom.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="titre">Titre / Poste</Label>
                <Input id="titre" {...register('titre')} placeholder="Ex: Directeur" />
                {errors.titre && <p className="text-sm text-red-500">{errors.titre.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="ordre">Ordre d&apos;affichage</Label>
                <Input id="ordre" type="number" {...register('ordre')} placeholder="0" />
                {errors.ordre && <p className="text-sm text-red-500">{errors.ordre.message}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bio">Biographie</Label>
              <Textarea id="bio" {...register('bio')} placeholder="Courte biographie du membre..." rows={3} />
            </div>

            <div className="flex items-center gap-2">
              <input
                id="actif"
                type="checkbox"
                checked={actifValue}
                onChange={(e) => setValue('actif', e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
              />
              <Label htmlFor="actif" className="cursor-pointer">Membre actif (visible sur le site)</Label>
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
        description={
          deletingItem
            ? `Etes-vous sur de vouloir supprimer ${deletingItem.prenom} ${deletingItem.nom} de l'equipe ? Cette action est irreversible.`
            : undefined
        }
      />
    </div>
  );
}
