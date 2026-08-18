'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { Etudiant, Region, Departement, Examen, EtatSante } from '@/types';
import DeleteDialog from '@/components/shared/DeleteDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Users, Loader2, Plus, Save, X, Trash2, Search, Printer } from 'lucide-react';

const schema = z.object({
  matricule: z.string().min(1, 'Le matricule est requis'),
  nom: z.string().min(1, 'Le nom est requis'),
  prenom: z.string().min(1, 'Le prenom est requis'),
  sexe: z.string().min(1, 'Le sexe est requis'),
  dateNaissance: z.string().optional(),
  lieuNaissance: z.string().optional(),
  domicile: z.string().optional(),
  telephone: z.string().optional(),
  langueVivante: z.string().optional(),
  pays: z.string().optional(),
  email: z.string().optional(),
  activiteProfessionnelle: z.string().optional(),
  entreprise: z.string().optional(),
  mention: z.string().optional(),
  numeroDiplome: z.string().optional(),
  session: z.string().optional(),
  dernierEtablissement: z.string().optional(),
  anneeObtentionDiplome: z.string().optional(),
  nomPere: z.string().optional(),
  telPere: z.string().optional(),
  nomMere: z.string().optional(),
  telMere: z.string().optional(),
  nomPersonneContact: z.string().optional(),
  telPersonneContact: z.string().optional(),
  regionOrigineId: z.string().optional(),
  departementOrigineId: z.string().optional(),
  examenId: z.string().optional(),
  etatSanteId: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function EtudiantsPage() {
  const queryClient = useQueryClient();
  const [editingItem, setEditingItem] = useState<Etudiant | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingItem, setDeletingItem] = useState<Etudiant | null>(null);
  const [selectedRowId, setSelectedRowId] = useState<number | null>(null);

  // Search state
  const [searchNom, setSearchNom] = useState('');
  const [searchNomPere, setSearchNomPere] = useState('');
  const [searchDateNaissance, setSearchDateNaissance] = useState('');
  const [searchNomMere, setSearchNomMere] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const defaultValues: FormData = {
    matricule: '', nom: '', prenom: '', sexe: '', dateNaissance: '',
    lieuNaissance: '', domicile: '', telephone: '', langueVivante: '',
    pays: 'CAMEROUN', email: '', activiteProfessionnelle: 'NON', entreprise: '',
    mention: '', numeroDiplome: '', session: '', dernierEtablissement: '',
    anneeObtentionDiplome: '', nomPere: '', telPere: '', nomMere: '', telMere: '',
    nomPersonneContact: '', telPersonneContact: '', regionOrigineId: '',
    departementOrigineId: '', examenId: '', etatSanteId: '',
  };

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues,
  });

  const { data: etudiants = [], isLoading } = useQuery({
    queryKey: ['etudiants', searchQuery],
    queryFn: async () => {
      const url = searchQuery
        ? `/etudiants/search?q=${encodeURIComponent(searchQuery)}`
        : '/etudiants';
      const res = await api.get(url);
      return res.data as Etudiant[];
    },
  });

  const { data: regions = [] } = useQuery({
    queryKey: ['regions'],
    queryFn: async () => {
      const res = await api.get('/regions');
      return res.data as Region[];
    },
  });

  const { data: departements = [] } = useQuery({
    queryKey: ['departements'],
    queryFn: async () => {
      const res = await api.get('/departements');
      return res.data as Departement[];
    },
  });

  const { data: examens = [] } = useQuery({
    queryKey: ['examens'],
    queryFn: async () => {
      const res = await api.get('/examens');
      return res.data as Examen[];
    },
  });

  const { data: etatsSante = [] } = useQuery({
    queryKey: ['etats-sante'],
    queryFn: async () => {
      const res = await api.get('/etats-sante');
      return res.data as EtatSante[];
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: FormData) =>
      api.post('/etudiants', {
        ...data,
        activiteProfessionnelle: data.activiteProfessionnelle === 'OUI',
        regionOrigineId: data.regionOrigineId ? Number(data.regionOrigineId) : undefined,
        departementOrigineId: data.departementOrigineId ? Number(data.departementOrigineId) : undefined,
        examenId: data.examenId ? Number(data.examenId) : undefined,
        etatSanteId: data.etatSanteId ? Number(data.etatSanteId) : undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['etudiants'] });
      toast.success('Etudiant cree avec succes');
      handleNouveau();
    },
    onError: () => toast.error('Erreur lors de la creation'),
  });

  const updateMutation = useMutation({
    mutationFn: (data: FormData) =>
      api.put(`/etudiants/${editingItem?.id}`, {
        ...data,
        activiteProfessionnelle: data.activiteProfessionnelle === 'OUI',
        regionOrigineId: data.regionOrigineId ? Number(data.regionOrigineId) : undefined,
        departementOrigineId: data.departementOrigineId ? Number(data.departementOrigineId) : undefined,
        examenId: data.examenId ? Number(data.examenId) : undefined,
        etatSanteId: data.etatSanteId ? Number(data.etatSanteId) : undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['etudiants'] });
      toast.success('Etudiant modifie avec succes');
      handleNouveau();
    },
    onError: () => toast.error('Erreur lors de la modification'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/etudiants/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['etudiants'] });
      toast.success('Etudiant supprime avec succes');
      setDeleteDialogOpen(false);
      setDeletingItem(null);
      handleNouveau();
    },
    onError: () => toast.error('Erreur lors de la suppression'),
  });

  const handleNouveau = () => {
    setEditingItem(null);
    setSelectedRowId(null);
    reset(defaultValues);
  };

  const handleSelectRow = (item: Etudiant) => {
    setSelectedRowId(item.id);
    setEditingItem(item);
    reset({
      matricule: item.matricule,
      nom: item.nom,
      prenom: item.prenom,
      sexe: item.sexe,
      dateNaissance: item.dateNaissance ? item.dateNaissance.substring(0, 10) : '',
      lieuNaissance: item.lieuNaissance || '',
      domicile: item.domicile || '',
      telephone: item.telephone || '',
      langueVivante: item.langueVivante || '',
      pays: item.pays || 'CAMEROUN',
      email: item.email || '',
      activiteProfessionnelle: item.activiteProfessionnelle ? 'OUI' : 'NON',
      entreprise: item.entreprise || '',
      mention: item.mention || '',
      numeroDiplome: item.numeroDiplome || '',
      session: item.session || '',
      dernierEtablissement: item.dernierEtablissement || '',
      anneeObtentionDiplome: item.anneeObtentionDiplome || '',
      nomPere: item.nomPere || '',
      telPere: item.telPere || '',
      nomMere: item.nomMere || '',
      telMere: item.telMere || '',
      nomPersonneContact: item.nomPersonneContact || '',
      telPersonneContact: item.telPersonneContact || '',
      regionOrigineId: String(item.regionOrigine?.id || ''),
      departementOrigineId: String(item.departementOrigine?.id || ''),
      examenId: String(item.examen?.id || ''),
      etatSanteId: String(item.etatSante?.id || ''),
    });
  };

  const handleSupprimer = () => {
    if (editingItem) {
      setDeletingItem(editingItem);
      setDeleteDialogOpen(true);
    } else {
      toast.error('Veuillez selectionner un etudiant a supprimer');
    }
  };

  const handleSearch = () => {
    const parts = [searchNom, searchNomPere, searchNomMere, searchDateNaissance].filter(Boolean);
    setSearchQuery(parts.join(' '));
  };

  const onSubmit = (data: FormData) => {
    if (editingItem) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;
  const LBL = 'text-xs w-36 shrink-0 text-right';

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Users className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Etudiants</h1>
          <p className="text-sm text-muted-foreground">Gestion des etudiants</p>
        </div>
      </div>

      {/* Main content: form + search side by side */}
      <div className="flex gap-4">
        {/* Left: Identification etudiant */}
        <Card className="flex-1">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Identification etudiant</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-2">
              {/* Matricule + Nom + Prenom */}
              <div className="flex items-center gap-3">
                <Label className={LBL}>Matricule :</Label>
                <Input {...register('matricule')} className="h-7 w-32 text-xs" />
                <Label className="text-xs w-12 shrink-0 text-right">Nom :</Label>
                <Input {...register('nom')} className="h-7 flex-1 text-xs" />
                <Label className="text-xs w-16 shrink-0 text-right">Prenom :</Label>
                <Input {...register('prenom')} className="h-7 flex-1 text-xs" />
              </div>
              {(errors.matricule || errors.nom || errors.prenom) && (
                <p className="text-xs text-red-500 ml-[148px]">
                  {errors.matricule?.message || errors.nom?.message || errors.prenom?.message}
                </p>
              )}

              {/* Sexe + Date naissance + Lieu naissance */}
              <div className="flex items-center gap-3">
                <Label className={LBL}>Sexe :</Label>
                <Controller
                  name="sexe"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className="h-7 w-28 text-xs">
                        <SelectValue placeholder="Sexe" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="MASCULIN">MASCULIN</SelectItem>
                        <SelectItem value="FEMININ">FEMININ</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
                <Label className="text-xs w-16 shrink-0 text-right">Ne(e) le :</Label>
                <Input type="date" {...register('dateNaissance')} className="h-7 w-36 text-xs" />
                <Label className="text-xs w-6 shrink-0 text-right">a :</Label>
                <Input {...register('lieuNaissance')} className="h-7 flex-1 text-xs" />
              </div>
              {errors.sexe && <p className="text-xs text-red-500 ml-[148px]">{errors.sexe.message}</p>}

              {/* Region + Departement */}
              <div className="flex items-center gap-3">
                <Label className={LBL}>Region d&apos;origine :</Label>
                <Controller
                  name="regionOrigineId"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className="h-7 flex-1 text-xs">
                        <SelectValue placeholder="Selectionner..." />
                      </SelectTrigger>
                      <SelectContent>
                        {regions.map((r) => (
                          <SelectItem key={r.id} value={String(r.id)}>{r.nom}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <Label className="text-xs w-36 shrink-0 text-right">Departement d&apos;origine :</Label>
                <Controller
                  name="departementOrigineId"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className="h-7 flex-1 text-xs">
                        <SelectValue placeholder="Selectionner..." />
                      </SelectTrigger>
                      <SelectContent>
                        {departements.map((d) => (
                          <SelectItem key={d.id} value={String(d.id)}>{d.nom}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              {/* Domicile + Telephone */}
              <div className="flex items-center gap-3">
                <Label className={LBL}>Domicilie a :</Label>
                <Input {...register('domicile')} className="h-7 flex-1 text-xs" />
                <Label className="text-xs w-20 shrink-0 text-right">Telephone :</Label>
                <Input {...register('telephone')} className="h-7 w-40 text-xs" />
              </div>

              {/* Langue vivante */}
              <div className="flex items-center gap-3">
                <Label className={LBL}>Langue vivante :</Label>
                <Controller
                  name="langueVivante"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className="h-7 w-36 text-xs">
                        <SelectValue placeholder="Selectionner" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="FRANCAIS">FRANCAIS</SelectItem>
                        <SelectItem value="ANGLAIS">ANGLAIS</SelectItem>
                        <SelectItem value="BILINGUE">BILINGUE</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              {/* Pays + Email + Activite + Entreprise */}
              <div className="flex items-center gap-3">
                <Label className={LBL}>Pays :</Label>
                <Input {...register('pays')} className="h-7 w-32 text-xs" />
                <Label className="text-xs w-12 shrink-0 text-right">Email :</Label>
                <Input {...register('email')} className="h-7 flex-1 text-xs" />
                <Label className="text-xs w-20 shrink-0 text-right">Activite pro :</Label>
                <Controller
                  name="activiteProfessionnelle"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className="h-7 w-20 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="OUI">OUI</SelectItem>
                        <SelectItem value="NON">NON</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
                <Label className="text-xs w-20 shrink-0 text-right">Entreprise :</Label>
                <Input {...register('entreprise')} className="h-7 w-32 text-xs" />
              </div>

              {/* Diplome + Mention + N Diplome + Session */}
              <div className="flex items-center gap-3">
                <Label className={LBL}>Diplome :</Label>
                <Controller
                  name="examenId"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className="h-7 w-40 text-xs">
                        <SelectValue placeholder="Selectionner" />
                      </SelectTrigger>
                      <SelectContent>
                        {examens.map((e) => (
                          <SelectItem key={e.id} value={String(e.id)}>{e.libelle}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <Label className="text-xs w-16 shrink-0 text-right">Mention :</Label>
                <Controller
                  name="mention"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className="h-7 w-32 text-xs">
                        <SelectValue placeholder="Mention" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PASSABLE">PASSABLE</SelectItem>
                        <SelectItem value="ASSEZ BIEN">ASSEZ BIEN</SelectItem>
                        <SelectItem value="BIEN">BIEN</SelectItem>
                        <SelectItem value="TRES BIEN">TRES BIEN</SelectItem>
                        <SelectItem value="EXCELLENT">EXCELLENT</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
                <Label className="text-xs w-20 shrink-0 text-right">N. Diplome :</Label>
                <Input {...register('numeroDiplome')} className="h-7 w-28 text-xs" />
                <Label className="text-xs w-16 shrink-0 text-right">Session :</Label>
                <Input {...register('session')} className="h-7 w-24 text-xs" />
              </div>

              {/* Dernier etablissement + Annee obtention + Etat sante */}
              <div className="flex items-center gap-3">
                <Label className={LBL}>Dernier etablissement :</Label>
                <Input {...register('dernierEtablissement')} className="h-7 flex-1 text-xs" />
                <Label className="text-xs w-24 shrink-0 text-right">Annee obtention :</Label>
                <Input {...register('anneeObtentionDiplome')} className="h-7 w-20 text-xs" />
                <Label className="text-xs w-28 shrink-0 text-right">Etat de sante :</Label>
                <Controller
                  name="etatSanteId"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className="h-7 w-40 text-xs">
                        <SelectValue placeholder="Selectionner" />
                      </SelectTrigger>
                      <SelectContent>
                        {etatsSante.map((es) => (
                          <SelectItem key={es.id} value={String(es.id)}>{es.libelle}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Right: Search panel */}
        <Card className="w-72 shrink-0">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Rechercher un etudiant</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="space-y-1">
              <Label className="text-xs">Nom etudiant</Label>
              <Input
                value={searchNom}
                onChange={(e) => setSearchNom(e.target.value)}
                className="h-7 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Nom pere</Label>
              <Input
                value={searchNomPere}
                onChange={(e) => setSearchNomPere(e.target.value)}
                className="h-7 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Date naissance</Label>
              <Input
                type="date"
                value={searchDateNaissance}
                onChange={(e) => setSearchDateNaissance(e.target.value)}
                className="h-7 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Nom mere</Label>
              <Input
                value={searchNomMere}
                onChange={(e) => setSearchNomMere(e.target.value)}
                className="h-7 text-xs"
              />
            </div>
            <Button size="sm" className="w-full mt-2" onClick={handleSearch}>
              <Search className="mr-1 h-4 w-4" />
              Rechercher
            </Button>
            {searchQuery && (
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => {
                  setSearchNom('');
                  setSearchNomPere('');
                  setSearchDateNaissance('');
                  setSearchNomMere('');
                  setSearchQuery('');
                }}
              >
                Effacer
              </Button>
            )}
            <Button variant="outline" size="sm" className="w-full">
              <Printer className="mr-1 h-4 w-4" />
              Imprimer la fiche etudiant
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Identification Parent */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Identification Parent</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {/* Nom pere + Nom mere */}
            <div className="flex items-center gap-3">
              <Label className={LBL}>Nom du pere :</Label>
              <Input {...register('nomPere')} className="h-7 flex-1 text-xs" />
              <Label className="text-xs w-28 shrink-0 text-right">Nom de la mere :</Label>
              <Input {...register('nomMere')} className="h-7 flex-1 text-xs" />
            </div>
            {/* Tel pere + Tel mere */}
            <div className="flex items-center gap-3">
              <Label className={LBL}>Tel pere :</Label>
              <Input {...register('telPere')} className="h-7 w-40 text-xs" />
              <Label className="text-xs w-28 shrink-0 text-right">Tel mere :</Label>
              <Input {...register('telMere')} className="h-7 w-40 text-xs" />
            </div>
            {/* Personne contact */}
            <div className="flex items-center gap-3">
              <Label className={LBL}>Nom personne a contacter :</Label>
              <Input {...register('nomPersonneContact')} className="h-7 flex-1 text-xs" />
              <Label className="text-xs w-36 shrink-0 text-right">Tel personne a contacter :</Label>
              <Input {...register('telPersonneContact')} className="h-7 w-40 text-xs" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <div className="max-h-[280px] overflow-y-auto">
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
                <span className="ml-2 text-sm text-muted-foreground">Chargement...</span>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="font-semibold text-xs">Matricule</TableHead>
                    <TableHead className="font-semibold text-xs">Nom</TableHead>
                    <TableHead className="font-semibold text-xs">Prenom</TableHead>
                    <TableHead className="font-semibold text-xs">Sexe</TableHead>
                    <TableHead className="font-semibold text-xs">Date Naissance</TableHead>
                    <TableHead className="font-semibold text-xs">Lieu naissance</TableHead>
                    <TableHead className="font-semibold text-xs">Nom pere</TableHead>
                    <TableHead className="font-semibold text-xs">Nom mere</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {etudiants.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-6 text-muted-foreground text-sm">
                        Aucun etudiant trouve.
                      </TableCell>
                    </TableRow>
                  ) : (
                    etudiants.map((item) => (
                      <TableRow
                        key={item.id}
                        className={`cursor-pointer text-xs ${
                          selectedRowId === item.id ? 'bg-blue-600 text-white hover:bg-blue-600' : 'hover:bg-blue-50'
                        }`}
                        onClick={() => handleSelectRow(item)}
                      >
                        <TableCell>{item.matricule}</TableCell>
                        <TableCell>{item.nom}</TableCell>
                        <TableCell>{item.prenom}</TableCell>
                        <TableCell>{item.sexe}</TableCell>
                        <TableCell>
                          {item.dateNaissance ? new Date(item.dateNaissance).toLocaleDateString('fr-FR') : '-'}
                        </TableCell>
                        <TableCell>{item.lieuNaissance || '-'}</TableCell>
                        <TableCell>{item.nomPere || '-'}</TableCell>
                        <TableCell>{item.nomMere || '-'}</TableCell>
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
