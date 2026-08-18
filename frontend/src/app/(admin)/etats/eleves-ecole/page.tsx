'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Building2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ElevesEcolePage() {
  const [etablissement, setEtablissement] = useState('');
  const [statut, setStatut] = useState('');

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Building2 className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Parametres d&apos;impression</h1>
          <p className="text-sm text-muted-foreground">Liste des eleves par ecole</p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Label className="text-sm w-32 shrink-0 text-right">Etablissement :</Label>
          <Select value={etablissement} onValueChange={setEtablissement}>
            <SelectTrigger className="h-8 flex-1 text-sm">
              <SelectValue placeholder="Selectionner" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-3">
          <Label className="text-sm w-32 shrink-0 text-right">Statut :</Label>
          <Select value={statut} onValueChange={setStatut}>
            <SelectTrigger className="h-8 w-48 text-sm">
              <SelectValue placeholder="Selectionner" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous</SelectItem>
              <SelectItem value="boursier">Boursiers</SelectItem>
              <SelectItem value="redoublant">Redoublants</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Button size="sm" variant="outline" onClick={() => toast('Impression de la liste...')}>
            Imprimer la liste
          </Button>
          <Button size="sm" variant="outline" onClick={() => toast('Liste des boursiers...')}>
            Boursiers
          </Button>
          <Button size="sm" variant="outline" onClick={() => toast('Liste des redoublants...')}>
            Redoublants
          </Button>
        </div>
      </div>
    </div>
  );
}
