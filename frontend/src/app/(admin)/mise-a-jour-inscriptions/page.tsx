'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { Inscription, Cycle, Specialite } from '@/types';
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
import { Loader2, RefreshCw, Search, Printer } from 'lucide-react';

const schema = z.object({
  cycleId: z.string().optional(),
  specialiteId: z.string().optional(),
  niveau: z.string().optional(),
  periode: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function MiseAJourInscriptionsPage() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [selectedRowId, setSelectedRowId] = useState<number | null>(null);
  const [selectedInscription, setSelectedInscription] = useState<Inscription | null>(null);

  const { control, handleSubmit, reset } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { cycleId: '', specialiteId: '', niveau: '', periode: '' },
  });

  // Fetch all inscriptions
  const { data: allInscriptions = [], isLoading } = useQuery({
    queryKey: ['inscriptions'],
    queryFn: async () => {
      const res = await api.get('/inscriptions');
      const data = res.data;
      return (Array.isArray(data) ? data : data.data || []) as Inscription[];
    },
  });

  // Filter by search
  const displayedInscriptions = activeSearch
    ? allInscriptions.filter((insc) => {
        const q = activeSearch.toLowerCase();
        const etud = insc.etudiant;
        if (!etud) return false;
        return (
          etud.matricule?.toLowerCase().includes(q) ||
          etud.nom?.toLowerCase().includes(q) ||
          etud.prenom?.toLowerCase().includes(q)
        );
      })
    : allInscriptions;

  const { data: cycles = [] } = useQuery({
    queryKey: ['cycles'],
    queryFn: async () => { const res = await api.get('/cycles'); return res.data as Cycle[]; },
  });

  const { data: specialites = [] } = useQuery({
    queryKey: ['specialites'],
    queryFn: async () => { const res = await api.get('/specialites'); return res.data as Specialite[]; },
  });

  // Update inscription mutation
  const updateMutation = useMutation({
    mutationFn: (data: FormData) => {
      if (!selectedInscription) throw new Error('Aucune inscription selectionnee');
      const payload: Record<string, unknown> = {};
      if (data.specialiteId) payload.specialiteId = Number(data.specialiteId);
      if (data.cycleId) payload.cycleId = Number(data.cycleId);
      if (data.niveau) payload.niveau = Number(data.niveau);
      if (data.periode) payload.periode = data.periode;
      return api.put(`/inscriptions/${selectedInscription.id}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inscriptions'] });
      toast.success('Inscription mise a jour avec succes');
      setSelectedInscription(null);
      setSelectedRowId(null);
      reset({ cycleId: '', specialiteId: '', niveau: '', periode: '' });
    },
    onError: () => toast.error('Erreur lors de la mise a jour'),
  });

  const handleSelectRow = (insc: Inscription) => {
    setSelectedRowId(insc.id);
    setSelectedInscription(insc);
    reset({
      cycleId: insc.cycle ? String(insc.cycle.id) : '',
      specialiteId: insc.specialite ? String(insc.specialite.id) : '',
      niveau: String(insc.niveau || ''),
      periode: insc.periode || '',
    });
  };

  const handleSearch = () => {
    setActiveSearch(searchQuery);
  };

  const onSubmit = (data: FormData) => {
    if (!selectedInscription) {
      toast.error('Veuillez selectionner une inscription');
      return;
    }
    updateMutation.mutate(data);
  };

  const LBL = 'text-xs w-32 shrink-0 text-right';

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <RefreshCw className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mise a jour des inscriptions</h1>
          <p className="text-sm text-muted-foreground">Modifier les inscriptions existantes</p>
        </div>
      </div>

      {/* Form section */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Mise a jour des inscriptions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-6">
            {/* Left: Nom search */}
            <div className="space-y-2 min-w-[220px]">
              <div className="flex items-center gap-2">
                <Label className="text-xs shrink-0">Nom :</Label>
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  className="h-7 text-xs"
                />
                <Button size="sm" variant="outline" onClick={handleSearch} className="h-7 px-2">
                  <Search className="h-3 w-3" />
                </Button>
              </div>
            </div>

            {/* Right: form fields */}
            <div className="flex-1 space-y-2">
              {/* Ancienne Specialite (read-only) */}
              <div className="flex items-center gap-3">
                <Label className={LBL}>Ancienne Specialite :</Label>
                <Input
                  value={selectedInscription?.specialite?.code || selectedInscription?.specialite?.libelle || ''}
                  disabled
                  className="h-7 w-48 text-xs bg-gray-50"
                />
              </div>

              {/* Cycle + Nouvelle Specialite */}
              <div className="flex items-center gap-3">
                <Label className={LBL}>Cycle :</Label>
                <Controller
                  name="cycleId"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className="h-7 w-48 text-xs">
                        <SelectValue placeholder="Selectionner" />
                      </SelectTrigger>
                      <SelectContent>
                        {cycles.map((c) => (
                          <SelectItem key={c.id} value={String(c.id)}>{c.libelle}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <Label className="text-xs w-32 shrink-0 text-right">Nouvelle Specialite :</Label>
                <Controller
                  name="specialiteId"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className="h-7 flex-1 text-xs">
                        <SelectValue placeholder="Selectionner" />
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

              {/* Niveau */}
              <div className="flex items-center gap-3">
                <Label className={LBL}>Niveau :</Label>
                <Controller
                  name="niveau"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className="h-7 flex-1 text-xs">
                        <SelectValue placeholder="Selectionner" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1</SelectItem>
                        <SelectItem value="2">2</SelectItem>
                        <SelectItem value="3">3</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              {/* Periode */}
              <div className="flex items-center gap-3">
                <Label className={LBL}>Periode :</Label>
                <Controller
                  name="periode"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className="h-7 w-48 text-xs">
                        <SelectValue placeholder="Selectionner" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="COURS DU JOUR">COURS DU JOUR</SelectItem>
                        <SelectItem value="COURS DU SOIR">COURS DU SOIR</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <div className="max-h-[380px] overflow-y-auto">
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
                    <TableHead className="font-semibold text-xs">Specialite</TableHead>
                    <TableHead className="font-semibold text-xs">Montant</TableHead>
                    <TableHead className="font-semibold text-xs">Niveau</TableHead>
                    <TableHead className="font-semibold text-xs">Periode</TableHead>
                    <TableHead className="font-semibold text-xs">Type de versement</TableHead>
                    <TableHead className="font-semibold text-xs">Date validation</TableHead>
                    <TableHead className="font-semibold text-xs">Date Versement</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {displayedInscriptions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={10} className="text-center py-6 text-muted-foreground text-sm">
                        Aucune inscription trouvee.
                      </TableCell>
                    </TableRow>
                  ) : (
                    displayedInscriptions.map((insc) => (
                      <TableRow
                        key={insc.id}
                        className={`cursor-pointer text-xs ${
                          selectedRowId === insc.id ? 'bg-blue-600 text-white hover:bg-blue-600' : 'hover:bg-blue-50'
                        }`}
                        onClick={() => handleSelectRow(insc)}
                      >
                        <TableCell>{insc.etudiant?.matricule || '-'}</TableCell>
                        <TableCell>{insc.etudiant?.nom || '-'}</TableCell>
                        <TableCell>{insc.etudiant?.prenom || '-'}</TableCell>
                        <TableCell>{insc.specialite?.libelle || '-'}</TableCell>
                        <TableCell>{(insc.montantInscription || 0).toLocaleString('fr-FR')}</TableCell>
                        <TableCell>{insc.niveau}</TableCell>
                        <TableCell>{insc.codePeriode || insc.periode || '-'}</TableCell>
                        <TableCell>{insc.banque?.code || insc.banque?.nom || '-'}</TableCell>
                        <TableCell>
                          {insc.dateValidation ? new Date(insc.dateValidation).toLocaleDateString('fr-FR') : '-'}
                        </TableCell>
                        <TableCell>
                          {insc.dateVersement ? new Date(insc.dateVersement).toLocaleDateString('fr-FR') : '-'}
                        </TableCell>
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
        <Button size="sm" onClick={handleSubmit(onSubmit)} disabled={!selectedInscription || updateMutation.isPending}>
          {updateMutation.isPending && <Loader2 className="mr-1 h-4 w-4 animate-spin" />}
          OK
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={!selectedInscription}
          onClick={() => toast('Reimprimer recu d\'inscription...')}
        >
          <Printer className="mr-1 h-4 w-4" />
          Reimprimer recu d&apos;inscription
        </Button>
      </div>
    </div>
  );
}
