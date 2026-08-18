'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { Etudiant, Inscription, Specialite, Cycle } from '@/types';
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
import { ArrowLeftRight, Search, Loader2, Printer } from 'lucide-react';

const changementSchema = z.object({
  newSpecialiteId: z.string().min(1, 'La nouvelle specialite est requise'),
  cycleId: z.string().min(1, 'Le cycle est requis'),
  niveau: z.string().min(1, 'Le niveau est requis'),
  periode: z.string().min(1, 'La periode est requise'),
});

type ChangementFormData = z.infer<typeof changementSchema>;

export default function ChangementSpecialitePage() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEtudiant, setSelectedEtudiant] = useState<Etudiant | null>(null);
  const [selectedInscription, setSelectedInscription] = useState<Inscription | null>(null);

  const { control, handleSubmit, reset, formState: { errors } } = useForm<ChangementFormData>({
    resolver: zodResolver(changementSchema),
    defaultValues: {
      newSpecialiteId: '',
      cycleId: '',
      niveau: '',
      periode: '',
    },
  });

  // Search students
  const { data: etudiants = [], isLoading: isSearching } = useQuery({
    queryKey: ['etudiants-search', searchQuery],
    queryFn: async () => {
      if (!searchQuery) return [];
      const res = await api.get(`/etudiants/search?q=${encodeURIComponent(searchQuery)}`);
      return res.data as Etudiant[];
    },
    enabled: searchQuery.length > 0,
  });

  // Fetch student inscriptions
  const { data: studentInscriptions = [], isLoading: isLoadingInscriptions } = useQuery({
    queryKey: ['inscriptions-etudiant', selectedEtudiant?.id],
    queryFn: async () => {
      if (!selectedEtudiant) return [];
      const res = await api.get(`/inscriptions/etudiant/${selectedEtudiant.id}`);
      return res.data as Inscription[];
    },
    enabled: !!selectedEtudiant,
  });

  // Fetch specialites
  const { data: specialites = [] } = useQuery({
    queryKey: ['specialites'],
    queryFn: async () => {
      const res = await api.get('/specialites');
      return res.data as Specialite[];
    },
  });

  // Fetch cycles
  const { data: cycles = [] } = useQuery({
    queryKey: ['cycles'],
    queryFn: async () => {
      const res = await api.get('/cycles');
      return res.data as Cycle[];
    },
  });

  // Changement de specialite mutation
  const changementMutation = useMutation({
    mutationFn: (data: ChangementFormData) =>
      api.post('/inscriptions/changement-specialite', {
        inscriptionId: selectedInscription?.id,
        newSpecialiteId: Number(data.newSpecialiteId),
        cycleId: Number(data.cycleId),
        niveau: Number(data.niveau),
        periode: data.periode,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inscriptions-etudiant'] });
      toast.success('Changement de specialite effectue avec succes');
      reset();
      setSelectedInscription(null);
    },
    onError: () => toast.error('Erreur lors du changement de specialite'),
  });

  const handleSelectEtudiant = (etudiant: Etudiant) => {
    setSelectedEtudiant(etudiant);
    setSelectedInscription(null);
    setSearchQuery('');
    reset();
  };

  const onSubmit = (data: ChangementFormData) => {
    if (!selectedEtudiant) {
      toast.error('Veuillez selectionner un etudiant');
      return;
    }
    if (!selectedInscription) {
      toast.error('Veuillez selectionner une inscription');
      return;
    }
    changementMutation.mutate(data);
  };

  const handleReimprimerRecu = async () => {
    if (!selectedInscription) {
      toast.error('Veuillez selectionner une inscription');
      return;
    }
    try {
      const res = await api.get(`/inscriptions/${selectedInscription.id}/recu`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `recu_inscription_${selectedInscription.numeroRecu || selectedInscription.id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Recu telecharge avec succes');
    } catch {
      toast.error('Erreur lors de la reimpresson du recu');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <ArrowLeftRight className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Changement de Specialite</h1>
          <p className="text-sm text-muted-foreground">Gestion des changements de specialite des etudiants</p>
        </div>
      </div>

      {/* Search section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Rechercher un etudiant</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher par nom, prenom, matricule..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            {searchQuery && (
              <Button variant="outline" onClick={() => setSearchQuery('')}>
                Effacer
              </Button>
            )}
          </div>
          {selectedEtudiant && (
            <div className="mt-3 p-3 bg-blue-50 rounded-md text-sm">
              <span className="font-semibold">Etudiant selectionne : </span>
              {selectedEtudiant.matricule} - {selectedEtudiant.nom} {selectedEtudiant.prenom}
            </div>
          )}
          {searchQuery && etudiants.length > 0 && (
            <div className="mt-2 border rounded-md max-h-[200px] overflow-y-auto bg-white">
              {isSearching ? (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                </div>
              ) : (
                etudiants.map((e) => (
                  <div
                    key={e.id}
                    className={`px-3 py-2 hover:bg-blue-50 cursor-pointer text-sm border-b last:border-b-0 ${
                      selectedEtudiant?.id === e.id ? 'bg-blue-100' : ''
                    }`}
                    onClick={() => handleSelectEtudiant(e)}
                  >
                    {e.matricule} - {e.nom} {e.prenom}
                  </div>
                ))
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Select inscription */}
      {selectedEtudiant && studentInscriptions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Selectionner l&apos;inscription concernee</CardTitle>
          </CardHeader>
          <CardContent>
            <Select
              value={selectedInscription ? String(selectedInscription.id) : ''}
              onValueChange={(val) => {
                const insc = studentInscriptions.find(i => String(i.id) === val);
                setSelectedInscription(insc || null);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selectionner une inscription" />
              </SelectTrigger>
              <SelectContent>
                {studentInscriptions.map((insc) => (
                  <SelectItem key={insc.id} value={String(insc.id)}>
                    {insc.anneeAcademique?.libelle || '-'} - {insc.specialite?.libelle || '-'} - Niv.{insc.niveau}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      )}

      {/* Change form */}
      {selectedInscription && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Formulaire de changement</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Specialite actuelle</Label>
                  <Input value={selectedInscription.specialite?.libelle || '-'} disabled />
                </div>
                <div className="space-y-2">
                  <Label>Nouvelle specialite</Label>
                  <Controller
                    name="newSpecialiteId"
                    control={control}
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger>
                          <SelectValue placeholder="Selectionner la nouvelle specialite" />
                        </SelectTrigger>
                        <SelectContent>
                          {specialites.map((s) => (
                            <SelectItem key={s.id} value={String(s.id)}>
                              {s.libelle}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.newSpecialiteId && <p className="text-sm text-red-500">{errors.newSpecialiteId.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Cycle</Label>
                  <Controller
                    name="cycleId"
                    control={control}
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger>
                          <SelectValue placeholder="Selectionner un cycle" />
                        </SelectTrigger>
                        <SelectContent>
                          {cycles.map((c) => (
                            <SelectItem key={c.id} value={String(c.id)}>
                              {c.libelle}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.cycleId && <p className="text-sm text-red-500">{errors.cycleId.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label>Niveau</Label>
                  <Controller
                    name="niveau"
                    control={control}
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger>
                          <SelectValue placeholder="Selectionner le niveau" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">1</SelectItem>
                          <SelectItem value="2">2</SelectItem>
                          <SelectItem value="3">3</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.niveau && <p className="text-sm text-red-500">{errors.niveau.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label>Periode</Label>
                  <Controller
                    name="periode"
                    control={control}
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger>
                          <SelectValue placeholder="Selectionner la periode" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="COURS DU JOUR">COURS DU JOUR</SelectItem>
                          <SelectItem value="COURS DU SOIR">COURS DU SOIR</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.periode && <p className="text-sm text-red-500">{errors.periode.message}</p>}
                </div>
              </div>

              <div className="flex items-center gap-3 pt-4">
                <Button type="submit" disabled={changementMutation.isPending}>
                  {changementMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  OK
                </Button>
                <Button type="button" variant="secondary" onClick={handleReimprimerRecu}>
                  <Printer className="mr-2 h-4 w-4" />
                  Reimprimer recu d&apos;inscription
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setSelectedInscription(null);
                    reset();
                  }}
                >
                  Annuler
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* History table */}
      {selectedEtudiant && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Historique des inscriptions de {selectedEtudiant.nom} {selectedEtudiant.prenom}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingInscriptions ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
                <span className="ml-2 text-muted-foreground">Chargement...</span>
              </div>
            ) : studentInscriptions.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                Aucune inscription trouvee.
              </div>
            ) : (
              <div className="rounded-md border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="font-semibold">Matricule</TableHead>
                      <TableHead className="font-semibold">Nom</TableHead>
                      <TableHead className="font-semibold">Prenom</TableHead>
                      <TableHead className="font-semibold">Specialite</TableHead>
                      <TableHead className="font-semibold">Montant</TableHead>
                      <TableHead className="font-semibold">Niveau</TableHead>
                      <TableHead className="font-semibold">Periode</TableHead>
                      <TableHead className="font-semibold">Type de versement</TableHead>
                      <TableHead className="font-semibold">Date validation</TableHead>
                      <TableHead className="font-semibold">Date Versement</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {studentInscriptions.map((insc) => (
                      <TableRow key={insc.id}>
                        <TableCell>{insc.etudiant?.matricule || selectedEtudiant.matricule}</TableCell>
                        <TableCell>{insc.etudiant?.nom || selectedEtudiant.nom}</TableCell>
                        <TableCell>{insc.etudiant?.prenom || selectedEtudiant.prenom}</TableCell>
                        <TableCell>{insc.specialite?.libelle || '-'}</TableCell>
                        <TableCell>{(insc.montantInscription || 0).toLocaleString()} FCFA</TableCell>
                        <TableCell>{insc.niveau}</TableCell>
                        <TableCell>{insc.periode || '-'}</TableCell>
                        <TableCell>{insc.lieuDepot || '-'}</TableCell>
                        <TableCell>
                          {insc.dateValidation
                            ? new Date(insc.dateValidation).toLocaleDateString('fr-FR')
                            : '-'}
                        </TableCell>
                        <TableCell>
                          {insc.dateVersement
                            ? new Date(insc.dateVersement).toLocaleDateString('fr-FR')
                            : '-'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
