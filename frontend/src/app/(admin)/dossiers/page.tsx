'use client';

import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { Inscription } from '@/types';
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
import { Card, CardContent } from '@/components/ui/card';
import { FolderOpen, Loader2 } from 'lucide-react';

// Document types matching old software columns
const DOC_KEYS = ['BTS_HND_LIC', 'ACTE_NAISSANCE', 'BAC_GCE', 'PROBATOIRE', 'CNI'] as const;
type DocKey = typeof DOC_KEYS[number];

const DOC_LABELS: Record<DocKey, string> = {
  BTS_HND_LIC: 'BTS/HND/LIC',
  ACTE_NAISSANCE: 'Acte de naissance',
  BAC_GCE: 'Bacc/GCE',
  PROBATOIRE: 'Probatoire',
  CNI: 'CNI',
};

// Extended inscription with document flags
interface InscriptionWithDocs extends Inscription {
  dossierDocs?: Record<string, boolean>;
}

export default function DossiersPage() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [selectedRowId, setSelectedRowId] = useState<number | null>(null);
  const [selectedInscription, setSelectedInscription] = useState<InscriptionWithDocs | null>(null);

  // Top-right document dropdowns (for editing the selected row)
  const [docValues, setDocValues] = useState<Record<DocKey, string>>({
    BTS_HND_LIC: 'NON',
    ACTE_NAISSANCE: 'NON',
    BAC_GCE: 'NON',
    PROBATOIRE: 'NON',
    CNI: 'NON',
  });

  // Fetch all inscriptions
  const { data: allInscriptions = [], isLoading } = useQuery({
    queryKey: ['inscriptions'],
    queryFn: async () => {
      const res = await api.get('/inscriptions');
      const data = res.data;
      return (Array.isArray(data) ? data : data.data || []) as InscriptionWithDocs[];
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

  // When selecting a row, load its document status
  const handleSelectRow = (insc: InscriptionWithDocs) => {
    setSelectedRowId(insc.id);
    setSelectedInscription(insc);

    // Set doc dropdowns from the inscription's dossier data
    const docs = insc.dossierDocs || {};
    setDocValues({
      BTS_HND_LIC: docs['BTS_HND_LIC'] ? 'OUI' : 'NON',
      ACTE_NAISSANCE: docs['ACTE_NAISSANCE'] ? 'OUI' : 'NON',
      BAC_GCE: docs['BAC_GCE'] ? 'OUI' : 'NON',
      PROBATOIRE: docs['PROBATOIRE'] ? 'OUI' : 'NON',
      CNI: docs['CNI'] ? 'OUI' : 'NON',
    });
  };

  // Fetch dossier docs for selected inscription
  const { data: dossierDocs = [] } = useQuery({
    queryKey: ['dossiers-reception', selectedInscription?.id],
    queryFn: async () => {
      if (!selectedInscription) return [];
      const res = await api.get(`/dossiers-reception/inscription/${selectedInscription.id}`);
      return res.data as { id: number; pieceRecue: string }[];
    },
    enabled: !!selectedInscription,
  });

  // Sync doc dropdowns when dossier data loads
  useEffect(() => {
    if (!selectedInscription) return;
    const newVals: Record<DocKey, string> = {
      BTS_HND_LIC: 'NON',
      ACTE_NAISSANCE: 'NON',
      BAC_GCE: 'NON',
      PROBATOIRE: 'NON',
      CNI: 'NON',
    };
    dossierDocs.forEach((d) => {
      const key = d.pieceRecue as DocKey;
      if (DOC_KEYS.includes(key)) {
        newVals[key] = 'OUI';
      }
    });
    setDocValues(newVals);
  }, [dossierDocs, selectedInscription]);

  // Save mutation
  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!selectedInscription) throw new Error('Aucune inscription selectionnee');
      const today = new Date().toISOString().substring(0, 10);
      const existingMap: Record<string, number> = {};
      dossierDocs.forEach((d) => {
        existingMap[d.pieceRecue] = d.id;
      });

      const promises: Promise<unknown>[] = [];
      DOC_KEYS.forEach((key) => {
        const shouldExist = docValues[key] === 'OUI';
        const existingId = existingMap[key];

        if (shouldExist && !existingId) {
          promises.push(
            api.post('/dossiers-reception', {
              inscriptionId: selectedInscription.id,
              pieceRecue: key,
              dateReception: today,
              observation: '',
            })
          );
        } else if (!shouldExist && existingId) {
          promises.push(api.delete(`/dossiers-reception/${existingId}`));
        }
      });

      if (promises.length === 0) {
        return 'no-change';
      }
      await Promise.all(promises);
      return 'saved';
    },
    onSuccess: (result) => {
      if (result === 'no-change') {
        toast.success('Aucune modification a enregistrer');
      } else {
        queryClient.invalidateQueries({ queryKey: ['dossiers-reception', selectedInscription?.id] });
        toast.success('Dossier mis a jour avec succes');
      }
    },
    onError: () => toast.error('Erreur lors de la mise a jour du dossier'),
  });

  const handleSearch = () => {
    setActiveSearch(searchQuery);
  };

  const handleAbandonner = () => {
    setSelectedRowId(null);
    setSelectedInscription(null);
    setDocValues({
      BTS_HND_LIC: 'NON',
      ACTE_NAISSANCE: 'NON',
      BAC_GCE: 'NON',
      PROBATOIRE: 'NON',
      CNI: 'NON',
    });
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <FolderOpen className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reception des dossiers</h1>
          <p className="text-sm text-muted-foreground">Gestion des pieces du dossier etudiant</p>
        </div>
      </div>

      {/* Top bar: Search left + Document dropdowns right */}
      <div className="flex items-end justify-between gap-4">
        {/* Left: search */}
        <div className="flex items-center gap-2">
          <Label className="text-xs shrink-0">Nom :</Label>
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className="h-7 w-48 text-xs"
          />
          <Button size="sm" variant="outline" onClick={handleSearch} className="h-7 px-3 text-xs">
            Charger
          </Button>
        </div>

        {/* Right: document dropdowns */}
        <div className="flex items-center gap-3">
          {DOC_KEYS.map((key) => (
            <div key={key} className="flex flex-col items-center gap-1">
              <Label className="text-[10px] text-center leading-tight">{DOC_LABELS[key]}</Label>
              <Select
                value={docValues[key]}
                onValueChange={(val) => setDocValues((prev) => ({ ...prev, [key]: val }))}
                disabled={!selectedInscription}
              >
                <SelectTrigger className="h-6 w-16 text-[10px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="NON">NON</SelectItem>
                  <SelectItem value="OUI">OUI</SelectItem>
                </SelectContent>
              </Select>
            </div>
          ))}
        </div>
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <div className="max-h-[500px] overflow-y-auto">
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
                    <TableHead className="font-semibold text-xs">Demission</TableHead>
                    <TableHead className="font-semibold text-xs">Releve de notes</TableHead>
                    <TableHead className="font-semibold text-xs">Acte naissance</TableHead>
                    <TableHead className="font-semibold text-xs">Baccalaureat</TableHead>
                    <TableHead className="font-semibold text-xs">Probatoire</TableHead>
                    <TableHead className="font-semibold text-xs">CNI</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {displayedInscriptions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={12} className="text-center py-6 text-muted-foreground text-sm">
                        Aucune inscription trouvee.
                      </TableCell>
                    </TableRow>
                  ) : (
                    displayedInscriptions.map((insc) => (
                      <TableRow
                        key={insc.id}
                        className={`cursor-pointer text-xs ${
                          selectedRowId === insc.id
                            ? 'bg-blue-600 text-white hover:bg-blue-600'
                            : 'hover:bg-blue-50'
                        }`}
                        onClick={() => handleSelectRow(insc)}
                      >
                        <TableCell>{insc.etudiant?.matricule || '-'}</TableCell>
                        <TableCell>{insc.etudiant?.nom || '-'}</TableCell>
                        <TableCell>{insc.etudiant?.prenom || '-'}</TableCell>
                        <TableCell>{insc.specialite?.libelle || '-'}</TableCell>
                        <TableCell>{insc.niveau}</TableCell>
                        <TableCell>{insc.codePeriode || insc.periode || '-'}</TableCell>
                        <TableCell>{insc.demission ? 'OUI' : 'NON'}</TableCell>
                        <TableCell>{insc.dossierDocs?.BTS_HND_LIC ? 'OUI' : 'NON'}</TableCell>
                        <TableCell>{insc.dossierDocs?.ACTE_NAISSANCE ? 'OUI' : 'NON'}</TableCell>
                        <TableCell>{insc.dossierDocs?.BAC_GCE ? 'OUI' : 'NON'}</TableCell>
                        <TableCell>{insc.dossierDocs?.PROBATOIRE ? 'OUI' : 'NON'}</TableCell>
                        <TableCell>{insc.dossierDocs?.CNI ? 'OUI' : 'NON'}</TableCell>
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
        <Button
          size="sm"
          onClick={() => saveMutation.mutate()}
          disabled={!selectedInscription || saveMutation.isPending}
        >
          {saveMutation.isPending && <Loader2 className="mr-1 h-4 w-4 animate-spin" />}
          OK
        </Button>
        <Button variant="outline" size="sm" onClick={handleAbandonner}>
          Abandonner
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setSearchQuery('');
            setActiveSearch('');
            handleAbandonner();
          }}
        >
          Quitter
        </Button>
      </div>
    </div>
  );
}
