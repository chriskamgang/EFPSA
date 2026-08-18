'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Etudiant, Moratoire } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Clock, Search, Loader2, Save } from 'lucide-react';

export default function PaiementsMoratoirePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEtudiant, setSelectedEtudiant] = useState<Etudiant | null>(null);
  const [montant, setMontant] = useState('');
  const [dateP, setDateP] = useState(new Date().toISOString().substring(0, 10));
  const [numeroRecu, setNumeroRecu] = useState('');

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

  // Fetch moratoires
  const { data: moratoires = [], isLoading: isLoadingMoratoires } = useQuery({
    queryKey: ['moratoires'],
    queryFn: async () => {
      const res = await api.get('/moratoires');
      return res.data as Moratoire[];
    },
  });

  const handleSelectEtudiant = (etudiant: Etudiant) => {
    setSelectedEtudiant(etudiant);
    setSearchQuery('');
  };

  // Filter moratoires for selected student
  const studentMoratoires = selectedEtudiant
    ? moratoires.filter(m => m.inscription?.etudiant?.id === selectedEtudiant.id)
    : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Clock className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Paiement des Moratoires</h1>
          <p className="text-sm text-muted-foreground">Enregistrement des paiements de moratoires</p>
        </div>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-md p-4 text-sm text-amber-800">
        Cette fonctionnalite est en cours de developpement. Le formulaire ci-dessous permet de preparer un paiement de moratoire.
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

      {/* Moratoires of the student */}
      {selectedEtudiant && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Moratoires de l&apos;etudiant ({studentMoratoires.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingMoratoires ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
                <span className="ml-2 text-muted-foreground">Chargement...</span>
              </div>
            ) : studentMoratoires.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                Aucun moratoire trouve pour cet etudiant.
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="font-semibold">Annee acad.</TableHead>
                      <TableHead className="font-semibold">Montant total</TableHead>
                      <TableHead className="font-semibold">Montant paye</TableHead>
                      <TableHead className="font-semibold">Montant restant</TableHead>
                      <TableHead className="font-semibold">Nb echeances</TableHead>
                      <TableHead className="font-semibold">Etat</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {studentMoratoires.map((m) => (
                      <TableRow key={m.id}>
                        <TableCell>{m.inscription?.anneeAcademique?.libelle || '-'}</TableCell>
                        <TableCell>{(m.montantTotal || 0).toLocaleString()} FCFA</TableCell>
                        <TableCell className="text-green-700">{(m.montantPaye || 0).toLocaleString()} FCFA</TableCell>
                        <TableCell className="text-red-700">{(m.montantRestant || 0).toLocaleString()} FCFA</TableCell>
                        <TableCell>{m.nombreEcheances}</TableCell>
                        <TableCell>
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                            m.estSolde
                              ? 'bg-green-100 text-green-800'
                              : m.estApprouve
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {m.estSolde ? 'Solde' : m.estApprouve ? 'Approuve' : 'En attente'}
                          </span>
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

      {/* Payment form */}
      {selectedEtudiant && studentMoratoires.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Formulaire de paiement</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="montant">Montant</Label>
                  <Input id="montant" type="number" value={montant} onChange={(e) => setMontant(e.target.value)} placeholder="0" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="datePaiement">Date paiement</Label>
                  <Input id="datePaiement" type="date" value={dateP} onChange={(e) => setDateP(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="numeroRecu">N. Recu</Label>
                  <Input id="numeroRecu" value={numeroRecu} onChange={(e) => setNumeroRecu(e.target.value)} placeholder="Numero recu" />
                </div>
              </div>
              <div className="flex items-center gap-3 pt-2">
                <Button disabled>
                  <Save className="mr-2 h-4 w-4" />
                  Enregistrer le paiement (bientot disponible)
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
