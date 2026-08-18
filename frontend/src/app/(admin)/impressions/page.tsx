'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Cycle, Specialite, Inscription } from '@/types';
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
import { Card, CardContent } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Printer, Loader2, Search } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ImpressionsPage() {
  const [selectedCycleId, setSelectedCycleId] = useState('');
  const [selectedSpecialiteId, setSelectedSpecialiteId] = useState('');
  const [selectedNiveau, setSelectedNiveau] = useState('');
  const [selectedPeriode, setSelectedPeriode] = useState('');
  const [searchNom, setSearchNom] = useState('');
  const [signataire, setSignataire] = useState('');
  const [shouldFetch, setShouldFetch] = useState(false);
  const [selectedRowId, setSelectedRowId] = useState<number | null>(null);

  const { data: cycles = [] } = useQuery({
    queryKey: ['cycles'],
    queryFn: async () => { const res = await api.get('/cycles'); return res.data as Cycle[]; },
  });

  const { data: specialites = [] } = useQuery({
    queryKey: ['specialites'],
    queryFn: async () => { const res = await api.get('/specialites'); return res.data as Specialite[]; },
  });

  const { data: inscriptions = [], isLoading, refetch } = useQuery({
    queryKey: ['inscriptions-impressions', selectedSpecialiteId, selectedNiveau, selectedPeriode, selectedCycleId],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedSpecialiteId) params.append('specialiteId', selectedSpecialiteId);
      if (selectedNiveau) params.append('niveau', selectedNiveau);
      if (selectedPeriode) params.append('periode', selectedPeriode);
      if (selectedCycleId) params.append('cycleId', selectedCycleId);
      const res = await api.get(`/inscriptions?${params.toString()}`);
      const data = res.data;
      return (Array.isArray(data) ? data : data.data || []) as Inscription[];
    },
    enabled: shouldFetch && !!selectedSpecialiteId,
  });

  const filteredInscriptions = searchNom
    ? inscriptions.filter((insc) => {
        const q = searchNom.toLowerCase();
        const etud = insc.etudiant;
        if (!etud) return false;
        return (
          etud.nom?.toLowerCase().includes(q) ||
          etud.prenom?.toLowerCase().includes(q) ||
          etud.matricule?.toLowerCase().includes(q)
        );
      })
    : inscriptions;

  const handleInserer = () => {
    if (!selectedSpecialiteId) { toast.error('Veuillez selectionner une specialite'); return; }
    setShouldFetch(true);
    refetch();
    toast.success('Liste des etudiants chargee');
  };

  const handleAfficher = () => {
    if (!selectedSpecialiteId) { toast.error('Veuillez selectionner une specialite'); return; }
    setShouldFetch(true);
    refetch();
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Printer className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Envoi des sms</h1>
          <p className="text-sm text-muted-foreground">Impression de documents et envoi SMS</p>
        </div>
      </div>

      {/* Filters inline */}
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <Label className="text-xs w-20 shrink-0">Cycle :</Label>
          <Select value={selectedCycleId} onValueChange={(val) => { setSelectedCycleId(val); setShouldFetch(false); }}>
            <SelectTrigger className="h-7 w-96 text-xs">
              <SelectValue placeholder="Selectionner" />
            </SelectTrigger>
            <SelectContent>
              {cycles.map((c) => (
                <SelectItem key={c.id} value={String(c.id)}>{c.libelle}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-3">
          <Label className="text-xs w-20 shrink-0">Specialite :</Label>
          <Select value={selectedSpecialiteId} onValueChange={(val) => { setSelectedSpecialiteId(val); setShouldFetch(false); }}>
            <SelectTrigger className="h-7 flex-1 max-w-xl text-xs">
              <SelectValue placeholder="Selectionner" />
            </SelectTrigger>
            <SelectContent>
              {specialites.map((s) => (
                <SelectItem key={s.id} value={String(s.id)}>{s.libelle}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-3">
          <Label className="text-xs w-20 shrink-0">Niveau :</Label>
          <Select value={selectedNiveau} onValueChange={(val) => { setSelectedNiveau(val); setShouldFetch(false); }}>
            <SelectTrigger className="h-7 w-32 text-xs">
              <SelectValue placeholder="Selectionner" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">1</SelectItem>
              <SelectItem value="2">2</SelectItem>
              <SelectItem value="3">3</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-3">
          <Label className="text-xs w-20 shrink-0">Periode :</Label>
          <Select value={selectedPeriode} onValueChange={(val) => { setSelectedPeriode(val); setShouldFetch(false); }}>
            <SelectTrigger className="h-7 w-40 text-xs">
              <SelectValue placeholder="Selectionner" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="COURS DU JOUR">COURS DU JOUR</SelectItem>
              <SelectItem value="COURS DU SOIR">COURS DU SOIR</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Insert / Display buttons */}
      <div className="flex items-center gap-3">
        <Button size="sm" variant="outline" onClick={handleInserer} disabled={!selectedSpecialiteId}>
          Inserer la liste des etudiants de cette specialite
        </Button>
        <span className="text-sm font-bold">{shouldFetch ? filteredInscriptions.length : 0}</span>
        <Button size="sm" variant="outline" onClick={handleAfficher} disabled={!selectedSpecialiteId}>
          Afficher la liste des etudiants de cette specialite
        </Button>
      </div>

      {/* Search by name */}
      <div className="flex items-center gap-2">
        <Label className="text-xs shrink-0">Rechercher un nom :</Label>
        <Input
          value={searchNom}
          onChange={(e) => setSearchNom(e.target.value)}
          className="h-7 w-72 text-xs"
        />
        <Button size="sm" variant="outline" className="h-7 px-2">
          <Search className="h-3 w-3" />
        </Button>
      </div>

      {/* Students table */}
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
                    <TableHead className="font-semibold text-xs">Niveau</TableHead>
                    <TableHead className="font-semibold text-xs">Periode</TableHead>
                    <TableHead className="font-semibold text-xs">Nom Personne a contacter</TableHead>
                    <TableHead className="font-semibold text-xs">Telephone personne a contacter</TableHead>
                    <TableHead className="font-semibold text-xs">Nom pere</TableHead>
                    <TableHead className="font-semibold text-xs">Telephone pere</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {!shouldFetch || filteredInscriptions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={10} className="text-center py-6 text-muted-foreground text-sm">
                        {shouldFetch ? 'Aucun etudiant trouve.' : 'Selectionnez une specialite et cliquez sur Afficher.'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredInscriptions.map((insc) => (
                      <TableRow
                        key={insc.id}
                        className={`cursor-pointer text-xs ${
                          selectedRowId === insc.id
                            ? 'bg-blue-600 text-white hover:bg-blue-600'
                            : 'hover:bg-blue-50'
                        }`}
                        onClick={() => setSelectedRowId(insc.id)}
                      >
                        <TableCell>{insc.etudiant?.matricule || '-'}</TableCell>
                        <TableCell>{insc.etudiant?.nom || '-'}</TableCell>
                        <TableCell>{insc.etudiant?.prenom || '-'}</TableCell>
                        <TableCell>{insc.specialite?.libelle || '-'}</TableCell>
                        <TableCell>{insc.niveau}</TableCell>
                        <TableCell>{insc.codePeriode || insc.periode || '-'}</TableCell>
                        <TableCell>{insc.etudiant?.nomPersonneContact || '-'}</TableCell>
                        <TableCell>{insc.etudiant?.telPersonneContact || '-'}</TableCell>
                        <TableCell>{insc.etudiant?.nomPere || '-'}</TableCell>
                        <TableCell>{insc.etudiant?.telPere || '-'}</TableCell>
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
      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm" variant="outline" onClick={() => toast('Impression des cartes d\'acces...')}>
          Imprimer les cartes d&apos;acces
        </Button>
        <Button size="sm" variant="outline" onClick={() => toast('Impression carte etudiant...')}>
          Imp carte d&apos;etudiant
        </Button>
        <Button size="sm" variant="outline" onClick={() => toast('Suppression de la liste...')}>
          Supprimer de la liste
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Label className="text-xs shrink-0">Entrez le nom du signataire du certificat de scolarite :</Label>
        <Input
          value={signataire}
          onChange={(e) => setSignataire(e.target.value)}
          className="h-7 w-56 text-xs"
        />
        <Button size="sm" onClick={() => {
          if (!signataire.trim()) { toast.error('Veuillez entrer le nom du signataire'); return; }
          toast('Impression du certificat de scolarite...');
        }}>
          Imprimer le certificat de scolarite
        </Button>
      </div>

      <div className="flex justify-end">
        <Button size="sm" variant="outline" onClick={() => {
          if (!signataire.trim()) { toast.error('Veuillez entrer le nom du signataire'); return; }
          toast('Impression du certificat de scolarite MBA...');
        }}>
          Imprimer le certificat de scolarite MBA
        </Button>
      </div>
    </div>
  );
}
