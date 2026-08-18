'use client';

import React, { useState, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { Etudiant, Inscription, Cycle, Specialite, Banque, Paiement, BourseRabais } from '@/types';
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
import { Loader2, UserCheck, Search, Printer, CheckCircle } from 'lucide-react';

const inscriptionSchema = z.object({
  cycleId: z.string().min(1, 'Le cycle est requis'),
  specialiteId: z.string().min(1, 'La specialite est requise'),
  niveau: z.string().min(1, 'Le niveau est requis'),
  periode: z.string().min(1, 'La periode est requise'),
  boursier: z.string().min(1, 'Ce champ est requis'),
});

type InscriptionFormData = z.infer<typeof inscriptionSchema>;

const validationSchema = z.object({
  lieuDepot: z.string().min(1, 'Le lieu de depot est requis'),
  montant: z.string().min(1, 'Le montant est requis'),
  banqueId: z.string().min(1, 'La banque est requise'),
  dateVersement: z.string().min(1, 'La date de versement est requise'),
  numeroRecu: z.string().min(1, 'Le numero de recu bancaire est requis'),
});

type ValidationFormData = z.infer<typeof validationSchema>;

function formatMontant(value: number): string {
  return value.toLocaleString('fr-FR');
}

export default function InscriptionsPageWrapper() {
  return (
    <Suspense fallback={<div className="p-6">Chargement...</div>}>
      <InscriptionsPage />
    </Suspense>
  );
}

function InscriptionsPage() {
  const searchParams = useSearchParams();
  const isValidationTab = searchParams.get('tab') === 'validation';

  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [selectedEtudiant, setSelectedEtudiant] = useState<Etudiant | null>(null);
  const [selectedRowId, setSelectedRowId] = useState<number | null>(null);
  const [showDebt, setShowDebt] = useState(false);
  const [selectedInscription, setSelectedInscription] = useState<Inscription | null>(null);
  const [selectedInscriptionRowId, setSelectedInscriptionRowId] = useState<number | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<InscriptionFormData>({
    resolver: zodResolver(inscriptionSchema),
    defaultValues: { cycleId: '', specialiteId: '', niveau: '', periode: '', boursier: 'NON' },
  });

  const {
    control: controlValidation,
    handleSubmit: handleSubmitValidation,
    reset: resetValidation,
    formState: { errors: errorsValidation },
  } = useForm<ValidationFormData>({
    resolver: zodResolver(validationSchema),
    defaultValues: { lieuDepot: '', montant: '', banqueId: '', dateVersement: '', numeroRecu: '' },
  });

  // --- Queries ---

  const { data: searchResults = [], isLoading: isSearching } = useQuery({
    queryKey: ['etudiants-search', activeSearch],
    queryFn: async () => {
      if (!activeSearch) return [];
      const res = await api.get(`/etudiants/search?q=${encodeURIComponent(activeSearch)}`);
      return res.data as Etudiant[];
    },
    enabled: activeSearch.length > 0,
  });

  const { data: allEtudiants = [], isLoading: isLoadingAll } = useQuery({
    queryKey: ['etudiants'],
    queryFn: async () => {
      const res = await api.get('/etudiants');
      return res.data as Etudiant[];
    },
  });

  // For validation tab: fetch all inscriptions to display in table
  const { data: allInscriptions = [], isLoading: isLoadingAllInscriptions } = useQuery({
    queryKey: ['inscriptions'],
    queryFn: async () => {
      const res = await api.get('/inscriptions');
      return res.data as Inscription[];
    },
    enabled: isValidationTab,
  });

  // Filter inscriptions by search
  const displayedInscriptions = useMemo(() => {
    if (!activeSearch) return allInscriptions;
    const q = activeSearch.toLowerCase();
    return allInscriptions.filter((insc) => {
      const etud = insc.etudiant;
      if (!etud) return false;
      return (
        etud.matricule?.toLowerCase().includes(q) ||
        etud.nom?.toLowerCase().includes(q) ||
        etud.prenom?.toLowerCase().includes(q)
      );
    });
  }, [allInscriptions, activeSearch]);

  const displayedEtudiants = activeSearch ? searchResults : allEtudiants;
  const isLoadingEtudiants = activeSearch ? isSearching : isLoadingAll;

  const { data: studentInscriptions = [], isLoading: isLoadingInscriptions } = useQuery({
    queryKey: ['inscriptions-etudiant', selectedEtudiant?.id],
    queryFn: async () => {
      if (!selectedEtudiant) return [];
      const res = await api.get(`/inscriptions/etudiant/${selectedEtudiant.id}`);
      return res.data as Inscription[];
    },
    enabled: !!selectedEtudiant && showDebt,
  });

  const { data: allPaiements = [] } = useQuery({
    queryKey: ['paiements-etudiant', selectedEtudiant?.id],
    queryFn: async () => {
      if (!selectedEtudiant || studentInscriptions.length === 0) return [];
      const results: Paiement[] = [];
      for (const insc of studentInscriptions) {
        const res = await api.get(`/paiements/inscription/${insc.id}`);
        results.push(...(res.data as Paiement[]));
      }
      return results;
    },
    enabled: !!selectedEtudiant && showDebt && studentInscriptions.length > 0,
  });

  const { data: allBoursesRabais = [] } = useQuery({
    queryKey: ['bourses-rabais-etudiant', selectedEtudiant?.id],
    queryFn: async () => {
      if (!selectedEtudiant || studentInscriptions.length === 0) return [];
      const results: BourseRabais[] = [];
      for (const insc of studentInscriptions) {
        const res = await api.get(`/bourses-rabais/inscription/${insc.id}`);
        results.push(...(res.data as BourseRabais[]));
      }
      return results;
    },
    enabled: !!selectedEtudiant && showDebt && studentInscriptions.length > 0,
  });

  const paiementsByInscription = useMemo(() => {
    const map: Record<number, Paiement[]> = {};
    for (const p of allPaiements) {
      if (!map[p.inscriptionId]) map[p.inscriptionId] = [];
      map[p.inscriptionId].push(p);
    }
    return map;
  }, [allPaiements]);

  const boursesRabaisByInscription = useMemo(() => {
    const map: Record<number, BourseRabais[]> = {};
    for (const br of allBoursesRabais) {
      if (!map[br.inscriptionId]) map[br.inscriptionId] = [];
      map[br.inscriptionId].push(br);
    }
    return map;
  }, [allBoursesRabais]);

  const { data: cycles = [] } = useQuery({
    queryKey: ['cycles'],
    queryFn: async () => { const res = await api.get('/cycles'); return res.data as Cycle[]; },
  });

  const { data: specialites = [] } = useQuery({
    queryKey: ['specialites'],
    queryFn: async () => { const res = await api.get('/specialites'); return res.data as Specialite[]; },
  });

  const { data: banques = [] } = useQuery({
    queryKey: ['banques'],
    queryFn: async () => { const res = await api.get('/banques'); return res.data as Banque[]; },
  });

  // --- Mutations ---

  const createMutation = useMutation({
    mutationFn: (data: InscriptionFormData) =>
      api.post('/inscriptions', {
        etudiantId: selectedEtudiant?.id,
        cycleId: Number(data.cycleId),
        specialiteId: Number(data.specialiteId),
        niveau: Number(data.niveau),
        periode: data.periode,
        boursier: data.boursier === 'OUI',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inscriptions-etudiant'] });
      toast.success('Etudiant inscrit avec succes');
      reset();
    },
    onError: () => toast.error("Erreur lors de l'inscription"),
  });

  const validateMutation = useMutation({
    mutationFn: (data: ValidationFormData) => {
      if (!selectedInscription) throw new Error('Aucune inscription selectionnee');
      return api.put(`/inscriptions/${selectedInscription.id}/validate`, {
        lieuDepot: data.lieuDepot,
        montant: Number(data.montant),
        banqueId: Number(data.banqueId),
        dateVersement: data.dateVersement,
        numeroRecu: data.numeroRecu,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inscriptions-etudiant'] });
      queryClient.invalidateQueries({ queryKey: ['inscriptions'] });
      toast.success('Inscription validee avec succes');
      resetValidation();
      setSelectedInscription(null);
      setSelectedInscriptionRowId(null);
    },
    onError: () => toast.error('Erreur lors de la validation'),
  });

  // --- Handlers ---

  const handleSelectEtudiant = (etudiant: Etudiant) => {
    setSelectedRowId(etudiant.id);
    setSelectedEtudiant(etudiant);
    setShowDebt(false);
    setSelectedInscription(null);
    setSelectedInscriptionRowId(null);
  };

  const handleSelectInscriptionRow = (insc: Inscription) => {
    setSelectedInscriptionRowId(insc.id);
    setSelectedInscription(insc);
    if (insc.etudiant) {
      setSelectedEtudiant(insc.etudiant);
    }
    resetValidation({
      lieuDepot: insc.lieuDepot || '',
      montant: String(insc.montantInscription || 0),
      banqueId: insc.banque ? String(insc.banque.id) : '',
      dateVersement: insc.dateVersement || '',
      numeroRecu: insc.numeroRecu || '',
    });
  };

  const handleCheckSolvabilite = () => {
    if (!selectedEtudiant) {
      toast.error('Veuillez selectionner un etudiant');
      return;
    }
    setShowDebt(true);
  };

  const handleSearch = () => {
    setActiveSearch(searchQuery);
  };

  const onSubmit = (data: InscriptionFormData) => {
    if (!selectedEtudiant) {
      toast.error('Veuillez selectionner un etudiant');
      return;
    }
    createMutation.mutate(data);
  };

  const onSubmitValidation = (data: ValidationFormData) => {
    if (!selectedInscription) {
      toast.error('Veuillez selectionner une inscription a valider');
      return;
    }
    validateMutation.mutate(data);
  };

  const handleCancel = () => {
    setSelectedEtudiant(null);
    setSelectedRowId(null);
    setShowDebt(false);
    setSelectedInscription(null);
    setSelectedInscriptionRowId(null);
    reset();
    resetValidation();
  };

  const handlePrintPreinscription = () => {
    if (!selectedEtudiant) {
      toast.error('Veuillez selectionner un etudiant');
      return;
    }
    const lastInscription = studentInscriptions[studentInscriptions.length - 1];
    if (!lastInscription) {
      toast.error('Aucune inscription trouvee');
      return;
    }
    window.open(`/api/inscriptions/${lastInscription.id}/recu-preinscription`, '_blank');
  };

  const handlePrintInscription = () => {
    if (!selectedInscription) {
      toast.error('Veuillez selectionner une inscription');
      return;
    }
    window.open(`/api/inscriptions/${selectedInscription.id}/recu-inscription`, '_blank');
  };

  const handleSelectDebtRow = (insc: Inscription) => {
    if (insc.validee) {
      toast.error('Cette inscription est deja validee');
      return;
    }
    setSelectedInscription(insc);
    setSelectedInscriptionRowId(insc.id);
    resetValidation({
      lieuDepot: insc.lieuDepot || '',
      montant: String(insc.montantInscription || 0),
      banqueId: insc.banque ? String(insc.banque.id) : '',
      dateVersement: insc.dateVersement || '',
      numeroRecu: insc.numeroRecu || '',
    });
  };

  const LBL = 'text-xs w-20 shrink-0 text-right';

  // =====================================================
  // VALIDATION TAB
  // =====================================================
  if (isValidationTab) {
    return (
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center gap-3">
          <CheckCircle className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Validation et encaissement des frais d&apos;inscription</h1>
            <p className="text-sm text-muted-foreground">Exercice : 2025/2026</p>
          </div>
        </div>

        {/* Rechercher un etudiant */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Identification etudiant - Rechercher un etudiant</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <Label className="text-xs w-12 shrink-0 text-right">Nom :</Label>
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="h-8 flex-1 max-w-md text-sm"
                placeholder="Rechercher par nom, prenom, matricule..."
              />
              <Button variant="outline" size="sm" onClick={handleCheckSolvabilite} disabled={!selectedEtudiant}>
                Verifier la solvabilite anterieure/en cours
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Tableau des dettes anterieures et des encours */}
        {showDebt && selectedEtudiant && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Tableau des dettes anterieures et des encours</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {isLoadingInscriptions ? (
                <div className="flex items-center justify-center py-6">
                  <Loader2 className="h-5 w-5 animate-spin text-primary" />
                  <span className="ml-2 text-sm text-muted-foreground">Chargement...</span>
                </div>
              ) : studentInscriptions.length === 0 ? (
                <div className="text-center py-6 text-muted-foreground text-sm">
                  Aucune inscription anterieure trouvee.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        <TableHead className="font-semibold text-xs">Exercice</TableHead>
                        <TableHead className="font-semibold text-xs">Specialite</TableHead>
                        <TableHead className="font-semibold text-xs">Niveau</TableHead>
                        <TableHead className="font-semibold text-xs">Periode</TableHead>
                        <TableHead className="font-semibold text-xs">Redoublant</TableHead>
                        <TableHead className="font-semibold text-xs">Demission</TableHead>
                        <TableHead className="font-semibold text-xs">Moratoire</TableHead>
                        <TableHead className="font-semibold text-xs text-right">Montant a payer</TableHead>
                        <TableHead className="font-semibold text-xs text-right">Montant paye</TableHead>
                        <TableHead className="font-semibold text-xs text-right">Bourse</TableHead>
                        <TableHead className="font-semibold text-xs text-right">Rabais</TableHead>
                        <TableHead className="font-semibold text-xs text-right bg-red-50">Reste a payer</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {studentInscriptions.map((insc) => {
                        const paiements = paiementsByInscription[insc.id] || [];
                        const boursesRabais = boursesRabaisByInscription[insc.id] || [];
                        const montantAPayer = insc.montantInscription || 0;
                        const montantPaye = paiements.reduce((sum, p) => sum + (p.montant || 0), 0);
                        const totalBourse = boursesRabais
                          .filter(() => insc.boursier)
                          .reduce((sum, item) => sum + (item.montant || 0), 0);
                        const totalRabais = boursesRabais
                          .filter(() => !insc.boursier)
                          .reduce((sum, item) => sum + (item.montant || 0), 0);
                        const totalBoursesRabais = boursesRabais.reduce((sum, br) => sum + (br.montant || 0), 0);
                        const resteAPayer = montantAPayer - montantPaye - totalBoursesRabais;

                        return (
                          <TableRow key={insc.id} className="text-xs hover:bg-blue-50">
                            <TableCell>{insc.anneeAcademique?.libelle || '-'}</TableCell>
                            <TableCell>{insc.specialite?.libelle || '-'}</TableCell>
                            <TableCell>{insc.niveau}</TableCell>
                            <TableCell>{insc.periode || '-'}</TableCell>
                            <TableCell>{insc.redoublant ? 'Oui' : 'Non'}</TableCell>
                            <TableCell>{insc.demission ? 'Oui' : 'Non'}</TableCell>
                            <TableCell>{insc.moratoire ? 'Oui' : 'Non'}</TableCell>
                            <TableCell className="text-right">{formatMontant(montantAPayer)}</TableCell>
                            <TableCell className="text-right">{formatMontant(montantPaye)}</TableCell>
                            <TableCell className="text-right">{formatMontant(totalBourse)}</TableCell>
                            <TableCell className="text-right">{formatMontant(totalRabais)}</TableCell>
                            <TableCell className={`text-right font-semibold ${resteAPayer > 0 ? 'text-red-600' : 'text-green-600'}`}>
                              {formatMontant(resteAPayer)}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Inscriptions table (Matricule, Nom, Prenom, Sexe, Code cycle, Code specialite, Niveau, Code periode, Boursier) */}
        <Card>
          <CardContent className="p-0">
            <div className="max-h-[280px] overflow-y-auto">
              {isLoadingAllInscriptions ? (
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
                      <TableHead className="font-semibold text-xs">Code cycle</TableHead>
                      <TableHead className="font-semibold text-xs">Code specialite</TableHead>
                      <TableHead className="font-semibold text-xs">Niveau</TableHead>
                      <TableHead className="font-semibold text-xs">Code periode</TableHead>
                      <TableHead className="font-semibold text-xs">Boursier</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {displayedInscriptions.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={9} className="text-center py-6 text-muted-foreground text-sm">
                          Aucune inscription trouvee.
                        </TableCell>
                      </TableRow>
                    ) : (
                      displayedInscriptions.map((insc) => (
                        <TableRow
                          key={insc.id}
                          className={`cursor-pointer text-xs ${
                            selectedInscriptionRowId === insc.id ? 'bg-blue-600 text-white hover:bg-blue-600' : 'hover:bg-blue-50'
                          }`}
                          onClick={() => handleSelectInscriptionRow(insc)}
                        >
                          <TableCell>{insc.etudiant?.matricule || '-'}</TableCell>
                          <TableCell>{insc.etudiant?.nom || '-'}</TableCell>
                          <TableCell>{insc.etudiant?.prenom || '-'}</TableCell>
                          <TableCell>{insc.etudiant?.sexe || '-'}</TableCell>
                          <TableCell>{insc.cycle?.code || '-'}</TableCell>
                          <TableCell>{insc.specialite?.code || '-'}</TableCell>
                          <TableCell>{insc.niveau}</TableCell>
                          <TableCell>{insc.codePeriode || insc.periode || '-'}</TableCell>
                          <TableCell>{insc.boursier ? 'OUI' : 'NON'}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Quitter button */}
        <div className="flex items-center justify-center">
          <Button variant="outline" size="sm" onClick={handleCancel}>
            Quitter
          </Button>
        </div>

        {/* Bottom: Cycle, Specialite read-only + Niveau, Periode + Encaissement fields */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex gap-4">
              {/* Left: info + encaissement */}
              <div className="flex-1 space-y-3">
                {/* Cycle (read-only) */}
                <div className="flex items-center gap-3">
                  <Label className={LBL}>Cycle :</Label>
                  <Input
                    value={selectedInscription?.cycle?.libelle || ''}
                    disabled
                    className="h-8 flex-1 max-w-lg text-sm bg-gray-50"
                  />
                </div>

                {/* Specialite (read-only) + Niveau + Periode */}
                <div className="flex items-center gap-3">
                  <Label className={LBL}>Specialite :</Label>
                  <Input
                    value={selectedInscription?.specialite?.libelle || ''}
                    disabled
                    className="h-8 flex-1 text-sm bg-gray-50"
                  />
                  <Label className="text-xs w-16 shrink-0 text-right">Niveau :</Label>
                  <Input
                    value={selectedInscription ? String(selectedInscription.niveau) : ''}
                    disabled
                    className="h-8 w-16 text-sm bg-gray-50"
                  />
                  <Label className="text-xs w-16 shrink-0 text-right">Periode :</Label>
                  <Input
                    value={selectedInscription?.periode || ''}
                    disabled
                    className="h-8 w-40 text-sm bg-gray-50"
                  />
                </div>

                {/* Lieu de depot + Montant */}
                <div className="flex items-center gap-3">
                  <Label className={LBL}>Lieu de depot :</Label>
                  <Controller
                    name="lieuDepot"
                    control={controlValidation}
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger className="h-8 w-48 text-sm">
                          <SelectValue placeholder="Selectionner" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="CAISSE">CAISSE</SelectItem>
                          <SelectItem value="BANQUE">BANQUE</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                  <Label className="text-xs w-16 shrink-0 text-right">Montant :</Label>
                  <Controller
                    name="montant"
                    control={controlValidation}
                    render={({ field }) => (
                      <Input type="number" className="h-8 w-32 text-sm bg-green-100 text-green-800 font-semibold" {...field} />
                    )}
                  />
                </div>
                {(errorsValidation.lieuDepot || errorsValidation.montant) && (
                  <p className="text-xs text-red-500 ml-[92px]">
                    {errorsValidation.lieuDepot?.message || errorsValidation.montant?.message}
                  </p>
                )}

                {/* Banque + Date versement + N Recu bancaire */}
                <div className="flex items-center gap-3">
                  <Label className={LBL}>Banque :</Label>
                  <Controller
                    name="banqueId"
                    control={controlValidation}
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger className="h-8 w-48 text-sm">
                          <SelectValue placeholder="Selectionner" />
                        </SelectTrigger>
                        <SelectContent>
                          {banques.map((b) => (
                            <SelectItem key={b.id} value={String(b.id)}>{b.nom}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  <Label className="text-xs w-24 shrink-0 text-right">Date versement :</Label>
                  <Controller
                    name="dateVersement"
                    control={controlValidation}
                    render={({ field }) => <Input type="date" className="h-8 w-36 text-sm" {...field} />}
                  />
                  <Label className="text-xs w-24 shrink-0 text-right">N. Recu bancaire :</Label>
                  <Controller
                    name="numeroRecu"
                    control={controlValidation}
                    render={({ field }) => <Input className="h-8 w-36 text-sm" {...field} />}
                  />
                </div>
                {(errorsValidation.banqueId || errorsValidation.dateVersement || errorsValidation.numeroRecu) && (
                  <p className="text-xs text-red-500 ml-[92px]">
                    {errorsValidation.banqueId?.message || errorsValidation.dateVersement?.message || errorsValidation.numeroRecu?.message}
                  </p>
                )}
              </div>

              {/* Right: action buttons */}
              <div className="w-56 shrink-0 space-y-2">
                <Button
                  size="sm"
                  className="w-full justify-start text-xs"
                  onClick={handleSubmitValidation(onSubmitValidation)}
                  disabled={!selectedInscription || selectedInscription.validee || validateMutation.isPending}
                >
                  {validateMutation.isPending && <Loader2 className="mr-1 h-3 w-3 animate-spin" />}
                  Valider l&apos;inscription
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start text-xs"
                  onClick={handlePrintInscription}
                  disabled={!selectedInscription}
                >
                  <Printer className="mr-1 h-3 w-3" />
                  Imprimer le recu d&apos;inscription
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // =====================================================
  // INSCRIPTION TAB (default)
  // =====================================================
  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <UserCheck className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Inscription academique des etudiants</h1>
          <p className="text-sm text-muted-foreground">Exercice : 2025/2026</p>
        </div>
      </div>

      {/* Rechercher un etudiant */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Identification etudiant - Rechercher un etudiant</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3">
            <Label className="text-xs w-12 shrink-0 text-right">Nom :</Label>
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="h-8 flex-1 max-w-md text-sm"
              placeholder="Rechercher par nom, prenom, matricule..."
            />
            <Button size="sm" onClick={handleSearch}>
              <Search className="mr-1 h-4 w-4" />
              Rechercher
            </Button>
            <Button variant="outline" size="sm" onClick={handleCheckSolvabilite} disabled={!selectedEtudiant}>
              Verifier la solvabilite anterieure/en cours
            </Button>
          </div>
          {selectedEtudiant && (
            <div className="mt-2 p-2 bg-blue-50 rounded text-xs">
              <span className="font-semibold">Etudiant selectionne : </span>
              {selectedEtudiant.matricule} - {selectedEtudiant.nom} {selectedEtudiant.prenom}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tableau des dettes anterieures et des encours */}
      {showDebt && selectedEtudiant && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Tableau des dettes anterieures et des encours</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {isLoadingInscriptions ? (
              <div className="flex items-center justify-center py-6">
                <Loader2 className="h-5 w-5 animate-spin text-primary" />
                <span className="ml-2 text-sm text-muted-foreground">Chargement...</span>
              </div>
            ) : studentInscriptions.length === 0 ? (
              <div className="text-center py-6 text-muted-foreground text-sm">
                Aucune inscription anterieure trouvee.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="font-semibold text-xs">Exercice</TableHead>
                      <TableHead className="font-semibold text-xs">Specialite</TableHead>
                      <TableHead className="font-semibold text-xs">Niveau</TableHead>
                      <TableHead className="font-semibold text-xs">Periode</TableHead>
                      <TableHead className="font-semibold text-xs">Redoublant</TableHead>
                      <TableHead className="font-semibold text-xs">Demission</TableHead>
                      <TableHead className="font-semibold text-xs">Moratoire</TableHead>
                      <TableHead className="font-semibold text-xs text-right">Montant a payer</TableHead>
                      <TableHead className="font-semibold text-xs text-right">Montant paye</TableHead>
                      <TableHead className="font-semibold text-xs text-right">Bourse</TableHead>
                      <TableHead className="font-semibold text-xs text-right">Rabais</TableHead>
                      <TableHead className="font-semibold text-xs text-right bg-red-50">Reste a payer</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {studentInscriptions.map((insc) => {
                      const paiements = paiementsByInscription[insc.id] || [];
                      const boursesRabais = boursesRabaisByInscription[insc.id] || [];
                      const montantAPayer = insc.montantInscription || 0;
                      const montantPaye = paiements.reduce((sum, p) => sum + (p.montant || 0), 0);
                      const totalBourse = boursesRabais
                        .filter(() => insc.boursier)
                        .reduce((sum, item) => sum + (item.montant || 0), 0);
                      const totalRabais = boursesRabais
                        .filter(() => !insc.boursier)
                        .reduce((sum, item) => sum + (item.montant || 0), 0);
                      const totalBoursesRabais = boursesRabais.reduce((sum, br) => sum + (br.montant || 0), 0);
                      const resteAPayer = montantAPayer - montantPaye - totalBoursesRabais;

                      return (
                        <TableRow
                          key={insc.id}
                          className={`cursor-pointer text-xs ${
                            selectedInscriptionRowId === insc.id ? 'bg-blue-600 text-white hover:bg-blue-600' : 'hover:bg-blue-50'
                          }`}
                          onClick={() => handleSelectDebtRow(insc)}
                        >
                          <TableCell>{insc.anneeAcademique?.libelle || '-'}</TableCell>
                          <TableCell>{insc.specialite?.libelle || '-'}</TableCell>
                          <TableCell>{insc.niveau}</TableCell>
                          <TableCell>{insc.periode || '-'}</TableCell>
                          <TableCell>{insc.redoublant ? 'Oui' : 'Non'}</TableCell>
                          <TableCell>{insc.demission ? 'Oui' : 'Non'}</TableCell>
                          <TableCell>{insc.moratoire ? 'Oui' : 'Non'}</TableCell>
                          <TableCell className="text-right">{formatMontant(montantAPayer)}</TableCell>
                          <TableCell className="text-right">{formatMontant(montantPaye)}</TableCell>
                          <TableCell className="text-right">{formatMontant(totalBourse)}</TableCell>
                          <TableCell className="text-right">{formatMontant(totalRabais)}</TableCell>
                          <TableCell className={`text-right font-semibold ${
                            selectedInscriptionRowId === insc.id ? '' : (resteAPayer > 0 ? 'text-red-600' : 'text-green-600')
                          }`}>
                            {formatMontant(resteAPayer)}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Student list table */}
      <Card>
        <CardContent className="p-0">
          <div className="max-h-[280px] overflow-y-auto">
            {isLoadingEtudiants ? (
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
                    <TableHead className="font-semibold text-xs">Lieu Naissance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {displayedEtudiants.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-6 text-muted-foreground text-sm">
                        Aucun etudiant trouve.
                      </TableCell>
                    </TableRow>
                  ) : (
                    displayedEtudiants.map((etudiant) => (
                      <TableRow
                        key={etudiant.id}
                        className={`cursor-pointer text-xs ${
                          selectedRowId === etudiant.id ? 'bg-blue-600 text-white hover:bg-blue-600' : 'hover:bg-blue-50'
                        }`}
                        onClick={() => handleSelectEtudiant(etudiant)}
                      >
                        <TableCell>{etudiant.matricule}</TableCell>
                        <TableCell>{etudiant.nom}</TableCell>
                        <TableCell>{etudiant.prenom}</TableCell>
                        <TableCell>{etudiant.sexe}</TableCell>
                        <TableCell>
                          {etudiant.dateNaissance
                            ? new Date(etudiant.dateNaissance).toLocaleDateString('fr-FR')
                            : '-'}
                        </TableCell>
                        <TableCell>{etudiant.lieuNaissance || '-'}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Buttons: Inscrivez + Quitter */}
      <div className="flex items-center justify-center gap-4">
        <Button size="sm" onClick={handleSubmit(onSubmit)} disabled={createMutation.isPending || !selectedEtudiant}>
          {createMutation.isPending && <Loader2 className="mr-1 h-4 w-4 animate-spin" />}
          Inscrivez l&apos;etudiant
        </Button>
        <Button variant="outline" size="sm" onClick={handleCancel}>
          Quitter
        </Button>
      </div>

      {/* Bottom: Cycle, Specialite, Niveau, Periode, Boursier + right side buttons */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4">
            {/* Left: form fields */}
            <div className="flex-1 space-y-3">
              {/* Cycle */}
              <div className="flex items-center gap-3">
                <Label className={LBL}>Cycle :</Label>
                <Controller
                  name="cycleId"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className="h-8 flex-1 max-w-lg text-sm">
                        <SelectValue placeholder="Selectionner un cycle" />
                      </SelectTrigger>
                      <SelectContent>
                        {cycles.map((c) => (
                          <SelectItem key={c.id} value={String(c.id)}>{c.libelle}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              {errors.cycleId && <p className="text-xs text-red-500 ml-[92px]">{errors.cycleId.message}</p>}

              {/* Specialite */}
              <div className="flex items-center gap-3">
                <Label className={LBL}>Specialite :</Label>
                <Controller
                  name="specialiteId"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className="h-8 flex-1 text-sm">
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

              {/* Niveau + Periode + Boursier */}
              <div className="flex items-center gap-3">
                <Label className={LBL}>Niveau :</Label>
                <Controller
                  name="niveau"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className="h-8 w-24 text-sm">
                        <SelectValue placeholder="..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1</SelectItem>
                        <SelectItem value="2">2</SelectItem>
                        <SelectItem value="3">3</SelectItem>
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
                      <SelectTrigger className="h-8 w-44 text-sm">
                        <SelectValue placeholder="Selectionner" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="COURS DU JOUR">COURS DU JOUR</SelectItem>
                        <SelectItem value="COURS DU SOIR">COURS DU SOIR</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
                <Label className="text-xs w-16 shrink-0 text-right">Boursier :</Label>
                <Controller
                  name="boursier"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className="h-8 w-24 text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="OUI">OUI</SelectItem>
                        <SelectItem value="NON">NON</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              {(errors.niveau || errors.periode || errors.boursier) && (
                <p className="text-xs text-red-500 ml-[92px]">
                  {errors.niveau?.message || errors.periode?.message || errors.boursier?.message}
                </p>
              )}
            </div>

            {/* Right: action buttons */}
            <div className="w-60 shrink-0 space-y-2">
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start text-xs"
                disabled
              >
                Valider l&apos;inscription academique
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start text-xs"
                onClick={handlePrintPreinscription}
                disabled={!selectedEtudiant || studentInscriptions.length === 0}
              >
                <Printer className="mr-1 h-3 w-3" />
                Imprimer le recu de preinscription
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start text-xs"
                onClick={handleCancel}
              >
                Annuler
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
