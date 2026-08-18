'use client';

import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { TrancheScolarite, AnneeAcademique, CycleSpecialite, Specialite } from '@/types';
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
import { Loader2, CreditCard, Plus, Save, X, Trash2, Filter } from 'lucide-react';
import DeleteDialog from '@/components/shared/DeleteDialog';

const NIVEAUX = ['1', '2', '3'];
const PERIODES = ['COURS DU JOUR', 'FI'];
const TRANCHES = ['TRANCHE SCOLARITE 1', 'TRANCHE SCOLARITE 2', 'TRANCHE SCOLARITE 3'];

const formatMontant = (montant: number) => {
  return new Intl.NumberFormat('fr-FR').format(montant);
};

const schema = z.object({
  specialiteId: z.string().min(1, 'La specialite est requise'),
  niveau: z.string().min(1, 'Le niveau est requis'),
  periode: z.string().min(1, 'La periode est requise'),
  tranche: z.string().min(1, 'La tranche est requise'),
  dateLimite: z.string().min(1, "La date d'echeance est requise"),
  montant: z.string().min(1, 'Le montant est requis'),
  pourcentage: z.string().optional(),
  anneeAcademiqueId: z.string().min(1, "L'annee academique est requise"),
});

type FormData = z.infer<typeof schema>;

export default function TranchesScolaritePage() {
  const queryClient = useQueryClient();
  const [editingItem, setEditingItem] = useState<TrancheScolarite | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingItem, setDeletingItem] = useState<TrancheScolarite | null>(null);
  const [selectedRowId, setSelectedRowId] = useState<number | null>(null);

  // Filter state
  const [filterSpecialiteId, setFilterSpecialiteId] = useState('');
  const [filterNiveau, setFilterNiveau] = useState('');
  const [filterPeriode, setFilterPeriode] = useState('');
  const [appliedFilters, setAppliedFilters] = useState<{
    specialiteId: string;
    niveau: string;
    periode: string;
  }>({ specialiteId: '', niveau: '', periode: '' });

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      specialiteId: '',
      niveau: '',
      periode: '',
      tranche: '',
      dateLimite: '',
      montant: '',
      pourcentage: '0',
      anneeAcademiqueId: '',
    },
  });

  const { data: tranches = [], isLoading } = useQuery({
    queryKey: ['tranches-scolarite'],
    queryFn: async () => {
      const res = await api.get('/tranches-scolarite');
      return res.data as TrancheScolarite[];
    },
  });

  const { data: anneesAcademiques = [] } = useQuery({
    queryKey: ['annees-academiques'],
    queryFn: async () => {
      const res = await api.get('/annees-academiques');
      return res.data as AnneeAcademique[];
    },
  });

  const { data: specialites = [] } = useQuery({
    queryKey: ['specialites'],
    queryFn: async () => {
      const res = await api.get('/specialites');
      return res.data as Specialite[];
    },
  });

  const { data: cycleSpecialites = [] } = useQuery({
    queryKey: ['cycle-specialites'],
    queryFn: async () => {
      const res = await api.get('/cycle-specialites');
      return res.data as CycleSpecialite[];
    },
  });

  // Client-side filtering
  const filteredTranches = useMemo(() => {
    let result = tranches;
    if (appliedFilters.specialiteId) {
      result = result.filter(
        (t) => t.cycleSpecialite?.specialiteId === Number(appliedFilters.specialiteId)
      );
    }
    if (appliedFilters.niveau) {
      result = result.filter((t) => {
        const cycleLibelle = t.cycleSpecialite?.cycle?.libelle || '';
        return cycleLibelle.includes(appliedFilters.niveau);
      });
    }
    if (appliedFilters.periode) {
      result = result.filter((t) => {
        const cycleLibelle = (t.cycleSpecialite?.cycle?.libelle || '').toUpperCase();
        return cycleLibelle.includes(appliedFilters.periode.toUpperCase());
      });
    }
    return result;
  }, [tranches, appliedFilters]);

  const handleApplyFilters = () => {
    setAppliedFilters({
      specialiteId: filterSpecialiteId,
      niveau: filterNiveau,
      periode: filterPeriode,
    });
  };

  const findCycleSpecialiteId = (specialiteId: string): number | null => {
    const match = cycleSpecialites.find((cs) => cs.specialiteId === Number(specialiteId));
    return match ? match.id : null;
  };

  const createMutation = useMutation({
    mutationFn: (data: FormData) => {
      const cycleSpecialiteId = findCycleSpecialiteId(data.specialiteId);
      if (!cycleSpecialiteId) {
        throw new Error('Aucun cycle-specialite correspondant trouve pour cette specialite');
      }
      return api.post('/tranches-scolarite', {
        libelle: data.tranche,
        pourcentage: Number(data.pourcentage) || 0,
        dateLimite: data.dateLimite,
        montant: Number(data.montant),
        anneeAcademiqueId: Number(data.anneeAcademiqueId),
        cycleSpecialiteId,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tranches-scolarite'] });
      toast.success('Tranche creee avec succes');
      handleNouveau();
    },
    onError: (error: Error) => toast.error(error.message || 'Erreur lors de la creation'),
  });

  const updateMutation = useMutation({
    mutationFn: (data: FormData) => {
      const cycleSpecialiteId = findCycleSpecialiteId(data.specialiteId);
      if (!cycleSpecialiteId) {
        throw new Error('Aucun cycle-specialite correspondant trouve');
      }
      return api.put(`/tranches-scolarite/${editingItem?.id}`, {
        libelle: data.tranche,
        pourcentage: Number(data.pourcentage) || 0,
        dateLimite: data.dateLimite,
        montant: Number(data.montant),
        anneeAcademiqueId: Number(data.anneeAcademiqueId),
        cycleSpecialiteId,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tranches-scolarite'] });
      toast.success('Tranche modifiee avec succes');
      handleNouveau();
    },
    onError: (error: Error) => toast.error(error.message || 'Erreur lors de la modification'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/tranches-scolarite/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tranches-scolarite'] });
      toast.success('Tranche supprimee avec succes');
      setDeleteDialogOpen(false);
      setDeletingItem(null);
      handleNouveau();
    },
    onError: () => toast.error('Erreur lors de la suppression'),
  });

  const handleNouveau = () => {
    setEditingItem(null);
    setSelectedRowId(null);
    reset({
      specialiteId: '',
      niveau: '',
      periode: '',
      tranche: '',
      dateLimite: '',
      montant: '',
      pourcentage: '0',
      anneeAcademiqueId: '',
    });
  };

  const handleSelectRow = (item: TrancheScolarite) => {
    setSelectedRowId(item.id);
    setEditingItem(item);
    const cs = item.cycleSpecialite;

    const cycleLibelle = (cs?.cycle?.libelle || '').toUpperCase();
    let niveau = '';
    for (const n of NIVEAUX) {
      if (cycleLibelle.includes(n)) { niveau = n; break; }
    }
    let periode = '';
    for (const p of PERIODES) {
      if (cycleLibelle.includes(p.toUpperCase())) { periode = p; break; }
    }

    reset({
      specialiteId: cs ? String(cs.specialiteId) : '',
      niveau,
      periode,
      tranche: item.libelle || '',
      dateLimite: item.dateLimite ? item.dateLimite.split('T')[0] : '',
      montant: String(item.montant),
      pourcentage: String(item.pourcentage),
      anneeAcademiqueId: String(item.anneeAcademiqueId),
    });
  };

  const handleSupprimer = () => {
    if (editingItem) {
      setDeletingItem(editingItem);
      setDeleteDialogOpen(true);
    } else {
      toast.error('Veuillez selectionner une tranche a supprimer');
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
        <CreditCard className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Creation des tranches de scolarite</h1>
          <p className="text-sm text-muted-foreground">Gestion des tranches de paiement par specialite</p>
        </div>
      </div>

      {/* Filter section */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Afficher les tranches de scolarite par specialite</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-end gap-4">
            <div className="space-y-1 min-w-[220px]">
              <Label className="text-xs">Specialite</Label>
              <Select value={filterSpecialiteId} onValueChange={setFilterSpecialiteId}>
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="Selectionner..." />
                </SelectTrigger>
                <SelectContent>
                  {specialites.map((s) => (
                    <SelectItem key={s.id} value={String(s.id)}>{s.libelle}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1 min-w-[120px]">
              <Label className="text-xs">Niveau</Label>
              <Select value={filterNiveau} onValueChange={setFilterNiveau}>
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="Tous" />
                </SelectTrigger>
                <SelectContent>
                  {NIVEAUX.map((n) => (
                    <SelectItem key={n} value={n}>Niveau {n}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1 min-w-[160px]">
              <Label className="text-xs">Periode</Label>
              <Select value={filterPeriode} onValueChange={setFilterPeriode}>
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="Toutes" />
                </SelectTrigger>
                <SelectContent>
                  {PERIODES.map((p) => (
                    <SelectItem key={p} value={p}>{p}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleApplyFilters} size="sm">
              <Filter className="mr-1 h-4 w-4" />
              Afficher
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Form section (inline, not modal) */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Creation des tranches</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
            {/* Code (read-only) */}
            <div className="flex items-center gap-3">
              <Label className="text-xs w-20 shrink-0">Code :</Label>
              <Input
                value={editingItem ? String(editingItem.id) : '(auto)'}
                disabled
                className="h-8 w-32 text-sm bg-gray-50"
              />
            </div>

            {/* Specialite */}
            <div className="flex items-center gap-3">
              <Label className="text-xs w-20 shrink-0">Specialite :</Label>
              <Controller
                name="specialiteId"
                control={control}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger className="h-8 flex-1">
                      <SelectValue placeholder="Selectionner une specialite" />
                    </SelectTrigger>
                    <SelectContent>
                      {specialites.map((s) => (
                        <SelectItem key={s.id} value={String(s.id)}>{s.libelle}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            {errors.specialiteId && <p className="text-xs text-red-500 ml-[92px]">{errors.specialiteId.message}</p>}

            {/* Niveau + Periode side by side */}
            <div className="flex items-center gap-3">
              <Label className="text-xs w-20 shrink-0">Niveau :</Label>
              <Controller
                name="niveau"
                control={control}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger className="h-8 w-36">
                      <SelectValue placeholder="Niveau" />
                    </SelectTrigger>
                    <SelectContent>
                      {NIVEAUX.map((n) => (
                        <SelectItem key={n} value={n}>Niveau{n}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              <Label className="text-xs w-16 shrink-0 text-right">Periode :</Label>
              <Controller
                name="periode"
                control={control}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger className="h-8 w-48">
                      <SelectValue placeholder="Periode" />
                    </SelectTrigger>
                    <SelectContent>
                      {PERIODES.map((p) => (
                        <SelectItem key={p} value={p}>{p}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            {/* Tranche + Date echeance side by side */}
            <div className="flex items-center gap-3">
              <Label className="text-xs w-20 shrink-0">Tranche :</Label>
              <Controller
                name="tranche"
                control={control}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger className="h-8 flex-1">
                      <SelectValue placeholder="Selectionner la tranche" />
                    </SelectTrigger>
                    <SelectContent>
                      {TRANCHES.map((t) => (
                        <SelectItem key={t} value={t}>{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              <Label className="text-xs shrink-0">Date echeance :</Label>
              <Input type="date" {...register('dateLimite')} className="h-8 w-40 text-sm" />
            </div>

            {/* Montant + Annee academique */}
            <div className="flex items-center gap-3">
              <Label className="text-xs w-20 shrink-0">Montant :</Label>
              <Input type="number" {...register('montant')} className="h-8 w-40 text-sm" placeholder="200000" />
              <Label className="text-xs shrink-0 ml-4">Annee acad. :</Label>
              <Controller
                name="anneeAcademiqueId"
                control={control}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger className="h-8 w-40">
                      <SelectValue placeholder="Selectionner" />
                    </SelectTrigger>
                    <SelectContent>
                      {anneesAcademiques.map((a) => (
                        <SelectItem key={a.id} value={String(a.id)}>{a.libelle}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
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
                    <TableHead className="font-semibold text-xs">Code Tranche</TableHead>
                    <TableHead className="font-semibold text-xs">Libelle Tranche</TableHead>
                    <TableHead className="font-semibold text-xs">Code specialite</TableHead>
                    <TableHead className="font-semibold text-xs">Niveau</TableHead>
                    <TableHead className="font-semibold text-xs">Periode</TableHead>
                    <TableHead className="font-semibold text-xs text-right">Montant Tranche</TableHead>
                    <TableHead className="font-semibold text-xs">Date d&apos;echeance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTranches.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-6 text-muted-foreground text-sm">
                        Aucune tranche trouvee.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredTranches.map((item) => {
                      const cycleLibelle = (item.cycleSpecialite?.cycle?.libelle || '').toUpperCase();
                      let niveau = '-';
                      for (const n of NIVEAUX) {
                        if (cycleLibelle.includes(n)) { niveau = n; break; }
                      }
                      let periode = '-';
                      for (const p of PERIODES) {
                        if (cycleLibelle.includes(p.toUpperCase())) { periode = p; break; }
                      }

                      return (
                        <TableRow
                          key={item.id}
                          className={`cursor-pointer text-xs ${
                            selectedRowId === item.id ? 'bg-blue-600 text-white hover:bg-blue-600' : 'hover:bg-blue-50'
                          }`}
                          onClick={() => handleSelectRow(item)}
                        >
                          <TableCell>{item.id}</TableCell>
                          <TableCell>{item.libelle || '-'}</TableCell>
                          <TableCell>{item.cycleSpecialite?.specialite?.code || '-'}</TableCell>
                          <TableCell>{niveau}</TableCell>
                          <TableCell>{periode}</TableCell>
                          <TableCell className="text-right font-medium">{formatMontant(item.montant)}</TableCell>
                          <TableCell>
                            {item.dateLimite ? new Date(item.dateLimite).toLocaleDateString('fr-FR') : '-'}
                          </TableCell>
                        </TableRow>
                      );
                    })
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
