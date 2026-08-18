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
import { Card, CardContent } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { BarChart3 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function RecouvrementsPage() {
  const [etablissement, setEtablissement] = useState('');
  const [niveau, setNiveau] = useState('');

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <BarChart3 className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Informations recapitulatives</h1>
          <p className="text-sm text-muted-foreground">Etat des recouvrements</p>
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
          <Label className="text-sm w-32 shrink-0 text-right">Niveau :</Label>
          <Select value={niveau} onValueChange={setNiveau}>
            <SelectTrigger className="h-8 w-40 text-sm">
              <SelectValue placeholder="Selectionner" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">1</SelectItem>
              <SelectItem value="2">2</SelectItem>
              <SelectItem value="3">3</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Two tables side by side */}
        <div className="flex gap-4">
          {/* Left: Nombre d'etudiant par specialite */}
          <div className="flex-1">
            <p className="text-sm font-medium mb-2">Nombre d&apos;etudiant par specialite</p>
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="font-semibold text-xs">Code specialite</TableHead>
                      <TableHead className="font-semibold text-xs">Niveau</TableHead>
                      <TableHead className="font-semibold text-xs">Periode</TableHead>
                      <TableHead className="font-semibold text-xs">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-6 text-muted-foreground text-xs">
                        Selectionnez un etablissement.
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>

          {/* Right: Encaissement par type de paiement */}
          <div className="flex-1">
            <p className="text-sm font-medium mb-2">Encaissement par type de paiement</p>
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="font-semibold text-xs">Type paiement</TableHead>
                      <TableHead className="font-semibold text-xs">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell colSpan={2} className="text-center py-6 text-muted-foreground text-xs">
                        Selectionnez un etablissement.
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </div>

        <p className="text-sm text-center">Nbre total d&apos;etudiant : <strong>0</strong></p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Button size="sm" variant="outline" onClick={() => toast('Etat de recouvrement global pour l\'etablissement...')}>
            Etat de recouvrement global pour l&apos;etablissement selectionne
          </Button>
          <span className="text-sm font-bold">&gt;&gt;&gt;&gt;&gt;</span>
          <Button size="sm" variant="outline" onClick={() => toast('Export Excel etat de recouvrement...')}>
            Export excel Etat de recouvrement global pour l&apos;etablissement selectionne
          </Button>
        </div>

        <div className="flex justify-center">
          <Button size="sm" variant="outline" onClick={() => toast('Etat de recouvrement global pour le niveau...')}>
            Etat de recouvrement global pour le niveau selectionne
          </Button>
        </div>
      </div>
    </div>
  );
}
