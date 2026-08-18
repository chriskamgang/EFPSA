'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { TypePaiement } from '@/types';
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
import { CreditCard } from 'lucide-react';
import toast from 'react-hot-toast';

export default function PaiementsPeriodePage() {
  const [etablissement, setEtablissement] = useState('');
  const [date1, setDate1] = useState('');
  const [date2, setDate2] = useState('');
  const [parLieuDepot, setParLieuDepot] = useState(false);
  const [lieuDepot, setLieuDepot] = useState('');
  const [parTypePaiement, setParTypePaiement] = useState(false);
  const [typePaiementId, setTypePaiementId] = useState('');

  const { data: typesPaiement = [] } = useQuery({
    queryKey: ['types-paiement'],
    queryFn: async () => {
      const res = await api.get('/types-paiement');
      return res.data as TypePaiement[];
    },
  });

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <CreditCard className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Parametres d&apos;impression</h1>
          <p className="text-sm text-muted-foreground">Editer tous les paiements de la scolarite pour une periode donnee</p>
        </div>
      </div>

      <div className="space-y-4">
        {/* Etablissement */}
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

        {/* Date1 + Date2 */}
        <div className="flex items-center gap-3">
          <Label className="text-sm w-32 shrink-0 text-right">Date1 :</Label>
          <Input type="date" value={date1} onChange={(e) => setDate1(e.target.value)} className="h-8 w-40 text-sm" />
          <Label className="text-sm shrink-0">Date2 :</Label>
          <Input type="date" value={date2} onChange={(e) => setDate2(e.target.value)} className="h-8 w-40 text-sm" />
        </div>

        {/* Export button */}
        <div className="flex justify-center pt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => toast('Export Excel de tous les paiements...')}
          >
            EXPORTEZ VERS EXCEL TOUS LES PAIEMENTS
          </Button>
        </div>

        {/* Par lieu de depot */}
        <fieldset className="border rounded-md p-4 space-y-3">
          <legend className="text-sm font-medium px-2">Par lieu de depot</legend>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="parLieuDepot"
              checked={parLieuDepot}
              onChange={(e) => setParLieuDepot(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300"
            />
            <Label htmlFor="parLieuDepot" className="text-sm">Par lieu de depot</Label>
          </div>
          <div className="flex items-center gap-3">
            <Label className="text-sm w-32 shrink-0 text-right">Lieu de depot :</Label>
            <Input
              value={lieuDepot}
              onChange={(e) => setLieuDepot(e.target.value)}
              disabled={!parLieuDepot}
              className="h-8 flex-1 text-sm"
            />
          </div>
        </fieldset>

        {/* Par type de paiement */}
        <fieldset className="border rounded-md p-4 space-y-3">
          <legend className="text-sm font-medium px-2">Par type de paiement</legend>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="parTypePaiement"
              checked={parTypePaiement}
              onChange={(e) => setParTypePaiement(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300"
            />
            <Label htmlFor="parTypePaiement" className="text-sm">Par type de paiement</Label>
          </div>
          <div className="flex items-center gap-3">
            <Label className="text-sm w-32 shrink-0 text-right">Type de paiement :</Label>
            <Select value={typePaiementId} onValueChange={setTypePaiementId} disabled={!parTypePaiement}>
              <SelectTrigger className="h-8 flex-1 text-sm">
                <SelectValue placeholder="Selectionner" />
              </SelectTrigger>
              <SelectContent>
                {typesPaiement.map((tp) => (
                  <SelectItem key={tp.id} value={String(tp.id)}>{tp.libelle}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </fieldset>

        {/* Bottom buttons */}
        <div className="flex items-center gap-3 pt-2">
          <Button size="sm" variant="outline" onClick={() => toast('Impression des validations...')}>
            Imp les validations
          </Button>
          <Button size="sm" variant="outline" onClick={() => toast('Impression des validations et versements...')}>
            Imp les validations et versements
          </Button>
          <Button size="sm" variant="outline" onClick={() => toast('Impression des versements...')}>
            Imp les versements
          </Button>
        </div>
      </div>
    </div>
  );
}
