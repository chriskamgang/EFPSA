'use client';

import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { Etudiant, Inscription, Moratoire, Paiement, BourseRabais } from '@/types';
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
import { Clock, Loader2, Plus, Save, X, Trash2, Printer } from 'lucide-react';

const moratoireSchema = z.object({
  montant: z.coerce.number().min(1, 'Le montant est requis'),
  dateEcheance: z.string().min(1, "La date d'echeance est requise"),
});

type MoratoireFormData = z.infer<typeof moratoireSchema>;

export default function MoratoiresPage() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [selectedEtudiant, setSelectedEtudiant] = useState<Etudiant | null>(null);
  const [selectedInscriptionRowId, setSelectedInscriptionRowId] = useState<number | null>(null);
  const [selectedInscription, setSelectedInscription] = useState<Inscription | null>(null);
  const [selectedMoratoireRowId, setSelectedMoratoireRowId] = useState<number | null>(null);
  const [selectedMoratoire, setSelectedMoratoire] = useState<Moratoire | null>(null);
  const [filtreDate, setFiltreDate] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<MoratoireFormData>({
    resolver: zodResolver(moratoireSchema),
    defaultValues: { montant: 0, dateEcheance: '' },
  });

  // Search
  const { data: searchResults = [] } = useQuery({
    queryKey: ['etudiants-search', activeSearch],
    queryFn: async () => {
      if (!activeSearch) return [];
      const res = await api.get(`/etudiants/search?q=${encodeURIComponent(activeSearch)}`);
      return res.data as Etudiant[];
    },
    enabled: activeSearch.length > 0,
  });

  // Student inscriptions
  const { data: studentInscriptions = [] } = useQuery({
    queryKey: ['inscriptions-etudiant', selectedEtudiant?.id],
    queryFn: async () => {
      if (!selectedEtudiant) return [];
      const res = await api.get(`/inscriptions/etudiant/${selectedEtudiant.id}`);
      return res.data as Inscription[];
    },
    enabled: !!selectedEtudiant,
  });

  // Payments for financial summary
  const { data: inscriptionPaiements = [] } = useQuery({
    queryKey: ['paiements-inscription', selectedInscription?.id],
    queryFn: async () => {
      if (!selectedInscription) return [];
      const res = await api.get(`/paiements/inscription/${selectedInscription.id}`);
      return res.data as Paiement[];
    },
    enabled: !!selectedInscription,
  });

  // Bourses/rabais
  const { data: boursesRabais = [] } = useQuery({
    queryKey: ['bourses-rabais-inscription', selectedInscription?.id],
    queryFn: async () => {
      if (!selectedInscription) return [];
      const res = await api.get(`/bourses-rabais/inscription/${selectedInscription.id}`);
      return res.data as BourseRabais[];
    },
    enabled: !!selectedInscription,
  });

  // All moratoires for this inscription
  const { data: moratoires = [], isLoading: isLoadingMoratoires } = useQuery({
    queryKey: ['moratoires', selectedInscription?.id],
    queryFn: async () => {
      if (!selectedInscription) return [];
      const res = await api.get('/moratoires');
      const all = res.data as Moratoire[];
      return all.filter((m) => m.inscriptionId === selectedInscription.id);
    },
    enabled: !!selectedInscription,
  });

  // Financial summary
  const resume = useMemo(() => {
    if (!selectedInscription) return { scolarite: 0, paye: 0, rabais: 0, bourse: 0, reste: 0 };
    const scolarite = selectedInscription.montantInscription || 0;
    const paye = inscriptionPaiements.reduce((s, p) => s + (p.montant || 0), 0);
    const rabais = boursesRabais
      .filter((br) => !br.motifRabais?.libelle?.toLowerCase().includes('bourse'))
      .reduce((s, br) => s + (br.montant || 0), 0);
    const bourse = boursesRabais
      .filter((br) => br.motifRabais?.libelle?.toLowerCase().includes('bourse'))
      .reduce((s, br) => s + (br.montant || 0), 0);
    return { scolarite, paye, rabais, bourse, reste: scolarite - paye - rabais - bourse };
  }, [selectedInscription, inscriptionPaiements, boursesRabais]);

  // Moratoires filtered by echeance date
  const moratoiresAffiches = useMemo(() => {
    if (!filtreDate) return moratoires;
    const d = new Date(filtreDate);
    return moratoires.filter((m) => !m.estSolde && new Date(m.dateFin) <= d);
  }, [moratoires, filtreDate]);

  // Mutations
  const createMutation = useMutation({
    mutationFn: (data: MoratoireFormData) =>
      api.post('/moratoires', {
        inscriptionId: selectedInscription?.id,
        montantTotal: data.montant,
        nombreEcheances: 1,
        dateDebut: new Date().toISOString().split('T')[0],
        dateFin: data.dateEcheance,
        motif: 'Moratoire',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['moratoires'] });
      toast.success('Moratoire cree avec succes');
      handleNouveau();
    },
    onError: () => toast.error('Erreur lors de la creation du moratoire'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/moratoires/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['moratoires'] });
      toast.success('Moratoire supprime avec succes');
      setSelectedMoratoire(null);
      setSelectedMoratoireRowId(null);
      setDeleteDialogOpen(false);
    },
    onError: () => toast.error('Erreur lors de la suppression'),
  });

  const handleSearch = () => {
    setActiveSearch(searchQuery);
  };

  const handleCharger = () => {
    if (activeSearch && searchResults.length > 0) {
      handleSelectEtudiant(searchResults[0]);
    } else {
      handleSearch();
    }
  };

  const handleSelectEtudiant = (etudiant: Etudiant) => {
    setSelectedEtudiant(etudiant);
    setSelectedInscription(null);
    setSelectedInscriptionRowId(null);
    setSelectedMoratoire(null);
    setSelectedMoratoireRowId(null);
    setActiveSearch('');
  };

  const handleSelectInscription = (insc: Inscription) => {
    setSelectedInscriptionRowId(insc.id);
    setSelectedInscription(insc);
    setSelectedMoratoire(null);
    setSelectedMoratoireRowId(null);
  };

  const handleSelectMoratoire = (m: Moratoire) => {
    setSelectedMoratoireRowId(m.id);
    setSelectedMoratoire(m);
  };

  const handleNouveau = () => {
    setSelectedMoratoire(null);
    setSelectedMoratoireRowId(null);
    reset({ montant: 0, dateEcheance: '' });
  };

  const handleAnnuler = () => {
    handleNouveau();
  };

  const handleFermer = () => {
    setSelectedEtudiant(null);
    setSelectedInscription(null);
    setSelectedInscriptionRowId(null);
    setSelectedMoratoire(null);
    setSelectedMoratoireRowId(null);
    reset({ montant: 0, dateEcheance: '' });
  };

  const handleSupprimer = () => {
    if (selectedMoratoire) {
      setDeleteDialogOpen(true);
    } else {
      toast.error('Veuillez selectionner un moratoire a supprimer');
    }
  };

  const onSubmit = (data: MoratoireFormData) => {
    if (!selectedInscription) {
      toast.error('Veuillez selectionner une inscription');
      return;
    }
    createMutation.mutate(data);
  };

  const fmt = (v: number) => v.toLocaleString('fr-FR');

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Clock className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Enregistrement des moratoires</h1>
          <p className="text-sm text-muted-foreground">Gestion des moratoires de paiement</p>
        </div>
      </div>

      {/* Top: Search + Financial summary */}
      <div className="flex gap-4 items-start">
        {/* Left: Name + Search */}
        <div className="space-y-2 min-w-[300px]">
          <p className="text-xs font-semibold">Nom et prenom :</p>
          <p className="text-xs text-muted-foreground">Rechercher par le nom</p>
          <div className="flex items-center gap-2">
            <Label className="text-xs shrink-0">Nom :</Label>
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCharger()}
              className="h-7 text-xs"
            />
            <Button size="sm" onClick={handleCharger} className="h-7 text-xs">
              Charger
            </Button>
          </div>
          {activeSearch && searchResults.length > 0 && (
            <div className="border rounded max-h-[120px] overflow-y-auto bg-white">
              {searchResults.map((e) => (
                <div
                  key={e.id}
                  className={`px-2 py-1.5 hover:bg-blue-50 cursor-pointer text-xs border-b last:border-b-0 ${
                    selectedEtudiant?.id === e.id ? 'bg-blue-100' : ''
                  }`}
                  onClick={() => handleSelectEtudiant(e)}
                >
                  {e.matricule} - {e.nom} {e.prenom}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Financial summary */}
        <div className="flex-1 text-right space-y-0.5">
          <p className="text-xs">Montant total scolarite : <span className="font-bold">{fmt(resume.scolarite)}</span></p>
          <p className="text-xs">Montant total paye : <span className="font-bold">{fmt(resume.paye)}</span></p>
          <p className="text-xs">Rabais : <span className="font-bold">{fmt(resume.rabais)}</span></p>
          <p className="text-xs">Bourse : <span className="font-bold">{fmt(resume.bourse)}</span></p>
          <p className="text-xs">Reste a payer : <span className="font-bold">{fmt(resume.reste)}</span></p>
        </div>
      </div>

      {/* First table: Inscriptions */}
      <Card>
        <CardContent className="p-0">
          <div className="max-h-[200px] overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="font-semibold text-xs">Matricule</TableHead>
                  <TableHead className="font-semibold text-xs">Nom</TableHead>
                  <TableHead className="font-semibold text-xs">Prenom</TableHead>
                  <TableHead className="font-semibold text-xs">Specialite</TableHead>
                  <TableHead className="font-semibold text-xs">Niveau</TableHead>
                  <TableHead className="font-semibold text-xs">Periode</TableHead>
                  <TableHead className="font-semibold text-xs">Montant</TableHead>
                  <TableHead className="font-semibold text-xs">Date inscription</TableHead>
                  <TableHead className="font-semibold text-xs">Moratoire</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {studentInscriptions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-4 text-muted-foreground text-sm">
                      {selectedEtudiant ? 'Aucune inscription.' : 'Recherchez un etudiant.'}
                    </TableCell>
                  </TableRow>
                ) : (
                  studentInscriptions.map((insc) => (
                    <TableRow
                      key={insc.id}
                      className={`cursor-pointer text-xs ${
                        selectedInscriptionRowId === insc.id ? 'bg-blue-600 text-white hover:bg-blue-600' : 'hover:bg-blue-50'
                      }`}
                      onClick={() => handleSelectInscription(insc)}
                    >
                      <TableCell>{selectedEtudiant?.matricule || '-'}</TableCell>
                      <TableCell>{selectedEtudiant?.nom || '-'}</TableCell>
                      <TableCell>{selectedEtudiant?.prenom || '-'}</TableCell>
                      <TableCell>{insc.specialite?.code || insc.specialite?.libelle || '-'}</TableCell>
                      <TableCell>{insc.niveau}</TableCell>
                      <TableCell>{insc.codePeriode || insc.periode || '-'}</TableCell>
                      <TableCell>{fmt(insc.montantInscription || 0)}</TableCell>
                      <TableCell>
                        {insc.dateInscription ? new Date(insc.dateInscription).toLocaleDateString('fr-FR') : '-'}
                      </TableCell>
                      <TableCell>{insc.moratoire ? 'OUI' : 'NON'}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Definir les moratoires par tranche + print buttons */}
      <div className="flex gap-4 items-start">
        <div className="flex-1">
          <p className="text-xs font-semibold mb-2 border-b pb-1">Definir les moratoires par tranche</p>
          <div className="flex items-center gap-3">
            <Label className="text-xs shrink-0">Montant :</Label>
            <Input {...register('montant')} type="number" className="h-7 w-40 text-xs" />
            <Label className="text-xs shrink-0">Date d&apos;echeance :</Label>
            <Input {...register('dateEcheance')} type="date" className="h-7 w-40 text-xs" />
          </div>
          {(errors.montant || errors.dateEcheance) && (
            <p className="text-xs text-red-500 mt-1">
              {errors.montant?.message || errors.dateEcheance?.message}
            </p>
          )}
        </div>
        <div className="space-y-1 shrink-0">
          <Button
            variant="outline"
            size="sm"
            className="w-full justify-start text-xs h-7"
            onClick={() => toast('Impression liste etudiants sous moratoire...')}
          >
            <Printer className="mr-1 h-3 w-3" />
            Imprimer la liste des etudiants sous moratoire
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="w-full justify-start text-xs h-7"
            onClick={() => {
              if (!selectedMoratoire) { toast.error('Selectionnez un moratoire'); return; }
              toast('Impression recu moratoire...');
            }}
          >
            <Printer className="mr-1 h-3 w-3" />
            Imprimer le recu de moratoire
          </Button>
        </div>
      </div>

      {/* Second table: Moratoires */}
      <Card>
        <CardContent className="p-0">
          <div className="max-h-[220px] overflow-y-auto">
            {isLoadingMoratoires ? (
              <div className="flex items-center justify-center py-6">
                <Loader2 className="h-5 w-5 animate-spin text-primary" />
                <span className="ml-2 text-sm text-muted-foreground">Chargement...</span>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="font-semibold text-xs">Matricule</TableHead>
                    <TableHead className="font-semibold text-xs">Montant moratoire</TableHead>
                    <TableHead className="font-semibold text-xs">Cumul montant verse</TableHead>
                    <TableHead className="font-semibold text-xs">Montant restant</TableHead>
                    <TableHead className="font-semibold text-xs">Etat</TableHead>
                    <TableHead className="font-semibold text-xs">Date d&apos;echeance</TableHead>
                    <TableHead className="font-semibold text-xs">Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {moratoiresAffiches.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-4 text-muted-foreground text-sm">
                        Aucun moratoire.
                      </TableCell>
                    </TableRow>
                  ) : (
                    moratoiresAffiches.map((m) => (
                      <TableRow
                        key={m.id}
                        className={`cursor-pointer text-xs ${
                          selectedMoratoireRowId === m.id ? 'bg-blue-600 text-white hover:bg-blue-600' : 'hover:bg-blue-50'
                        }`}
                        onClick={() => handleSelectMoratoire(m)}
                      >
                        <TableCell>{m.inscription?.etudiant?.matricule || selectedEtudiant?.matricule || '-'}</TableCell>
                        <TableCell>{fmt(m.montantTotal || 0)}</TableCell>
                        <TableCell>{fmt(m.montantPaye || 0)}</TableCell>
                        <TableCell>{fmt(m.montantRestant || 0)}</TableCell>
                        <TableCell>
                          {m.estSolde ? 'Solde' : m.estApprouve ? 'Approuve' : 'En attente'}
                        </TableCell>
                        <TableCell>{m.dateFin ? new Date(m.dateFin).toLocaleDateString('fr-FR') : '-'}</TableCell>
                        <TableCell>{m.createdAt ? new Date(m.createdAt).toLocaleDateString('fr-FR') : '-'}</TableCell>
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
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={handleNouveau}>
            <Plus className="mr-1 h-4 w-4" />
            Nouveau
          </Button>
          <Button size="sm" onClick={handleSubmit(onSubmit)} disabled={!selectedInscription || createMutation.isPending}>
            {createMutation.isPending && <Loader2 className="mr-1 h-4 w-4 animate-spin" />}
            <Save className="mr-1 h-4 w-4" />
            Enregistrer
          </Button>
          <Button variant="outline" size="sm" onClick={handleAnnuler}>
            <X className="mr-1 h-4 w-4" />
            Annuler
          </Button>
          <Button variant="destructive" size="sm" onClick={handleSupprimer}>
            <Trash2 className="mr-1 h-4 w-4" />
            Supprimer
          </Button>
          <Button variant="outline" size="sm" onClick={handleFermer}>
            Fermer
          </Button>
        </div>

        {/* Right: Date + Moratoire a echeance */}
        <div className="flex items-center gap-2">
          <Input
            type="date"
            value={filtreDate}
            onChange={(e) => setFiltreDate(e.target.value)}
            className="h-7 w-36 text-xs"
          />
          <Button variant="outline" size="sm" className="text-xs" onClick={() => {
            if (!filtreDate) setFiltreDate(new Date().toISOString().split('T')[0]);
          }}>
            Date
          </Button>
          <Button
            variant={filtreDate ? 'default' : 'outline'}
            size="sm"
            className="text-xs"
            onClick={() => {
              if (filtreDate) setFiltreDate('');
              else setFiltreDate(new Date().toISOString().split('T')[0]);
            }}
          >
            Moratoire a echeance
          </Button>
        </div>
      </div>

      <DeleteDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={() => selectedMoratoire && deleteMutation.mutate(selectedMoratoire.id)}
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
