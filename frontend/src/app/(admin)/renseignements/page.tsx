'use client';

import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { Etudiant, Inscription, Paiement } from '@/types';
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
import {
  FileText,
  Search,
  Loader2,
  CheckCircle,
  XCircle,
  Printer,
} from 'lucide-react';

const formatMontant = (montant: number) => new Intl.NumberFormat('fr-FR').format(montant);

type PaiementFilter = 'tout' | 'valides' | 'invalides' | 'non-inscrits';

export default function RenseignementsPage() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [selectedEtudiant, setSelectedEtudiant] = useState<Etudiant | null>(null);
  const [selectedInscription, setSelectedInscription] = useState<Inscription | null>(null);
  const [selectedInscriptionRowId, setSelectedInscriptionRowId] = useState<number | null>(null);
  const [selectedPaiement, setSelectedPaiement] = useState<Paiement | null>(null);
  const [selectedPaiementRowId, setSelectedPaiementRowId] = useState<number | null>(null);
  const [paiementFilter, setPaiementFilter] = useState<PaiementFilter>('tout');

  // Search students
  const { data: searchResults = [] } = useQuery({
    queryKey: ['etudiants-search', activeSearch],
    queryFn: async () => {
      if (!activeSearch) return [];
      const res = await api.get(`/etudiants/search?q=${encodeURIComponent(activeSearch)}`);
      return res.data as Etudiant[];
    },
    enabled: activeSearch.length > 0,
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

  // Fetch payments for selected inscription
  const { data: inscriptionPaiements = [], isLoading: isLoadingPaiements } = useQuery({
    queryKey: ['paiements-inscription', selectedInscription?.id],
    queryFn: async () => {
      if (!selectedInscription) return [];
      const res = await api.get(`/paiements/inscription/${selectedInscription.id}`);
      return res.data as Paiement[];
    },
    enabled: !!selectedInscription,
  });

  // Validate / Invalidate mutations
  const validerMutation = useMutation({
    mutationFn: (paiementId: number) => api.put(`/paiements/${paiementId}/valider`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['paiements-inscription'] });
      toast.success('Paiement valide avec succes');
      setSelectedPaiement(null);
      setSelectedPaiementRowId(null);
    },
    onError: () => toast.error('Erreur lors de la validation du paiement'),
  });

  const invaliderMutation = useMutation({
    mutationFn: (paiementId: number) => api.put(`/paiements/${paiementId}/invalider`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['paiements-inscription'] });
      toast.success('Paiement invalide avec succes');
      setSelectedPaiement(null);
      setSelectedPaiementRowId(null);
    },
    onError: () => toast.error('Erreur lors de l\'invalidation du paiement'),
  });

  // Financial calculations
  const totalPaye = useMemo(
    () => inscriptionPaiements.reduce((sum, p) => sum + (p.montant || 0), 0),
    [inscriptionPaiements]
  );
  const montantAPayer = selectedInscription?.montantInscription || 0;

  const rapTranches = useMemo(() => {
    if (!selectedInscription) return { t1: 0, t2: 0, t3: 0, total: 0 };
    const tranche1 = Math.round(montantAPayer * 0.4);
    const tranche2 = Math.round(montantAPayer * 0.3);
    const tranche3 = montantAPayer - tranche1 - tranche2;
    let remaining = totalPaye;
    const rapT1 = Math.max(0, tranche1 - Math.min(remaining, tranche1));
    remaining = Math.max(0, remaining - tranche1);
    const rapT2 = Math.max(0, tranche2 - Math.min(remaining, tranche2));
    remaining = Math.max(0, remaining - tranche2);
    const rapT3 = Math.max(0, tranche3 - Math.min(remaining, tranche3));
    return { t1: rapT1, t2: rapT2, t3: rapT3, total: rapT1 + rapT2 + rapT3 };
  }, [selectedInscription, montantAPayer, totalPaye]);

  // Filter payments
  const filteredPaiements = useMemo(() => {
    switch (paiementFilter) {
      case 'valides':
        return inscriptionPaiements.filter((p) => (p as Paiement & { valide?: boolean }).valide === true);
      case 'invalides':
        return inscriptionPaiements.filter((p) => (p as Paiement & { valide?: boolean }).valide === false);
      case 'non-inscrits':
        return [];
      default:
        return inscriptionPaiements;
    }
  }, [inscriptionPaiements, paiementFilter]);

  const handleSearch = () => {
    setActiveSearch(searchQuery);
  };

  const handleSelectEtudiant = (etudiant: Etudiant) => {
    setSelectedEtudiant(etudiant);
    setSelectedInscription(null);
    setSelectedInscriptionRowId(null);
    setSelectedPaiement(null);
    setSelectedPaiementRowId(null);
    setActiveSearch('');
    setSearchQuery('');
  };

  const handleSelectInscription = (insc: Inscription) => {
    setSelectedInscriptionRowId(insc.id);
    setSelectedInscription(insc);
    setSelectedPaiement(null);
    setSelectedPaiementRowId(null);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <FileText className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Recherche paiement frais de scolarite</h1>
          <p className="text-sm text-muted-foreground">Renseignement scolarite</p>
        </div>
      </div>

      {/* Top table: inscription info of selected student */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="font-semibold text-xs">Matricule</TableHead>
                  <TableHead className="font-semibold text-xs">Nom</TableHead>
                  <TableHead className="font-semibold text-xs">Prenom</TableHead>
                  <TableHead className="font-semibold text-xs">Annee academique</TableHead>
                  <TableHead className="font-semibold text-xs">Specialite</TableHead>
                  <TableHead className="font-semibold text-xs">Niveau</TableHead>
                  <TableHead className="font-semibold text-xs">Periode</TableHead>
                  <TableHead className="font-semibold text-xs bg-blue-100">Montant a payer</TableHead>
                  <TableHead className="font-semibold text-xs">Bourse</TableHead>
                  <TableHead className="font-semibold text-xs">Rabais</TableHead>
                  <TableHead className="font-semibold text-xs bg-green-100">Montant paye</TableHead>
                  <TableHead className="font-semibold text-xs">Redouble</TableHead>
                  <TableHead className="font-semibold text-xs">Demission</TableHead>
                  <TableHead className="font-semibold text-xs bg-red-100">Reste a payer</TableHead>
                  <TableHead className="font-semibold text-xs">Moratoire</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoadingInscriptions ? (
                  <TableRow>
                    <TableCell colSpan={15} className="text-center py-4">
                      <Loader2 className="h-4 w-4 animate-spin inline mr-2" />
                      Chargement...
                    </TableCell>
                  </TableRow>
                ) : studentInscriptions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={15} className="text-center py-4 text-muted-foreground text-sm">
                      {selectedEtudiant ? 'Aucune inscription trouvee.' : 'Selectionnez un etudiant.'}
                    </TableCell>
                  </TableRow>
                ) : (
                  studentInscriptions.map((insc) => {
                    const montant = insc.montantInscription || 0;
                    const isSelected = selectedInscriptionRowId === insc.id;
                    const paye = isSelected ? totalPaye : 0;
                    const reste = montant - paye;
                    return (
                      <TableRow
                        key={insc.id}
                        className={`cursor-pointer text-xs ${
                          isSelected ? 'bg-blue-600 text-white hover:bg-blue-600' : 'hover:bg-blue-50'
                        }`}
                        onClick={() => handleSelectInscription(insc)}
                      >
                        <TableCell>{selectedEtudiant?.matricule || '-'}</TableCell>
                        <TableCell>{selectedEtudiant?.nom || '-'}</TableCell>
                        <TableCell>{selectedEtudiant?.prenom || '-'}</TableCell>
                        <TableCell>{insc.anneeAcademique?.libelle || '-'}</TableCell>
                        <TableCell>{insc.specialite?.code || insc.specialite?.libelle || '-'}</TableCell>
                        <TableCell>{insc.niveau}</TableCell>
                        <TableCell>{insc.codePeriode || insc.periode || '-'}</TableCell>
                        <TableCell className={isSelected ? '' : 'bg-blue-50 font-medium'}>{formatMontant(montant)}</TableCell>
                        <TableCell>{insc.boursier ? '0' : '0'}</TableCell>
                        <TableCell>0</TableCell>
                        <TableCell className={isSelected ? '' : 'bg-green-50 font-medium'}>{formatMontant(paye)}</TableCell>
                        <TableCell>{insc.redoublant ? 'OUI' : 'NON'}</TableCell>
                        <TableCell>{insc.demission ? 'OUI' : 'NON'}</TableCell>
                        <TableCell className={isSelected ? '' : 'bg-red-50 font-semibold text-red-600'}>{formatMontant(reste)}</TableCell>
                        <TableCell>{insc.moratoire ? 'OUI' : 'NON'}</TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Middle section: Search + RAP info + filter buttons */}
      <div className="flex gap-4 items-start">
        {/* Left: Search */}
        <div className="space-y-2 min-w-[280px]">
          <p className="text-xs text-muted-foreground">Entrer le nom de l&apos;eleve</p>
          <div className="flex items-center gap-2">
            <Label className="text-xs shrink-0">Nom</Label>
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
          {/* Search results dropdown */}
          {activeSearch && searchResults.length > 0 && (
            <div className="border rounded max-h-[150px] overflow-y-auto bg-white">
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
          <Button
            variant="outline"
            size="sm"
            className="text-xs w-full"
            onClick={() => toast('Fonctionnalite solvabilite multi-exercices en cours de developpement.')}
          >
            Afficher la solvabilite multiexercices de l&apos;etudiant(e)
          </Button>
        </div>

        {/* Center: RAP tranches */}
        <div className="flex items-center gap-4 flex-1">
          <div className="text-center">
            <p className="text-[10px] text-muted-foreground">RAP Pre-Inscription</p>
            <p className="text-sm font-bold">{formatMontant(rapTranches.t1)}</p>
          </div>
          <div className="text-center">
            <p className="text-[10px] text-muted-foreground">RAP Tranche2</p>
            <p className="text-sm font-bold">{formatMontant(rapTranches.t2)}</p>
          </div>
          <div className="text-center">
            <p className="text-[10px] text-muted-foreground">RAP Tranche3</p>
            <p className="text-sm font-bold">{formatMontant(rapTranches.t3)}</p>
          </div>
          <div className="text-center border-2 border-gray-300 rounded px-3 py-1">
            <p className="text-[10px] font-semibold">Reste a payer total</p>
            <p className="text-sm font-bold">{formatMontant(rapTranches.total)}</p>
          </div>
          <div className="text-center">
            <p className="text-[10px] text-muted-foreground">Bourse :</p>
            <p className="text-sm font-bold">0</p>
          </div>
          <div className="text-center">
            <p className="text-[10px] text-muted-foreground">Rabais :</p>
            <p className="text-sm font-bold">0</p>
          </div>
        </div>

        {/* Right: filter buttons */}
        <div className="space-y-1 shrink-0">
          <Button
            variant={paiementFilter === 'valides' ? 'default' : 'outline'}
            size="sm"
            className="w-full justify-start text-xs h-7"
            onClick={() => setPaiementFilter(paiementFilter === 'valides' ? 'tout' : 'valides')}
          >
            Afficher les paiements valides
          </Button>
          <Button
            variant={paiementFilter === 'invalides' ? 'default' : 'outline'}
            size="sm"
            className="w-full justify-start text-xs h-7"
            onClick={() => setPaiementFilter(paiementFilter === 'invalides' ? 'tout' : 'invalides')}
          >
            Afficher les paiements invalides
          </Button>
          <Button
            variant={paiementFilter === 'tout' ? 'default' : 'outline'}
            size="sm"
            className="w-full justify-start text-xs h-7"
            onClick={() => setPaiementFilter('tout')}
          >
            Afficher tout
          </Button>
          <Button
            variant={paiementFilter === 'non-inscrits' ? 'default' : 'outline'}
            size="sm"
            className="w-full justify-start text-xs h-7"
            onClick={() => setPaiementFilter(paiementFilter === 'non-inscrits' ? 'tout' : 'non-inscrits')}
          >
            Afficher les paiements des non inscrits
          </Button>
        </div>
      </div>

      {/* Bottom table: paiements */}
      <Card>
        <CardContent className="p-0">
          <div className="max-h-[300px] overflow-y-auto">
            {isLoadingPaiements ? (
              <div className="flex items-center justify-center py-6">
                <Loader2 className="h-5 w-5 animate-spin text-primary" />
                <span className="ml-2 text-sm text-muted-foreground">Chargement...</span>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="font-semibold text-xs">N.</TableHead>
                    <TableHead className="font-semibold text-xs">Matricule</TableHead>
                    <TableHead className="font-semibold text-xs">Nom</TableHead>
                    <TableHead className="font-semibold text-xs">Prenom</TableHead>
                    <TableHead className="font-semibold text-xs">Type Paiement</TableHead>
                    <TableHead className="font-semibold text-xs">Montant</TableHead>
                    <TableHead className="font-semibold text-xs">Date paiement</TableHead>
                    <TableHead className="font-semibold text-xs">Date mise en ligne</TableHead>
                    <TableHead className="font-semibold text-xs">Valide</TableHead>
                    <TableHead className="font-semibold text-xs">Specialite</TableHead>
                    <TableHead className="font-semibold text-xs">Niveau</TableHead>
                    <TableHead className="font-semibold text-xs">CodePeriode</TableHead>
                    <TableHead className="font-semibold text-xs">Demission</TableHead>
                    <TableHead className="font-semibold text-xs">Rembourse</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPaiements.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={14} className="text-center py-6 text-muted-foreground text-sm">
                        {selectedInscription ? 'Aucun paiement trouve.' : 'Selectionnez une inscription ci-dessus.'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredPaiements.map((p, index) => {
                      const pExt = p as Paiement & { valide?: boolean; rembourse?: boolean; dateMiseEnLigne?: string };
                      return (
                        <TableRow
                          key={p.id}
                          className={`cursor-pointer text-xs ${
                            selectedPaiementRowId === p.id ? 'bg-blue-600 text-white hover:bg-blue-600' : 'hover:bg-blue-50'
                          }`}
                          onClick={() => { setSelectedPaiement(p); setSelectedPaiementRowId(p.id); }}
                        >
                          <TableCell>{index + 1}</TableCell>
                          <TableCell>{selectedEtudiant?.matricule || '-'}</TableCell>
                          <TableCell>{selectedEtudiant?.nom || '-'}</TableCell>
                          <TableCell>{selectedEtudiant?.prenom || '-'}</TableCell>
                          <TableCell>{p.typePaiement?.code || p.typePaiement?.libelle || '-'}</TableCell>
                          <TableCell>{formatMontant(p.montant || 0)}</TableCell>
                          <TableCell>{p.datePaiement ? new Date(p.datePaiement).toLocaleDateString('fr-FR') : '-'}</TableCell>
                          <TableCell>
                            {pExt.dateMiseEnLigne
                              ? new Date(pExt.dateMiseEnLigne).toLocaleDateString('fr-FR')
                              : p.createdAt ? new Date(p.createdAt).toLocaleDateString('fr-FR') : '-'}
                          </TableCell>
                          <TableCell>{pExt.valide === undefined ? '1' : pExt.valide ? '1' : '0'}</TableCell>
                          <TableCell>{selectedInscription?.specialite?.code || '-'}</TableCell>
                          <TableCell>{selectedInscription?.niveau || '-'}</TableCell>
                          <TableCell>{selectedInscription?.codePeriode || selectedInscription?.periode || '-'}</TableCell>
                          <TableCell>{selectedInscription?.demission ? 'OUI' : 'NON'}</TableCell>
                          <TableCell>{pExt.rembourse ? 'OUI' : 'NON'}</TableCell>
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
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button
            size="sm"
            variant="outline"
            disabled={!selectedPaiement || validerMutation.isPending}
            onClick={() => { if (selectedPaiement) validerMutation.mutate(selectedPaiement.id); }}
          >
            {validerMutation.isPending && <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />}
            <CheckCircle className="mr-1 h-3.5 w-3.5" />
            Valider ce paiement
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={!selectedPaiement || invaliderMutation.isPending}
            onClick={() => { if (selectedPaiement) invaliderMutation.mutate(selectedPaiement.id); }}
          >
            {invaliderMutation.isPending && <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />}
            <XCircle className="mr-1 h-3.5 w-3.5" />
            Invalider ce paiement
          </Button>
          <Button size="sm" variant="outline" disabled={!selectedPaiement}>
            <Printer className="mr-1 h-3.5 w-3.5" />
            Imprimer recu frais
          </Button>
          <Button size="sm" variant="outline" disabled={!selectedInscription}>
            <Printer className="mr-1 h-3.5 w-3.5" />
            Imprimer situation globale
          </Button>
        </div>
        <Button
          size="sm"
          variant="outline"
          className="text-xs"
          onClick={() => toast('Impression etat de reglement condense en cours...')}
        >
          Imprimez l&apos;etat de reglement condense multi annees academiques
        </Button>
      </div>
    </div>
  );
}
