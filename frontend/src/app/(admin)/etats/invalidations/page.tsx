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
import { ClipboardList } from 'lucide-react';
import toast from 'react-hot-toast';

export default function InvalidationsPage() {
  const [etablissement, setEtablissement] = useState('');
  const [date1, setDate1] = useState('');
  const [date2, setDate2] = useState('');

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <ClipboardList className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Parametres d&apos;impression</h1>
          <p className="text-sm text-muted-foreground">Liste des invalidations pour une periode donnee</p>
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

        <div className="flex items-center gap-3 pt-2">
          <Button size="sm" variant="outline" onClick={() => toast('Impression de la liste des invalidations...')}>
            Imprimer la liste des invalidations
          </Button>
        </div>
      </div>
    </div>
  );
}
