/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { Etudiant, Inscription, Paiement, TypePaiement, Banque, TrancheScolarite } from '@/types';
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Search, Loader2, Plus, Save, X, Printer } from 'lucide-react';

const formatMontant = (montant: number) =>
  new Intl.NumberFormat('fr-FR').format(montant) + ' FCFA';

const paiementSchema = z.object({
  typePaiementId: z.string().min(1, 'Le type de paiement est requis'),
  montant: z.coerce.number().min(1, 'Le montant est requis'),
  banqueId: z.string().min(1, 'La banque est requise'),
  lieuDepot: z.string().optional(),
  dateVersement: z.string().min(1, 'La date de versement est requise'),
  numeroRecu: z.string().optional(),
  observation: z.string().optional(),
});

type PaiementFormData = z.infer<typeof paiementSchema>;

export default function PaiementsPage() {
  const queryClient = useQueryClient();
  const [matriculeSearch, setMatriculeSearch] = useState('');
  const [searchTrigger, setSearchTrigger] = useState('');
  const [selectedEtudiant, setSelectedEtudiant] = useState<Etudiant | null>(null);
  const [selectedInscription, setSelectedInscription] = useState<Inscription | null>(null);
  const [currentDate, setCurrentDate] = useState('');
  const [currentTime, setCurrentTime] = useState('');
  const [, setIsNewMode] = useState(false);
  const [receiptHtml, setReceiptHtml] = useState('');
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [isPrintingReceipt, setIsPrintingReceipt] = useState(false);
  const [lastCreatedPaymentId, setLastCreatedPaymentId] = useState<number | null>(null);

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm<PaiementFormData>({
    resolver: zodResolver(paiementSchema),
    defaultValues: {
      typePaiementId: '',
      montant: 0,
      banqueId: '',
      lieuDepot: '',
      dateVersement: new Date().toISOString().substring(0, 10),
      numeroRecu: '',
      observation: '',
    },
  });

  useEffect(() => {
    const updateDateTime = () => {
      const now = new Date();
      setCurrentDate(now.toLocaleDateString('fr-FR'));
      setCurrentTime(now.toLocaleTimeString('fr-FR'));
    };
    updateDateTime();
    const interval = setInterval(updateDateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Search students by matricule - triggered by button or Enter
  const { data: searchResults = [], isLoading: isSearching } = useQuery({
    queryKey: ['etudiants-search', searchTrigger],
    queryFn: async () => {
      if (!searchTrigger) return [];
      const res = await api.get(`/etudiants/search?q=${encodeURIComponent(searchTrigger)}`);
      return res.data as Etudiant[];
    },
    enabled: searchTrigger.length > 0,
  });

  // Fetch student inscriptions
  const { data: studentInscriptions = [] } = useQuery({
    queryKey: ['inscriptions-etudiant', selectedEtudiant?.id],
    queryFn: async () => {
      if (!selectedEtudiant) return [];
      const res = await api.get(`/inscriptions/etudiant/${selectedEtudiant.id}`);
      return res.data as Inscription[];
    },
    enabled: !!selectedEtudiant,
  });

  // Auto-select first inscription
  useEffect(() => {
    if (studentInscriptions.length > 0 && !selectedInscription) {
      setSelectedInscription(studentInscriptions[0]);
    }
  }, [studentInscriptions, selectedInscription]);

  // Fetch all payments
  const { data: allPaiements = [], isLoading: isLoadingPaiements } = useQuery({
    queryKey: ['paiements'],
    queryFn: async () => {
      const res = await api.get('/paiements');
      return res.data as Paiement[];
    },
  });

  // Fetch payments for selected inscription
  const { data: inscriptionPaiements = [] } = useQuery({
    queryKey: ['paiements-inscription', selectedInscription?.id],
    queryFn: async () => {
      if (!selectedInscription) return [];
      const res = await api.get(`/paiements/inscription/${selectedInscription.id}`);
      return res.data as Paiement[];
    },
    enabled: !!selectedInscription,
  });

  // Fetch tranches
  const { data: tranches = [] } = useQuery({
    queryKey: ['tranches-scolarite'],
    queryFn: async () => {
      const res = await api.get('/tranches-scolarite');
      return res.data as TrancheScolarite[];
    },
  });

  // Dropdown data
  const { data: typesPaiement = [] } = useQuery({
    queryKey: ['types-paiement'],
    queryFn: async () => {
      const res = await api.get('/types-paiement');
      return res.data as TypePaiement[];
    },
  });

  const { data: banques = [] } = useQuery({
    queryKey: ['banques'],
    queryFn: async () => {
      const res = await api.get('/banques');
      return res.data as Banque[];
    },
  });

  // Create payment
  const createMutation = useMutation({
    mutationFn: (data: PaiementFormData) =>
      api.post('/paiements', {
        inscriptionId: selectedInscription?.id,
        typePaiementId: Number(data.typePaiementId),
        banqueId: Number(data.banqueId),
        montant: data.montant,
        datePaiement: data.dateVersement,
        lieuDepot: data.lieuDepot,
        dateVersement: data.dateVersement,
        numeroRecu: data.numeroRecu,
        observation: data.observation,
      }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['paiements'] });
      queryClient.invalidateQueries({ queryKey: ['paiements-inscription'] });
      queryClient.invalidateQueries({ queryKey: ['inscriptions-etudiant'] });
      const newId = res.data?.id;
      setLastCreatedPaymentId(newId);
      toast.success('Paiement enregistre avec succes');
      resetForm();
      if (newId && window.confirm('Voulez-vous imprimer le recu maintenant ?')) {
        handlePrintReceipt(newId);
      }
    },
    onError: () => toast.error('Erreur lors de l\'enregistrement du paiement'),
  });

  // Calculate financial info
  const totalPaye = inscriptionPaiements.reduce((sum, p) => sum + (p.montant || 0), 0);
  const montantAPayer = selectedInscription?.montantInscription || 0;
  const resteAPayer = montantAPayer - totalPaye;

  // Get tranches for this inscription
  const inscriptionTranches = useMemo(() => {
    if (!selectedInscription) return [];
    return tranches.filter((t: any) =>
      t.specialite?.id === selectedInscription.specialite?.id
    );
  }, [tranches, selectedInscription]);

  const trancheRestes = useMemo(() => {
    return inscriptionTranches.slice(0, 3).map((t: any) => ({
      label: t.libelle,
      montant: t.montant,
    }));
  }, [inscriptionTranches]);

  const handleSelectEtudiant = (etudiant: Etudiant) => {
    setSelectedEtudiant(etudiant);
    setSelectedInscription(null);
    setMatriculeSearch(etudiant.matricule);
    setSearchTrigger('');
    setIsNewMode(true);
    toast.success(`Etudiant selectionne: ${etudiant.nom} ${etudiant.prenom}`);
  };

  const handleRechercherMatricule = useCallback(() => {
    if (!matriculeSearch.trim()) {
      toast.error('Veuillez entrer un matricule');
      return;
    }
    setSearchTrigger(matriculeSearch.trim());
  }, [matriculeSearch]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleRechercherMatricule();
    }
  };

  const resetForm = () => {
    reset({
      typePaiementId: '',
      montant: 0,
      banqueId: '',
      lieuDepot: '',
      dateVersement: new Date().toISOString().substring(0, 10),
      numeroRecu: '',
      observation: '',
    });
  };

  const handleNouveau = () => {
    setSelectedEtudiant(null);
    setSelectedInscription(null);
    setMatriculeSearch('');
    setSearchTrigger('');
    setIsNewMode(true);
    resetForm();
    toast.success('Nouveau paiement - saisissez un matricule');
  };

  const handleAnnuler = () => {
    setSelectedEtudiant(null);
    setSelectedInscription(null);
    setMatriculeSearch('');
    setSearchTrigger('');
    setIsNewMode(false);
    resetForm();
  };

  const onSubmit = (data: PaiementFormData) => {
    if (!selectedInscription) {
      toast.error('Veuillez rechercher et selectionner un etudiant d\'abord');
      return;
    }
    createMutation.mutate(data);
  };

  const handlePrintReceipt = async (paymentId: number) => {
    if (isPrintingReceipt) return;
    try {
      setIsPrintingReceipt(true);
      const res = await api.get(`/paiements/${paymentId}/receipt`);
      const data = res.data;
      if (data?.html) {
        setReceiptHtml(data.html);
        setShowReceiptModal(true);
      } else {
        toast.error('Erreur lors de la generation du recu');
      }
    } catch {
      toast.error('Erreur lors de la generation du recu');
    } finally {
      setIsPrintingReceipt(false);
    }
  };

  const openPrintWindow = () => {
    const printWin = window.open('', '_blank');
    if (!printWin) {
      toast.error('Veuillez autoriser les popups pour imprimer');
      return;
    }
    printWin.document.write(`
      <html>
        <head>
          <title>Recu de Paiement</title>
          <style>
            @page { size: A4 landscape; margin: 1cm; }
            body { font-family: Arial, sans-serif; margin: 0; padding: 0; }
            @media print {
              body { margin: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
              .no-print { display: none !important; }
            }
            @media screen {
              body { background: #f0f0f0; padding: 20px; }
            }
          </style>
        </head>
        <body>
          ${receiptHtml}
          <div class="no-print" style="text-align:center;margin-top:30px;background:white;padding:20px;">
            <button onclick="window.print();setTimeout(()=>window.close(),2000)" style="padding:10px 20px;background:#007bff;color:white;border:none;border-radius:5px;cursor:pointer;margin-right:10px;">Imprimer & Fermer</button>
            <button onclick="window.close()" style="padding:10px 20px;background:#6c757d;color:white;border:none;border-radius:5px;cursor:pointer;">Fermer</button>
            <div style="margin-top:15px;font-size:12px;color:#666;">
              <p><strong>Instructions :</strong></p>
              <ul style="text-align:left;max-width:500px;margin:0 auto;">
                <li>Format <strong>A4 Paysage</strong></li>
                <li>2 exemplaires cote a cote</li>
                <li><strong>Gauche :</strong> Exemplaire parents</li>
                <li><strong>Droite :</strong> Exemplaire ecole</li>
              </ul>
            </div>
          </div>
        </body>
      </html>
    `);
    printWin.document.close();
  };

  // Show search results dropdown
  const showResults = searchTrigger && searchResults.length > 0 && !selectedEtudiant;
  const showNoResults = searchTrigger && !isSearching && searchResults.length === 0 && !selectedEtudiant;

  return (
    <div className="space-y-3">
      {/* Title bar */}
      <div className="bg-primary text-primary-foreground px-4 py-2 rounded-t-md text-sm font-semibold">
        GPS : PAIEMENT SCOLARITE, FRAIS DIVERS - EXERCICE : 2025/2026
      </div>

      {/* Top action bar */}
      <div className="flex items-start gap-4">
        {/* Left: Action buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleNouveau}>
            <Plus className="mr-1 h-4 w-4" />
            Nouveau
          </Button>
          <Button
            size="sm"
            onClick={handleSubmit(onSubmit)}
            disabled={createMutation.isPending || !selectedInscription}
          >
            {createMutation.isPending ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Save className="mr-1 h-4 w-4" />}
            Enregistrer
          </Button>
          <Button variant="outline" size="sm" onClick={handleAnnuler}>
            <X className="mr-1 h-4 w-4" />
            Annuler
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={isPrintingReceipt || !lastCreatedPaymentId}
            onClick={() => lastCreatedPaymentId && handlePrintReceipt(lastCreatedPaymentId)}
          >
            {isPrintingReceipt ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Printer className="mr-1 h-4 w-4" />}
            Imprimer Recu
          </Button>
        </div>

        {/* Center: Dette année antérieure */}
        <div className="border rounded-md px-4 py-2 text-center min-w-[180px]">
          <div className="text-xs font-semibold text-muted-foreground">Dette annee anterieure</div>
          <div className="text-lg font-bold text-red-600">0</div>
        </div>

        {/* Reste à payer année en cours */}
        <div className="border rounded-md px-3 py-2">
          <div className="text-xs font-semibold text-muted-foreground mb-1">Reste a payer annee en cours</div>
          <div className="flex gap-4 text-center">
            <div>
              <div className="text-[10px] text-muted-foreground">Tranche1</div>
              <div className="text-sm font-bold">{trancheRestes[0] ? formatMontant(trancheRestes[0].montant) : '0'}</div>
            </div>
            <div>
              <div className="text-[10px] text-muted-foreground">Tranche2</div>
              <div className="text-sm font-bold">{trancheRestes[1] ? formatMontant(trancheRestes[1].montant) : '0'}</div>
            </div>
            <div>
              <div className="text-[10px] text-muted-foreground">Tranche3</div>
              <div className="text-sm font-bold">{trancheRestes[2] ? formatMontant(trancheRestes[2].montant) : '0'}</div>
            </div>
            <div>
              <div className="text-[10px] text-muted-foreground">Reste a payer Total</div>
              <div className="text-sm font-bold text-red-600">{selectedInscription ? formatMontant(resteAPayer) : '0'}</div>
            </div>
          </div>
        </div>

        {/* Right: Nbre rame reçu, Bourse, Rabais */}
        <div className="border rounded-md px-3 py-2 text-xs space-y-0.5 min-w-[140px]">
          <div className="flex justify-between gap-2">
            <span className="font-semibold">Nbre rame recu :</span>
            <span>0</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="font-semibold">Bourse :</span>
            <span>{selectedInscription?.boursier ? 'Oui' : ''}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="font-semibold">Rabais :</span>
            <span></span>
          </div>
        </div>
      </div>

      {/* CAISSE DU + Heure */}
      <div className="flex items-center justify-between">
        <div className="text-sm font-bold">
          CAISSE DU : <span className="ml-2">{currentDate}</span>
        </div>
        <div className="text-sm font-bold">
          Heure : <span className="ml-2 text-lg">{currentTime}</span>
        </div>
      </div>

      {/* Main content: Table left + Form right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left: Payments table */}
        <div className="lg:col-span-2">
          <div className="rounded-md border">
            <div className="max-h-[350px] overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-blue-800 hover:bg-blue-800">
                    <TableHead className="font-semibold text-white">Numero</TableHead>
                    <TableHead className="font-semibold text-white">Matricule</TableHead>
                    <TableHead className="font-semibold text-white">Nom</TableHead>
                    <TableHead className="font-semibold text-white">Prenom</TableHead>
                    <TableHead className="font-semibold text-white">Type Paiement</TableHead>
                    <TableHead className="font-semibold text-white">Montant</TableHead>
                    <TableHead className="font-semibold text-white w-10"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoadingPaiements ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        <Loader2 className="h-5 w-5 animate-spin inline mr-2" />
                        Chargement...
                      </TableCell>
                    </TableRow>
                  ) : allPaiements.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                        Aucun paiement enregistre.
                      </TableCell>
                    </TableRow>
                  ) : (
                    allPaiements.map((p, index) => (
                      <TableRow key={p.id}>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell>{(p as any).etudiant?.matricule || p.inscription?.etudiant?.matricule || '-'}</TableCell>
                        <TableCell>{(p as any).etudiant?.nom || p.inscription?.etudiant?.nom || '-'}</TableCell>
                        <TableCell>{(p as any).etudiant?.prenom || p.inscription?.etudiant?.prenom || '-'}</TableCell>
                        <TableCell>{p.typePaiement?.libelle || '-'}</TableCell>
                        <TableCell>{formatMontant(p.montant || 0)}</TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0"
                            onClick={() => handlePrintReceipt(p.id)}
                            title="Imprimer le recu"
                          >
                            <Printer className="h-3 w-3" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>

          {/* Bottom: Situation financière */}
          {selectedInscription && (
            <div className="mt-4">
              <div className="text-sm font-bold mb-1 underline">
                Situation financiere globale de l&apos;etudiant selectionne
              </div>
              <div className="rounded-md border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-blue-800 hover:bg-blue-800">
                      <TableHead className="font-semibold text-white text-xs">Matricule</TableHead>
                      <TableHead className="font-semibold text-white text-xs">Nom</TableHead>
                      <TableHead className="font-semibold text-white text-xs">Prenom</TableHead>
                      <TableHead className="font-semibold text-white text-xs">Annee academique</TableHead>
                      <TableHead className="font-semibold text-white text-xs">Code specialite</TableHead>
                      <TableHead className="font-semibold text-white text-xs">Niveau</TableHead>
                      <TableHead className="font-semibold text-white text-xs">Periode</TableHead>
                      <TableHead className="font-semibold text-white text-xs">Bourse</TableHead>
                      <TableHead className="font-semibold text-white text-xs">Rabais</TableHead>
                      <TableHead className="font-semibold text-white text-xs">Montant a payer</TableHead>
                      <TableHead className="font-semibold text-white text-xs">Montant total paye</TableHead>
                      <TableHead className="font-semibold text-white text-xs">Reste a payer</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {studentInscriptions.map((insc) => {
                      const paye = insc.id === selectedInscription.id ? totalPaye : 0;
                      const montant = insc.montantInscription || 0;
                      const reste = montant - paye;
                      return (
                        <TableRow
                          key={insc.id}
                          className={`cursor-pointer ${insc.id === selectedInscription.id ? 'bg-blue-100' : 'hover:bg-blue-50'}`}
                          onClick={() => setSelectedInscription(insc)}
                        >
                          <TableCell className="text-xs">{selectedEtudiant?.matricule || '-'}</TableCell>
                          <TableCell className="text-xs">{selectedEtudiant?.nom || '-'}</TableCell>
                          <TableCell className="text-xs">{selectedEtudiant?.prenom || '-'}</TableCell>
                          <TableCell className="text-xs">{(insc as any).anneeAcademique?.libelle || '-'}</TableCell>
                          <TableCell className="text-xs">{(insc as any).specialite?.code || (insc as any).specialite?.libelle || '-'}</TableCell>
                          <TableCell className="text-xs">{insc.niveau}</TableCell>
                          <TableCell className="text-xs">{insc.periode || '-'}</TableCell>
                          <TableCell className="text-xs">{insc.boursier ? 'Oui' : 'Non'}</TableCell>
                          <TableCell className="text-xs">0</TableCell>
                          <TableCell className="text-xs font-medium bg-green-100 text-green-800">
                            {formatMontant(montant)}
                          </TableCell>
                          <TableCell className="text-xs font-medium bg-green-100 text-green-800">
                            {formatMontant(paye)}
                          </TableCell>
                          <TableCell className="text-xs font-medium bg-red-100 text-red-800">
                            {formatMontant(reste)}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </div>

        {/* Right side: Payment form */}
        <div className="space-y-3">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
            {/* Type de paiement */}
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Type de paiement</Label>
              <Controller
                name="typePaiementId"
                control={control}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger className="h-8">
                      <SelectValue placeholder="Selectionner" />
                    </SelectTrigger>
                    <SelectContent>
                      {typesPaiement.map((tp) => (
                        <SelectItem key={tp.id} value={String(tp.id)}>
                          {tp.libelle}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.typePaiementId && <p className="text-xs text-red-500">{errors.typePaiementId.message}</p>}
            </div>

            {/* Matricule */}
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Matricule</Label>
              <div className="flex gap-1">
                <Input
                  placeholder="Matricule"
                  value={matriculeSearch}
                  onChange={(e) => {
                    setMatriculeSearch(e.target.value);
                    if (!e.target.value) {
                      setSearchTrigger('');
                      setSelectedEtudiant(null);
                      setSelectedInscription(null);
                    }
                  }}
                  onKeyDown={handleKeyDown}
                  className="h-8 text-sm"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleRechercherMatricule}
                  disabled={isSearching}
                  className="shrink-0 h-8 text-xs"
                >
                  {isSearching ? <Loader2 className="h-3 w-3 mr-1 animate-spin" /> : <Search className="h-3 w-3 mr-1" />}
                  Rech Matricule
                </Button>
              </div>
              {/* Search results dropdown */}
              {showResults && (
                <div className="border rounded-md max-h-[150px] overflow-y-auto bg-white shadow-md z-10 relative">
                  {searchResults.map((e) => (
                    <div
                      key={e.id}
                      className="px-3 py-2 hover:bg-blue-100 cursor-pointer text-xs border-b last:border-b-0"
                      onClick={() => handleSelectEtudiant(e)}
                    >
                      <span className="font-semibold">{e.matricule}</span> - {e.nom} {e.prenom}
                    </div>
                  ))}
                </div>
              )}
              {showNoResults && (
                <div className="text-xs text-red-500 mt-1">
                  Aucun etudiant trouve pour &quot;{searchTrigger}&quot;
                </div>
              )}
            </div>

            {/* Selected student info */}
            {selectedEtudiant && (
              <div className="p-2 bg-blue-50 rounded-md text-xs border border-blue-200">
                <div className="font-semibold">{selectedEtudiant.matricule} - {selectedEtudiant.nom} {selectedEtudiant.prenom}</div>
                {selectedInscription && (
                  <div className="mt-1 text-muted-foreground">
                    {(selectedInscription as any).specialite?.libelle || ''} | Niveau {selectedInscription.niveau} | {selectedInscription.periode}
                  </div>
                )}
              </div>
            )}

            {/* Vérifier solvabilité */}
            <Button type="button" variant="outline" size="sm" className="w-full h-7 text-xs">
              Verifier sa solvabilite anterieure
            </Button>

            {/* Montant / Quantité */}
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Montant / Quantite</Label>
              <Input
                type="number"
                {...register('montant')}
                placeholder="0"
                className="h-8 text-sm bg-green-400 text-black font-bold"
              />
              {errors.montant && <p className="text-xs text-red-500">{errors.montant.message}</p>}
            </div>

            {/* Lieu de dépôt */}
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Lieu de depot</Label>
              <Controller
                name="lieuDepot"
                control={control}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value || ''}>
                    <SelectTrigger className="h-8">
                      <SelectValue placeholder="Selectionner" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="EFPSA Douala">EFPSA Douala</SelectItem>
                      <SelectItem value="Caisse">Caisse</SelectItem>
                      <SelectItem value="Banque">Banque</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            {/* Banque */}
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Banque</Label>
              <Controller
                name="banqueId"
                control={control}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger className="h-8">
                      <SelectValue placeholder="Selectionner" />
                    </SelectTrigger>
                    <SelectContent>
                      {banques.map((b) => (
                        <SelectItem key={b.id} value={String(b.id)}>
                          {b.nom}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.banqueId && <p className="text-xs text-red-500">{errors.banqueId.message}</p>}
            </div>

            {/* Date versement */}
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Date versement</Label>
              <Input type="date" {...register('dateVersement')} className="h-8 text-sm" />
              {errors.dateVersement && <p className="text-xs text-red-500">{errors.dateVersement.message}</p>}
            </div>

            {/* N° Reçu */}
            <div className="space-y-1">
              <Label className="text-xs font-semibold">N° Recu</Label>
              <Input {...register('numeroRecu')} placeholder="" className="h-8 text-sm" />
            </div>

            {/* Observation */}
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Observation</Label>
              <Input {...register('observation')} placeholder="" className="h-8 text-sm" />
            </div>
          </form>
        </div>
      </div>

      {/* Receipt Modal */}
      {showReceiptModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-5xl w-full max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 border-b">
              <h3 className="text-lg font-semibold">Recu de Paiement</h3>
              <Button variant="ghost" size="sm" onClick={() => setShowReceiptModal(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex-1 overflow-auto p-4">
              <div dangerouslySetInnerHTML={{ __html: receiptHtml }} />
            </div>
            <div className="flex items-center justify-end gap-2 px-4 py-3 border-t">
              <Button variant="outline" size="sm" onClick={() => setShowReceiptModal(false)}>
                Fermer
              </Button>
              <Button size="sm" onClick={openPrintWindow}>
                <Printer className="mr-1 h-4 w-4" />
                Imprimer
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
