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
import { Heart } from 'lucide-react';
import toast from 'react-hot-toast';

export default function StatutParticulierPage() {
  const [etablissement, setEtablissement] = useState('');

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Heart className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Parametres d&apos;impression</h1>
          <p className="text-sm text-muted-foreground">Liste des eleves sous statut particulier</p>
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

        <div className="flex items-center gap-3 pt-2">
          <Button size="sm" variant="outline" onClick={() => toast('Impression de la liste des eleves sous statut particulier...')}>
            Imprimer la liste des eleves sous statut particulier
          </Button>
        </div>
      </div>
    </div>
  );
}
