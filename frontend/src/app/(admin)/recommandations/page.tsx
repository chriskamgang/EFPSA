'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { Inscription, LettreRecommandation } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Mail, Loader2, Printer, Search } from 'lucide-react';

const schema = z.object({
  dateDebut: z.string().min(1, 'Requis'),
  dateFin: z.string().min(1, 'Requis'),
  entrepriseSollicitee: z.string().min(1, 'Requis'),
});

type FormData = z.infer<typeof schema>;

export default function RecommandationsPage() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [selectedInscRowId, setSelectedInscRowId] = useState<number | null>(null);
  const [selectedInscription, setSelectedInscription] = useState<Inscription | null>(null);
  const [selectedRecoRowId, setSelectedRecoRowId] = useState<number | null>(null);
  const [selectedReco, setSelectedReco] = useState<LettreRecommandation | null>(null);

  const { register, handleSubmit, reset, setValue } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { dateDebut: '', dateFin: '', entrepriseSollicitee: '' },
  });

  // Fetch all inscriptions
  const { data: allInscriptions = [], isLoading } = useQuery({
    queryKey: ['inscriptions'],
    queryFn: async () => {
      const res = await api.get('/inscriptions');
      const data = res.data;
      return (Array.isArray(data) ? data : data.data || []) as Inscription[];
    },
  });

  // Filter by search
  const displayedInscriptions = activeSearch
    ? allInscriptions.filter((insc) => {
        const q = activeSearch.toLowerCase();
        const etud = insc.etudiant;
        if (!etud) return false;
        return (
          etud.matricule?.toLowerCase().includes(q) ||
          etud.nom?.toLowerCase().includes(q) ||
          etud.prenom?.toLowerCase().includes(q)
        );
      })
    : allInscriptions;

  // Fetch recommandations for selected inscription's student
  const { data: recommandations = [], isLoading: isLoadingRecos } = useQuery({
    queryKey: ['lettres-recommandation', selectedInscription?.etudiant?.id],
    queryFn: async () => {
      if (!selectedInscription?.etudiant?.id) return [];
      const res = await api.get(`/lettres-recommandation/etudiant/${selectedInscription.etudiant.id}`);
      return res.data as LettreRecommandation[];
    },
    enabled: !!selectedInscription?.etudiant?.id,
  });

  // Create
  const createMutation = useMutation({
    mutationFn: (data: FormData) => {
      if (!selectedInscription) throw new Error('Aucune inscription selectionnee');
      return api.post('/lettres-recommandation', {
        etudiantId: selectedInscription.etudiant?.id,
        inscriptionId: selectedInscription.id,
        dateDebut: data.dateDebut,
        dateFin: data.dateFin,
        entrepriseSollicitee: data.entrepriseSollicitee,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lettres-recommandation'] });
      toast.success('Lettre de recommandation enregistree');
      handleNouveau();
    },
    onError: () => toast.error('Erreur lors de l\'enregistrement'),
  });

  // Delete
  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/lettres-recommandation/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lettres-recommandation'] });
      toast.success('Lettre supprimee');
      setSelectedReco(null);
      setSelectedRecoRowId(null);
      handleNouveau();
    },
    onError: () => toast.error('Erreur lors de la suppression'),
  });

  const handleSearch = () => {
    setActiveSearch(searchQuery);
  };

  const handleSelectInscRow = (insc: Inscription) => {
    setSelectedInscRowId(insc.id);
    setSelectedInscription(insc);
  };

  const handleSelectRecoRow = (reco: LettreRecommandation) => {
    setSelectedRecoRowId(reco.id);
    setSelectedReco(reco);
    // Pre-fill form
    const r = reco as LettreRecommandation & { dateDebut?: string; dateFin?: string; entrepriseSollicitee?: string };
    setValue('dateDebut', r.dateDebut || r.objet || '');
    setValue('dateFin', r.dateFin || r.contenu || '');
    setValue('entrepriseSollicitee', r.entrepriseSollicitee || r.destinataire || '');
  };

  const handleNouveau = () => {
    setSelectedReco(null);
    setSelectedRecoRowId(null);
    reset({ dateDebut: '', dateFin: '', entrepriseSollicitee: '' });
  };

  const handleAnnuler = () => {
    handleNouveau();
  };

  const onSubmit = (data: FormData) => {
    if (!selectedInscription) {
      toast.error('Veuillez selectionner une inscription');
      return;
    }
    createMutation.mutate(data);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Mail className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Enregistrement des demandes de recommandation</h1>
          <p className="text-sm text-muted-foreground">Recommandations</p>
        </div>
      </div>

      {/* Search */}
      <div className="flex items-center gap-2">
        <Label className="text-xs shrink-0">Nom :</Label>
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          className="h-7 w-56 text-xs"
        />
        <Button size="sm" variant="outline" onClick={handleSearch} className="h-7 px-2">
          <Search className="h-3 w-3" />
        </Button>
      </div>

      {/* Inscriptions table */}
      <Card>
        <CardContent className="p-0">
          <div className="max-h-[280px] overflow-y-auto">
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
                <span className="ml-2 text-sm text-muted-foreground">Chargement...</span>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="font-semibold text-xs">Matricule</TableHead>
                    <TableHead className="font-semibold text-xs">Nom</TableHead>
                    <TableHead className="font-semibold text-xs">Prenom</TableHead>
                    <TableHead className="font-semibold text-xs">Specialite</TableHead>
                    <TableHead className="font-semibold text-xs">Niveau</TableHead>
                    <TableHead className="font-semibold text-xs">Periode</TableHead>
                    <TableHead className="font-semibold text-xs">Date validation</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {displayedInscriptions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-6 text-muted-foreground text-sm">
                        Aucune inscription trouvee.
                      </TableCell>
                    </TableRow>
                  ) : (
                    displayedInscriptions.map((insc) => (
                      <TableRow
                        key={insc.id}
                        className={`cursor-pointer text-xs ${
                          selectedInscRowId === insc.id
                            ? 'bg-blue-600 text-white hover:bg-blue-600'
                            : 'hover:bg-blue-50'
                        }`}
                        onClick={() => handleSelectInscRow(insc)}
                      >
                        <TableCell>{insc.etudiant?.matricule || '-'}</TableCell>
                        <TableCell>{insc.etudiant?.nom || '-'}</TableCell>
                        <TableCell>{insc.etudiant?.prenom || '-'}</TableCell>
                        <TableCell>{insc.specialite?.libelle || '-'}</TableCell>
                        <TableCell>{insc.niveau}</TableCell>
                        <TableCell>{insc.codePeriode || insc.periode || '-'}</TableCell>
                        <TableCell>
                          {insc.dateValidation
                            ? new Date(insc.dateValidation).toLocaleDateString('fr-FR')
                            : '-'}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Form fields */}
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <Label className="text-xs w-28 shrink-0 text-right">Date de debut :</Label>
          <Input type="date" {...register('dateDebut')} className="h-7 w-48 text-xs" />
        </div>
        <div className="flex items-center gap-3">
          <Label className="text-xs w-28 shrink-0 text-right">Date de fin :</Label>
          <Input type="date" {...register('dateFin')} className="h-7 w-48 text-xs" />
        </div>
        <div className="flex items-center gap-3">
          <Label className="text-xs w-28 shrink-0 text-right">Entreprise sollicitee :</Label>
          <Input {...register('entrepriseSollicitee')} className="h-7 flex-1 text-xs" />
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outline" size="sm" onClick={handleNouveau}>
          Nouveau
        </Button>
        <Button size="sm" onClick={handleSubmit(onSubmit)} disabled={createMutation.isPending}>
          {createMutation.isPending && <Loader2 className="mr-1 h-4 w-4 animate-spin" />}
          Enregistrer
        </Button>
        <Button variant="outline" size="sm" onClick={handleAnnuler}>
          Annuler
        </Button>
        <Button
          variant="destructive"
          size="sm"
          disabled={!selectedReco}
          onClick={() => {
            if (selectedReco && window.confirm('Etes-vous sur de vouloir supprimer cette lettre de recommandation ?')) {
              deleteMutation.mutate(selectedReco.id);
            }
          }}
        >
          Supprimer
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={!selectedReco}
          onClick={() => toast('Impression lettre en francais...')}
        >
          <Printer className="mr-1 h-4 w-4" />
          Imp la lettre de recommandation en francais
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={!selectedReco}
          onClick={() => toast('Printing recommendation letter in english...')}
        >
          <Printer className="mr-1 h-4 w-4" />
          Print recommendation letter&apos;s in english
        </Button>
      </div>

      {/* Recommandations table */}
      <Card>
        <CardContent className="p-0">
          <div className="max-h-[200px] overflow-y-auto">
            {isLoadingRecos ? (
              <div className="flex items-center justify-center py-6">
                <Loader2 className="h-5 w-5 animate-spin text-primary" />
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="font-semibold text-xs">Numero</TableHead>
                    <TableHead className="font-semibold text-xs">Matricule</TableHead>
                    <TableHead className="font-semibold text-xs">Nom</TableHead>
                    <TableHead className="font-semibold text-xs">Prenom</TableHead>
                    <TableHead className="font-semibold text-xs">Specialite</TableHead>
                    <TableHead className="font-semibold text-xs">Niveau</TableHead>
                    <TableHead className="font-semibold text-xs">Date de debut</TableHead>
                    <TableHead className="font-semibold text-xs">Date de fin</TableHead>
                    <TableHead className="font-semibold text-xs">Entreprise</TableHead>
                    <TableHead className="font-semibold text-xs">Annee academique</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recommandations.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={10} className="text-center py-4 text-muted-foreground text-xs">
                        {selectedInscription ? 'Aucune recommandation.' : 'Selectionnez une inscription.'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    recommandations.map((r, idx) => {
                      const rExt = r as LettreRecommandation & {
                        dateDebut?: string;
                        dateFin?: string;
                        entrepriseSollicitee?: string;
                        inscription?: Inscription;
                      };
                      const dateDebut = rExt.dateDebut || rExt.objet;
                      const dateFin = rExt.dateFin || rExt.contenu;
                      const entreprise = rExt.entrepriseSollicitee || rExt.destinataire || '-';

                      return (
                        <TableRow
                          key={r.id}
                          className={`cursor-pointer text-xs ${
                            selectedRecoRowId === r.id
                              ? 'bg-blue-600 text-white hover:bg-blue-600'
                              : 'hover:bg-blue-50'
                          }`}
                          onClick={() => handleSelectRecoRow(r)}
                        >
                          <TableCell>{idx + 1}</TableCell>
                          <TableCell>{r.etudiant?.matricule || selectedInscription?.etudiant?.matricule || '-'}</TableCell>
                          <TableCell>{r.etudiant?.nom || selectedInscription?.etudiant?.nom || '-'}</TableCell>
                          <TableCell>{r.etudiant?.prenom || selectedInscription?.etudiant?.prenom || '-'}</TableCell>
                          <TableCell>{rExt.inscription?.specialite?.libelle || selectedInscription?.specialite?.libelle || '-'}</TableCell>
                          <TableCell>{rExt.inscription?.niveau || selectedInscription?.niveau || '-'}</TableCell>
                          <TableCell>
                            {dateDebut ? new Date(dateDebut).toLocaleDateString('fr-FR') : '-'}
                          </TableCell>
                          <TableCell>
                            {dateFin ? new Date(dateFin).toLocaleDateString('fr-FR') : '-'}
                          </TableCell>
                          <TableCell>{entreprise}</TableCell>
                          <TableCell>{rExt.inscription?.anneeAcademique?.libelle || '-'}</TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            )}
          </div>
        </CardContent>
      </Card>

    </div>
  );
}
