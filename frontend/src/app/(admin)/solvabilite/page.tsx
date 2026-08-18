'use client';

import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Etudiant, Inscription, Paiement, TrancheScolarite, BourseRabais } from '@/types';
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
import { Scale, Search, Loader2, Eye } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SolvabilitePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [selectedEtudiant, setSelectedEtudiant] = useState<Etudiant | null>(null);
  const [selectedPaiementRowId, setSelectedPaiementRowId] = useState<number | null>(null);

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
  const { data: studentInscriptions = [] } = useQuery({
    queryKey: ['inscriptions-etudiant', selectedEtudiant?.id],
    queryFn: async () => {
      if (!selectedEtudiant) return [];
      const res = await api.get(`/inscriptions/etudiant/${selectedEtudiant.id}`);
      return res.data as Inscription[];
    },
    enabled: !!selectedEtudiant,
  });

  // Fetch ALL payments for all inscriptions of the student
  const { data: allPaiements = [], isLoading: isLoadingPaiements } = useQuery({
    queryKey: ['paiements-all-etudiant', selectedEtudiant?.id, studentInscriptions.length],
    queryFn: async () => {
      if (!selectedEtudiant || studentInscriptions.length === 0) return [];
      const results: (Paiement & { inscription?: Inscription })[] = [];
      for (const insc of studentInscriptions) {
        const res = await api.get(`/paiements/inscription/${insc.id}`);
        const data = res.data as Paiement[];
        results.push(...data.map((p) => ({ ...p, inscription: insc })));
      }
      return results;
    },
    enabled: !!selectedEtudiant && studentInscriptions.length > 0,
  });

  // Fetch tranches
  const currentInscription = studentInscriptions[studentInscriptions.length - 1];
  const { data: tranches = [] } = useQuery({
    queryKey: ['tranches-scolarite', currentInscription?.anneeAcademique?.id],
    queryFn: async () => {
      if (!currentInscription) return [];
      try {
        const res = await api.get('/tranches-scolarite', {
          params: { anneeAcademiqueId: currentInscription.anneeAcademique?.id },
        });
        return res.data as TrancheScolarite[];
      } catch {
        return [];
      }
    },
    enabled: !!currentInscription,
  });

  // Fetch bourses/rabais
  const { data: allBoursesRabais = [] } = useQuery({
    queryKey: ['bourses-rabais-all', selectedEtudiant?.id, studentInscriptions.length],
    queryFn: async () => {
      if (!selectedEtudiant || studentInscriptions.length === 0) return [];
      const results: BourseRabais[] = [];
      for (const insc of studentInscriptions) {
        try {
          const res = await api.get(`/bourses-rabais/inscription/${insc.id}`);
          results.push(...(res.data as BourseRabais[]));
        } catch {
          // ignore
        }
      }
      return results;
    },
    enabled: !!selectedEtudiant && studentInscriptions.length > 0,
  });

  const totalPaye = useMemo(
    () => allPaiements.reduce((sum, p) => sum + (p.montant || 0), 0),
    [allPaiements]
  );

  const totalMontantAPayer = useMemo(
    () => studentInscriptions.reduce((sum, insc) => sum + (insc.montantInscription || 0), 0),
    [studentInscriptions]
  );

  const rapParTranche = useMemo(() => {
    if (tranches.length === 0) return { t1: 0, t2: 0, t3: 0 };
    const sorted = [...tranches].sort((a, b) =>
      (a.libelle || '').localeCompare(b.libelle || '')
    );
    const m1 = sorted[0]?.montant || 0;
    const m2 = sorted[1]?.montant || 0;
    const m3 = sorted[2]?.montant || 0;
    let rem = totalPaye;
    const r1 = Math.max(0, m1 - Math.min(rem, m1)); rem = Math.max(0, rem - m1);
    const r2 = Math.max(0, m2 - Math.min(rem, m2)); rem = Math.max(0, rem - m2);
    const r3 = Math.max(0, m3 - Math.min(rem, m3));
    return { t1: r1, t2: r2, t3: r3 };
  }, [tranches, totalPaye]);

  const totalBourse = useMemo(
    () => allBoursesRabais
      .filter((br) => br.motifRabais?.libelle?.toLowerCase().includes('bourse'))
      .reduce((sum, br) => sum + (br.montant || 0), 0),
    [allBoursesRabais]
  );

  const totalRabais = useMemo(
    () => allBoursesRabais
      .filter((br) => !br.motifRabais?.libelle?.toLowerCase().includes('bourse'))
      .reduce((sum, br) => sum + (br.montant || 0), 0),
    [allBoursesRabais]
  );

  const resteAPayerTotal = Math.max(0, totalMontantAPayer - totalPaye - totalBourse - totalRabais);

  const handleSearch = () => {
    setActiveSearch(searchQuery);
  };

  const handleSelectEtudiant = (etudiant: Etudiant) => {
    setSelectedEtudiant(etudiant);
    setSelectedPaiementRowId(null);
    setActiveSearch('');
    setSearchQuery('');
  };

  const fmt = (v: number) => v.toLocaleString('fr-FR');

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Scale className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Controle de la solvabilite d&apos;un etudiant</h1>
          <p className="text-sm text-muted-foreground">Solvabilite</p>
        </div>
      </div>

      {/* Search + RAP info */}
      <div className="flex gap-4 items-start">
        {/* Left: search */}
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
        </div>

        {/* Center-right: RAP info */}
        <div className="flex items-center gap-4 flex-1 pt-5">
          <div className="text-center">
            <p className="text-[10px] text-muted-foreground font-semibold">RAP Tranche1</p>
            <p className="text-sm font-bold">{fmt(rapParTranche.t1)}</p>
          </div>
          <div className="text-center">
            <p className="text-[10px] text-muted-foreground font-semibold">RAP Tranche2</p>
            <p className="text-sm font-bold">{fmt(rapParTranche.t2)}</p>
          </div>
          <div className="text-center">
            <p className="text-[10px] text-muted-foreground font-semibold">RAP Tranche3</p>
            <p className="text-sm font-bold">{fmt(rapParTranche.t3)}</p>
          </div>
          <div className="text-center border-2 border-gray-300 rounded px-3 py-1">
            <p className="text-[10px] font-semibold">Reste a payer total</p>
            <p className="text-sm font-bold">{fmt(resteAPayerTotal)}</p>
          </div>
          <div className="text-center">
            <p className="text-[10px] text-muted-foreground">Bourse : {fmt(totalBourse)}</p>
            <p className="text-[10px] text-muted-foreground">Rabais : {fmt(totalRabais)}</p>
          </div>
        </div>
      </div>

      {/* Payments table */}
      <Card>
        <CardContent className="p-0">
          <div className="max-h-[400px] overflow-y-auto">
            {isLoadingPaiements ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
                <span className="ml-2 text-sm text-muted-foreground">Chargement...</span>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="font-semibold text-xs">N. Paiement</TableHead>
                    <TableHead className="font-semibold text-xs">Matricule</TableHead>
                    <TableHead className="font-semibold text-xs">Nom</TableHead>
                    <TableHead className="font-semibold text-xs">Prenom</TableHead>
                    <TableHead className="font-semibold text-xs">Type Paiement</TableHead>
                    <TableHead className="font-semibold text-xs">Montant</TableHead>
                    <TableHead className="font-semibold text-xs">Valide</TableHead>
                    <TableHead className="font-semibold text-xs">Specialite</TableHead>
                    <TableHead className="font-semibold text-xs">Demission</TableHead>
                    <TableHead className="font-semibold text-xs">Rembourse</TableHead>
                    <TableHead className="font-semibold text-xs">Moratoire</TableHead>
                    <TableHead className="font-semibold text-xs">Niveau</TableHead>
                    <TableHead className="font-semibold text-xs">CodePeriode</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {allPaiements.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={13} className="text-center py-6 text-muted-foreground text-sm">
                        {selectedEtudiant ? 'Aucun paiement trouve.' : 'Recherchez et selectionnez un etudiant.'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    allPaiements.map((p) => {
                      const insc = (p as Paiement & { inscription?: Inscription }).inscription;
                      const pExt = p as Paiement & { valide?: boolean; rembourse?: boolean };
                      return (
                        <TableRow
                          key={p.id}
                          className={`cursor-pointer text-xs ${
                            selectedPaiementRowId === p.id ? 'bg-blue-600 text-white hover:bg-blue-600' : 'hover:bg-blue-50'
                          }`}
                          onClick={() => setSelectedPaiementRowId(p.id)}
                        >
                          <TableCell>{p.id}</TableCell>
                          <TableCell>{selectedEtudiant?.matricule || '-'}</TableCell>
                          <TableCell>{selectedEtudiant?.nom || '-'}</TableCell>
                          <TableCell>{selectedEtudiant?.prenom || '-'}</TableCell>
                          <TableCell>{p.typePaiement?.code || p.typePaiement?.libelle || '-'}</TableCell>
                          <TableCell>{fmt(p.montant || 0)}</TableCell>
                          <TableCell>{pExt.valide === false ? '0' : '1'}</TableCell>
                          <TableCell>{insc?.specialite?.code || '-'}</TableCell>
                          <TableCell>{insc?.demission ? 'OUI' : 'NON'}</TableCell>
                          <TableCell>{pExt.rembourse ? 'OUI' : 'NON'}</TableCell>
                          <TableCell>{insc?.moratoire ? 'OUI' : 'NON'}</TableCell>
                          <TableCell>{insc?.niveau || '-'}</TableCell>
                          <TableCell>{insc?.codePeriode || insc?.periode || '-'}</TableCell>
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

      {/* Bottom button */}
      <div className="flex items-center justify-center">
        <Button
          variant="outline"
          size="sm"
          disabled={!selectedPaiementRowId}
          onClick={() => toast('Visualisation du detail des paiements...')}
        >
          <Eye className="mr-1 h-4 w-4" />
          Visualiser le detail des paiements
        </Button>
      </div>
    </div>
  );
}
