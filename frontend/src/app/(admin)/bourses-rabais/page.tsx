'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Etudiant, Inscription, MotifRabais } from '@/types';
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
import { Textarea } from '@/components/ui/textarea';
import { Tags, Search, Loader2, Save } from 'lucide-react';

export default function BoursesRabaisPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEtudiant, setSelectedEtudiant] = useState<Etudiant | null>(null);
  const [selectedInscription, setSelectedInscription] = useState<Inscription | null>(null);
  const [type, setType] = useState('');
  const [motifId, setMotifId] = useState('');
  const [montant, setMontant] = useState('');
  const [pourcentage, setPourcentage] = useState('');
  const [observation, setObservation] = useState('');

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
  const { data: studentInscriptions = [] } = useQuery({
    queryKey: ['inscriptions-etudiant', selectedEtudiant?.id],
    queryFn: async () => {
      if (!selectedEtudiant) return [];
      const res = await api.get(`/inscriptions/etudiant/${selectedEtudiant.id}`);
      return res.data as Inscription[];
    },
    enabled: !!selectedEtudiant,
  });

  // Fetch motifs rabais
  const { data: motifsRabais = [] } = useQuery({
    queryKey: ['motifs-rabais'],
    queryFn: async () => {
      const res = await api.get('/motifs-rabais');
      return res.data as MotifRabais[];
    },
  });

  const handleSelectEtudiant = (etudiant: Etudiant) => {
    setSelectedEtudiant(etudiant);
    setSelectedInscription(null);
    setSearchQuery('');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Tags className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mise sous Bourse / Rabais / Moratoire</h1>
          <p className="text-sm text-muted-foreground">Attribution de bourses, rabais et moratoires aux etudiants</p>
        </div>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-md p-4 text-sm text-amber-800">
        Cette fonctionnalite est en cours de developpement. Le formulaire ci-dessous permet de preparer l&apos;attribution.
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
            <CardTitle className="text-base">Selectionner l&apos;inscription</CardTitle>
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

      {/* Attribution form */}
      {selectedInscription && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Formulaire d&apos;attribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Type</Label>
                  <Select value={type} onValueChange={setType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selectionner le type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="BOURSE">Bourse</SelectItem>
                      <SelectItem value="RABAIS">Rabais</SelectItem>
                      <SelectItem value="MORATOIRE">Moratoire</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Motif</Label>
                  <Select value={motifId} onValueChange={setMotifId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selectionner le motif" />
                    </SelectTrigger>
                    <SelectContent>
                      {motifsRabais.map((m) => (
                        <SelectItem key={m.id} value={String(m.id)}>
                          {m.libelle}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="montant">Montant</Label>
                  <Input id="montant" type="number" value={montant} onChange={(e) => setMontant(e.target.value)} placeholder="0" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pourcentage">Pourcentage (%)</Label>
                  <Input id="pourcentage" type="number" value={pourcentage} onChange={(e) => setPourcentage(e.target.value)} placeholder="0" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="observation">Observation</Label>
                <Textarea
                  id="observation"
                  value={observation}
                  onChange={(e) => setObservation(e.target.value)}
                  placeholder="Observation..."
                  rows={3}
                />
              </div>
              <div className="flex items-center gap-3 pt-2">
                <Button disabled>
                  <Save className="mr-2 h-4 w-4" />
                  Enregistrer (bientot disponible)
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
