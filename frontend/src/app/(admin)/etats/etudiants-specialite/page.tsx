'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Cycle, Specialite } from '@/types';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { GraduationCap } from 'lucide-react';
import toast from 'react-hot-toast';

export default function EtudiantsSpecialitePage() {
  const [cycleId, setCycleId] = useState('');
  const [specialiteId, setSpecialiteId] = useState('');
  const [niveau, setNiveau] = useState('');
  const [periode, setPeriode] = useState('');

  const { data: cycles = [] } = useQuery({
    queryKey: ['cycles'],
    queryFn: async () => { const res = await api.get('/cycles'); return res.data as Cycle[]; },
  });

  const { data: specialites = [] } = useQuery({
    queryKey: ['specialites'],
    queryFn: async () => { const res = await api.get('/specialites'); return res.data as Specialite[]; },
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <GraduationCap className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Parametres d&apos;impression</h1>
          <p className="text-sm text-muted-foreground">Liste des etudiants par specialite</p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Label className="text-sm w-32 shrink-0 text-right">Cycle :</Label>
          <Select value={cycleId} onValueChange={setCycleId}>
            <SelectTrigger className="h-8 flex-1 text-sm">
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
          <Label className="text-sm w-32 shrink-0 text-right">Specialite :</Label>
          <Select value={specialiteId} onValueChange={setSpecialiteId}>
            <SelectTrigger className="h-8 flex-1 text-sm">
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
          <Label className="text-sm w-32 shrink-0 text-right">Niveau :</Label>
          <Select value={niveau} onValueChange={setNiveau}>
            <SelectTrigger className="h-8 w-32 text-sm">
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
          <Label className="text-sm w-32 shrink-0 text-right">Periode :</Label>
          <Select value={periode} onValueChange={setPeriode}>
            <SelectTrigger className="h-8 w-40 text-sm">
              <SelectValue placeholder="Selectionner" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="COURS DU JOUR">COURS DU JOUR</SelectItem>
              <SelectItem value="COURS DU SOIR">COURS DU SOIR</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Button size="sm" variant="outline" onClick={() => toast('Impression de la liste...')}>
            Imprimer la liste
          </Button>
          <Button size="sm" variant="outline" onClick={() => toast('Export Excel...')}>
            Export Excel
          </Button>
          <Button size="sm" variant="outline" onClick={() => toast('Situation des dossiers...')}>
            Situation des dossiers
          </Button>
          <Button size="sm" variant="outline" onClick={() => toast('Stats inscriptions...')}>
            Stats inscriptions
          </Button>
        </div>
      </div>
    </div>
  );
}
