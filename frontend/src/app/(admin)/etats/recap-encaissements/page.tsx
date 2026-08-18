'use client';

import React, { useState } from 'react';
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
import { PieChart } from 'lucide-react';
import toast from 'react-hot-toast';

export default function RecapEncaissementsPage() {
  const [etablissement, setEtablissement] = useState('');
  const [date1, setDate1] = useState('');
  const [date2, setDate2] = useState('');
  const [parUtilisateur, setParUtilisateur] = useState(false);
  const [user, setUser] = useState('');

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <PieChart className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Parametres d&apos;impression</h1>
          <p className="text-sm text-muted-foreground">Recapitulatif des encaissements groupes par type pour une periode</p>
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
          <Label className="text-sm w-32 shrink-0 text-right">Date1 :</Label>
          <Input type="date" value={date1} onChange={(e) => setDate1(e.target.value)} className="h-8 w-40 text-sm" />
          <Label className="text-sm shrink-0">Date2 :</Label>
          <Input type="date" value={date2} onChange={(e) => setDate2(e.target.value)} className="h-8 w-40 text-sm" />
        </div>

        <fieldset className="border rounded-md p-4 space-y-3">
          <legend className="text-sm font-medium px-2">Journal multi exercices</legend>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="parUtilisateur" checked={parUtilisateur} onChange={(e) => setParUtilisateur(e.target.checked)} className="h-4 w-4 rounded border-gray-300" />
            <Label htmlFor="parUtilisateur" className="text-sm">Par utilisateur</Label>
          </div>
          <div className="flex items-center gap-3">
            <Label className="text-sm w-32 shrink-0 text-right">User :</Label>
            <Input value={user} onChange={(e) => setUser(e.target.value)} disabled={!parUtilisateur} className="h-8 flex-1 text-sm" />
          </div>
        </fieldset>

        <div className="flex flex-col items-center gap-3 pt-2">
          <Button variant="outline" className="w-auto" onClick={() => toast('Impression journal des inscriptions multi exercices...')}>
            Imprimer journal des inscriptions multi exercices
          </Button>
          <Button variant="outline" className="w-auto" onClick={() => toast('Impression journal des encaissements multi exercices...')}>
            Imprimer journal des encaissements multi exercices
          </Button>
        </div>
      </div>
    </div>
  );
}
