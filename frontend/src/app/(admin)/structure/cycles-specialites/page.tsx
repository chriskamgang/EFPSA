/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { CycleSpecialite, Cycle, Specialite } from '@/types';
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
import { Link2, Loader2, Plus, Save, X, Trash2 } from 'lucide-react';

const NIVEAUX = ['1', '2', '3'];

const schema = z.object({
  cycleId: z.string().min(1, 'Le cycle est requis'),
  specialiteId: z.string().min(1, 'La specialite est requise'),
  niveau: z.string().min(1, 'Le niveau est requis'),
});

type FormData = z.infer<typeof schema>;

export default function CyclesSpecialitesPage() {
  const queryClient = useQueryClient();
  const [editingItem, setEditingItem] = useState<CycleSpecialite | null>(null);
  const [selectedRowId, setSelectedRowId] = useState<number | null>(null);

  // Filter state
  const [filterSpecialiteId, setFilterSpecialiteId] = useState('');
  const [filterNiveau, setFilterNiveau] = useState('');
  const [activeFilters, setActiveFilters] = useState<{ specialiteId: string; niveau: string }>({
    specialiteId: '', niveau: '',
  });

  const { handleSubmit, reset, control, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { cycleId: '', specialiteId: '', niveau: '' },
  });

  const watchedCycleId = watch('cycleId');

  const { data: cycleSpecialites = [], isLoading } = useQuery({
    queryKey: ['cycle-specialites'],
    queryFn: async () => {
      const res = await api.get('/cycles-specialites');
      return res.data as CycleSpecialite[];
    },
  });

  const { data: cycles = [] } = useQuery({
    queryKey: ['cycles'],
    queryFn: async () => {
      const res = await api.get('/cycles');
      return res.data as Cycle[];
    },
  });

  const { data: specialites = [] } = useQuery({
    queryKey: ['specialites'],
    queryFn: async () => {
      const res = await api.get('/specialites');
      return res.data as Specialite[];
    },
  });

  const selectedCycleLibelle = useMemo(() => {
    const c = cycles.find((c) => String(c.id) === watchedCycleId);
    return c?.libelle || '';
  }, [cycles, watchedCycleId]);

  // Filtered data
  const filteredData = useMemo(() => {
    let result = cycleSpecialites;
    if (activeFilters.specialiteId) {
      result = result.filter((item) => item.specialiteId === Number(activeFilters.specialiteId));
    }
    if (activeFilters.niveau) {
      result = result.filter((item) => String((item as any).niveau) === activeFilters.niveau);
    }
    return result;
  }, [cycleSpecialites, activeFilters]);

  const createMutation = useMutation({
    mutationFn: (data: FormData) =>
      api.post('/cycles-specialites', {
        cycleId: Number(data.cycleId),
        specialiteId: Number(data.specialiteId),
        niveau: Number(data.niveau),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cycle-specialites'] });
      toast.success('Affectation creee avec succes');
      handleNouveau();
    },
    onError: () => toast.error('Erreur lors de la creation'),
  });

  const updateMutation = useMutation({
    mutationFn: (data: FormData) =>
      api.put(`/cycles-specialites/${editingItem?.id}`, {
        cycleId: Number(data.cycleId),
        specialiteId: Number(data.specialiteId),
        niveau: Number(data.niveau),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cycle-specialites'] });
      toast.success('Affectation modifiee avec succes');
      handleNouveau();
    },
    onError: () => toast.error('Erreur lors de la modification'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/cycles-specialites/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cycle-specialites'] });
      toast.success('Affectation supprimee avec succes');
      handleNouveau();
    },
    onError: () => toast.error('Erreur lors de la suppression'),
  });

  const handleNouveau = () => {
    setEditingItem(null);
    setSelectedRowId(null);
    reset({ cycleId: '', specialiteId: '', niveau: '' });
  };

  const handleSelectRow = (item: CycleSpecialite) => {
    setSelectedRowId(item.id);
    setEditingItem(item);
    reset({
      specialiteId: String(item.specialiteId),
      niveau: String((item as any).niveau),
      cycleId: String(item.cycleId),
    });
  };

  const handleSupprimer = () => {
    if (!editingItem) {
      toast.error('Veuillez selectionner une affectation a supprimer');
      return;
    }
    if (window.confirm('Voulez-vous vraiment supprimer cette affectation ?')) {
      deleteMutation.mutate(editingItem.id);
    }
  };

  const handleFilter = () => {
    setActiveFilters({ specialiteId: filterSpecialiteId, niveau: filterNiveau });
  };

  const handleShowAll = () => {
    setFilterSpecialiteId('');
    setFilterNiveau('');
    setActiveFilters({ specialiteId: '', niveau: '' });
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
        <Link2 className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Affectation des cycles</h1>
          <p className="text-sm text-muted-foreground">Associer les cycles de formation aux specialites</p>
        </div>
      </div>

      {/* Filter section */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Afficher les cycles pour une specialite donnee</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-end gap-4">
            <div className="space-y-1 min-w-[250px]">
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
            <Button onClick={handleFilter} size="sm">
              Afficher
            </Button>
            <Button onClick={handleShowAll} variant="outline" size="sm">
              Afficher tout
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Form section */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Creation des cycles</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
            <div className="flex items-center gap-3">
              <Label className="text-xs w-28 shrink-0 text-right">Code specialite :</Label>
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
                        <SelectItem key={s.id} value={String(s.id)}>{s.code} - {s.libelle}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            {errors.specialiteId && <p className="text-xs text-red-500 ml-[124px]">{errors.specialiteId.message}</p>}

            <div className="flex items-center gap-3">
              <Label className="text-xs w-28 shrink-0 text-right">Niveau :</Label>
              <Controller
                name="niveau"
                control={control}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger className="h-8 w-40">
                      <SelectValue placeholder="Niveau" />
                    </SelectTrigger>
                    <SelectContent>
                      {NIVEAUX.map((n) => (
                        <SelectItem key={n} value={n}>NIVEAU {n}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            {errors.niveau && <p className="text-xs text-red-500 ml-[124px]">{errors.niveau.message}</p>}

            <div className="flex items-center gap-3">
              <Label className="text-xs w-28 shrink-0 text-right">Cycle :</Label>
              <Controller
                name="cycleId"
                control={control}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger className="h-8 flex-1">
                      <SelectValue placeholder="Selectionner un cycle" />
                    </SelectTrigger>
                    <SelectContent>
                      {cycles.map((c) => (
                        <SelectItem key={c.id} value={String(c.id)}>{c.code} - {c.libelle}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            {errors.cycleId && <p className="text-xs text-red-500 ml-[124px]">{errors.cycleId.message}</p>}

            <div className="flex items-center gap-3">
              <Label className="text-xs w-28 shrink-0 text-right">Libelle :</Label>
              <Input
                value={selectedCycleLibelle}
                disabled
                className="h-8 flex-1 text-sm bg-gray-50"
              />
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <div className="max-h-[300px] overflow-y-auto">
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
                <span className="ml-2 text-sm text-muted-foreground">Chargement...</span>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="font-semibold text-xs">Numero</TableHead>
                    <TableHead className="font-semibold text-xs">Code specialite</TableHead>
                    <TableHead className="font-semibold text-xs">Niveau</TableHead>
                    <TableHead className="font-semibold text-xs">Code cycle</TableHead>
                    <TableHead className="font-semibold text-xs">Libelle</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredData.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-6 text-muted-foreground text-sm">
                        Aucune affectation trouvee.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredData.map((item) => (
                      <TableRow
                        key={item.id}
                        className={`cursor-pointer text-xs ${
                          selectedRowId === item.id ? 'bg-blue-600 text-white hover:bg-blue-600' : 'hover:bg-blue-50'
                        }`}
                        onClick={() => handleSelectRow(item)}
                      >
                        <TableCell>{item.id}</TableCell>
                        <TableCell>{item.specialite?.code || '-'}</TableCell>
                        <TableCell>{(item as any).niveau}</TableCell>
                        <TableCell>{item.cycle?.code || '-'}</TableCell>
                        <TableCell>{item.cycle?.libelle || '-'}</TableCell>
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
    </div>
  );
}
