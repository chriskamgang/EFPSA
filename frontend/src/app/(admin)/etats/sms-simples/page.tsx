'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Cycle, Specialite } from '@/types';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
import { Send } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SmsSimplesPage() {
  const [cycleId, setCycleId] = useState('');
  const [specialiteId, setSpecialiteId] = useState('');
  const [niveau, setNiveau] = useState('');
  const [periode, setPeriode] = useState('');
  const [message, setMessage] = useState('');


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
        <Send className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Envoi des SMS simples</h1>
          <p className="text-sm text-muted-foreground">Envoyer des SMS personnalises aux etudiants</p>
        </div>
      </div>

      <div className="space-y-4">
        {/* Filters */}
        <div className="flex items-center gap-3">
          <Label className="text-sm w-24 shrink-0 text-right">Cycle :</Label>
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
          <Label className="text-sm w-24 shrink-0 text-right">Specialite :</Label>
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

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <Label className="text-sm w-24 shrink-0 text-right">Niveau :</Label>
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
            <Label className="text-sm shrink-0">Periode :</Label>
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
        </div>

        {/* Load button */}
        <div className="flex items-center gap-3">
          <Button size="sm" variant="outline" onClick={() => toast('Chargement de la liste des etudiants...')}>
            Charger la liste des etudiants
          </Button>
          <span className="text-sm font-bold">0</span>
        </div>

        {/* Table */}
        <Card>
          <CardContent className="p-0">
            <div className="max-h-[250px] overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="font-semibold text-xs">Matricule</TableHead>
                    <TableHead className="font-semibold text-xs">Nom</TableHead>
                    <TableHead className="font-semibold text-xs">Prenom</TableHead>
                    <TableHead className="font-semibold text-xs">Specialite</TableHead>
                    <TableHead className="font-semibold text-xs">Niveau</TableHead>
                    <TableHead className="font-semibold text-xs">Periode</TableHead>
                    <TableHead className="font-semibold text-xs">Telephone</TableHead>
                    <TableHead className="font-semibold text-xs">Tel pere</TableHead>
                    <TableHead className="font-semibold text-xs">Tel personne contact</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-6 text-muted-foreground text-xs">
                      Chargez la liste des etudiants.
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Message */}
        <div className="space-y-2">
          <Label className="text-sm">Message SMS :</Label>
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Saisissez le message a envoyer..."
            className="text-sm"
            rows={3}
          />
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-3">
          <Button size="sm" onClick={() => toast('Envoi des SMS...')}>
            <Send className="mr-1 h-4 w-4" />
            Envoyer les SMS
          </Button>
        </div>
      </div>
    </div>
  );
}
