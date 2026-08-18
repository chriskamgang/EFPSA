'use client';

import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { Etudiant, Inscription, Paiement, TypePaiement, Banque, Specialite } from '@/types';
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { CreditCard, Search, Loader2, Save, X, Plus, Printer, Eye, CalendarDays } from 'lucide-react';

// ── Schema ──────────────────────────────────────────────────
const fraisDiversSchema = z.object({
  typePaiementId: z.string().min(1, 'Le type de paiement est requis'),
  matricule: z.string().optional(),
  montant: z.coerce.number().min(1, 'Le montant est requis'),
  quantite: z.coerce.number().optional(),
  lieuDepot: z.string().optional(),
  banqueId: z.string().min(1, 'La banque est requise'),
  dateVersement: z.string().min(1, 'La date de versement est requise'),
  numeroRecu: z.string().optional(),
  observation: z.string().optional(),
});

type FraisDiversFormData = z.infer<typeof fraisDiversSchema>;

// ── Helpers ─────────────────────────────────────────────────
function formatDateFR(date: Date): string {
  return date.toLocaleDateString('fr-FR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function formatTimeFR(date: Date): string {
  return date.toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function isSameDay(dateStr: string, today: Date): boolean {
  const d = new Date(dateStr);
  return (
    d.getFullYear() === today.getFullYear() &&
    d.getMonth() === today.getMonth() &&
    d.getDate() === today.getDate()
  );
}

// ── Component ───────────────────────────────────────────────
export default function FraisDiversPage() {
  const queryClient = useQueryClient();

  // Real-time clock
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Search / selection state
  const [matriculeSearch, setMatriculeSearch] = useState('');
  const [selectedEtudiant, setSelectedEtudiant] = useState<Etudiant | null>(null);
  const [selectedInscription, setSelectedInscription] = useState<Inscription | null>(null);

  // Filter state
  const [filterSpecialite, setFilterSpecialite] = useState<string>('');
  const [filterNiveau, setFilterNiveau] = useState<string>('');
  const [showTodayOnly, setShowTodayOnly] = useState(false);

  // ── Form ────────────────────────────────────────────────
  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors },
  } = useForm<FraisDiversFormData>({
    resolver: zodResolver(fraisDiversSchema),
    defaultValues: {
      typePaiementId: '',
      matricule: '',
      montant: 0,
      quantite: 1,
      lieuDepot: '',
      banqueId: '',
      dateVersement: new Date().toISOString().substring(0, 10),
      numeroRecu: '',
      observation: '',
    },
  });

  // ── Queries ─────────────────────────────────────────────
  const { data: typesPaiement = [] } = useQuery({
    queryKey: ['types-paiement'],
    queryFn: async () => {
      const res = await api.get('/types-paiement');
      return res.data as TypePaiement[];
    },
  });

  const { data: banques = [] } = useQuery({
    queryKey: ['banques'],
    queryFn: async () => {
      const res = await api.get('/banques');
      return res.data as Banque[];
    },
  });

  const { data: specialites = [] } = useQuery({
    queryKey: ['specialites'],
    queryFn: async () => {
      const res = await api.get('/specialites');
      return res.data as Specialite[];
    },
  });

  // All payments (frais divers)
  const { data: allPaiements = [], isLoading: isLoadingPaiements } = useQuery({
    queryKey: ['paiements-frais-divers'],
    queryFn: async () => {
      const res = await api.get('/paiements');
      return res.data as Paiement[];
    },
  });

  // Search student by matricule
  const {
    isLoading: isSearching,
    refetch: searchStudent,
  } = useQuery({
    queryKey: ['etudiants-search', matriculeSearch],
    queryFn: async () => {
      if (!matriculeSearch) return [];
      const res = await api.get(`/etudiants/search?q=${encodeURIComponent(matriculeSearch)}`);
      return res.data as Etudiant[];
    },
    enabled: false,
  });

  // Student inscriptions
  const { data: studentInscriptions = [] } = useQuery({
    queryKey: ['inscriptions-etudiant', selectedEtudiant?.id],
    queryFn: async () => {
      if (!selectedEtudiant) return [];
      const res = await api.get(`/inscriptions/etudiant/${selectedEtudiant.id}`);
      return res.data as Inscription[];
    },
    enabled: !!selectedEtudiant,
  });

  // Auto-select first inscription when student changes
  useEffect(() => {
    if (studentInscriptions.length > 0) {
      setSelectedInscription(studentInscriptions[0]);
    }
  }, [studentInscriptions]);

  // ── Mutation ────────────────────────────────────────────
  const createMutation = useMutation({
    mutationFn: (data: FraisDiversFormData) =>
      api.post('/paiements', {
        inscriptionId: selectedInscription?.id,
        typePaiementId: Number(data.typePaiementId),
        banqueId: Number(data.banqueId),
        montant: data.montant,
        datePaiement: data.dateVersement,
        numeroRecu: data.numeroRecu,
        observation: data.observation,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['paiements-frais-divers'] });
      toast.success('Paiement frais divers enregistre avec succes');
      handleNouveau();
    },
    onError: () => toast.error("Erreur lors de l'enregistrement"),
  });

  // ── Handlers ────────────────────────────────────────────
  const handleRechercher = () => {
    if (!matriculeSearch.trim()) {
      toast.error('Veuillez saisir un matricule');
      return;
    }
    searchStudent().then(({ data }) => {
      if (data && data.length > 0) {
        const etudiant = data[0];
        setSelectedEtudiant(etudiant);
        setValue('matricule', etudiant.matricule);
        toast.success(`Etudiant trouve: ${etudiant.nom} ${etudiant.prenom}`);
      } else {
        toast.error('Aucun etudiant trouve avec ce matricule');
        setSelectedEtudiant(null);
        setSelectedInscription(null);
      }
    });
  };

  const handleNouveau = () => {
    reset({
      typePaiementId: '',
      matricule: '',
      montant: 0,
      quantite: 1,
      lieuDepot: '',
      banqueId: '',
      dateVersement: new Date().toISOString().substring(0, 10),
      numeroRecu: '',
      observation: '',
    });
    setSelectedEtudiant(null);
    setSelectedInscription(null);
    setMatriculeSearch('');
  };

  const handleAnnuler = () => {
    handleNouveau();
  };

  const handleImprimerRecu = () => {
    toast.success('Impression du recu en cours...');
    window.print();
  };

  const onSubmit = (data: FraisDiversFormData) => {
    if (!selectedInscription) {
      toast.error('Veuillez rechercher et selectionner un etudiant');
      return;
    }
    createMutation.mutate(data);
  };

  // ── Filtered payments ───────────────────────────────────
  const filteredPaiements = allPaiements.filter((p) => {
    // Filter by today
    if (showTodayOnly && !isSameDay(p.datePaiement || p.createdAt, now)) {
      return false;
    }
    // Filter by specialite
    if (filterSpecialite && p.inscription?.specialite) {
      if (String(p.inscription.specialite.id) !== filterSpecialite) return false;
    }
    // Filter by niveau
    if (filterNiveau && p.inscription) {
      if (String(p.inscription.niveau) !== filterNiveau) return false;
    }
    return true;
  });

  // ── Render ──────────────────────────────────────────────
  return (
    <div className="space-y-4">
      {/* ── Header: CAISSE DU [date] ── */}
      <div className="flex items-center justify-between bg-primary text-primary-foreground rounded-lg px-6 py-4">
        <div className="flex items-center gap-3">
          <CreditCard className="h-8 w-8" />
          <div>
            <h1 className="text-xl font-bold uppercase">
              CAISSE DU {formatDateFR(now).toUpperCase()}
            </h1>
            <p className="text-sm opacity-90">Paiement Frais Divers</p>
          </div>
        </div>
        <div className="text-2xl font-mono font-bold">{formatTimeFR(now)}</div>
      </div>

      {/* ── Filter bar ── */}
      <Card>
        <CardContent className="py-3">
          <div className="flex items-end gap-3 flex-wrap">
            <div className="space-y-1 min-w-[180px]">
              <Label className="text-xs">Specialite</Label>
              <Select value={filterSpecialite} onValueChange={setFilterSpecialite}>
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="Toutes" />
                </SelectTrigger>
                <SelectContent>
                  {specialites.map((s) => (
                    <SelectItem key={s.id} value={String(s.id)}>
                      {s.libelle}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1 min-w-[100px]">
              <Label className="text-xs">Niveau</Label>
              <Select value={filterNiveau} onValueChange={setFilterNiveau}>
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="Tous" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1</SelectItem>
                  <SelectItem value="2">2</SelectItem>
                  <SelectItem value="3">3</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="h-9"
              onClick={() => {
                setFilterSpecialite('');
                setFilterNiveau('');
                setShowTodayOnly(false);
              }}
            >
              <Eye className="mr-2 h-4 w-4" />
              Afficher tout
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-9"
              onClick={() => {
                setShowTodayOnly(true);
              }}
            >
              <CalendarDays className="mr-2 h-4 w-4" />
              Afficher pour la journee
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* ── 2-column layout: table left, form right ── */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* ── Left: Payment list (3/5) ── */}
        <Card className="lg:col-span-3">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">
              Liste des paiements ({filteredPaiements.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingPaiements ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
                <span className="ml-2 text-muted-foreground">Chargement...</span>
              </div>
            ) : filteredPaiements.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                Aucun paiement enregistre.
              </div>
            ) : (
              <div className="rounded-md border max-h-[500px] overflow-y-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="font-semibold">Numero</TableHead>
                      <TableHead className="font-semibold">Matricule</TableHead>
                      <TableHead className="font-semibold">Nom</TableHead>
                      <TableHead className="font-semibold">Prenom</TableHead>
                      <TableHead className="font-semibold">Type Paiement</TableHead>
                      <TableHead className="font-semibold text-right">Montant</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredPaiements.map((p, idx) => {
                      const etudiant = p.inscription?.etudiant;
                      const montantDu =
                        p.inscription?.montantInscription ?? 0;
                      const isDebt = p.montant < montantDu;
                      return (
                        <TableRow key={p.id}>
                          <TableCell>{idx + 1}</TableCell>
                          <TableCell className="font-mono text-xs">
                            {etudiant?.matricule || '-'}
                          </TableCell>
                          <TableCell>{etudiant?.nom || '-'}</TableCell>
                          <TableCell>{etudiant?.prenom || '-'}</TableCell>
                          <TableCell>{p.typePaiement?.libelle || '-'}</TableCell>
                          <TableCell
                            className={`text-right font-semibold ${
                              isDebt ? 'text-red-600' : 'text-green-600'
                            }`}
                          >
                            {(p.montant || 0).toLocaleString()} FCFA
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* ── Right: Payment form (2/5) ── */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Formulaire de paiement</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
              {/* Type paiement */}
              <div className="space-y-1">
                <Label className="text-xs">Type paiement</Label>
                <Controller
                  name="typePaiementId"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className="h-9">
                        <SelectValue placeholder="Selectionner" />
                      </SelectTrigger>
                      <SelectContent>
                        {typesPaiement.map((tp) => (
                          <SelectItem key={tp.id} value={String(tp.id)}>
                            {tp.libelle}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.typePaiementId && (
                  <p className="text-xs text-red-500">{errors.typePaiementId.message}</p>
                )}
              </div>

              {/* Matricule + Rechercher */}
              <div className="space-y-1">
                <Label className="text-xs">Matricule</Label>
                <div className="flex gap-2">
                  <Input
                    className="h-9"
                    placeholder="Saisir le matricule"
                    value={matriculeSearch}
                    onChange={(e) => setMatriculeSearch(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleRechercher();
                      }
                    }}
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    className="h-9 px-3"
                    onClick={handleRechercher}
                    disabled={isSearching}
                  >
                    {isSearching ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Search className="h-4 w-4" />
                    )}
                    <span className="ml-1">Rechercher</span>
                  </Button>
                </div>
              </div>

              {/* Student info display */}
              {selectedEtudiant && (
                <div className="p-2 bg-blue-50 rounded-md text-xs border border-blue-200">
                  <span className="font-semibold">
                    {selectedEtudiant.matricule}
                  </span>{' '}
                  - {selectedEtudiant.nom} {selectedEtudiant.prenom}
                  {selectedInscription && (
                    <span className="block text-muted-foreground mt-0.5">
                      {selectedInscription.specialite?.libelle || ''} - Niv.
                      {selectedInscription.niveau}
                    </span>
                  )}
                </div>
              )}

              {/* Montant / Quantite */}
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label htmlFor="montant" className="text-xs">
                    Montant
                  </Label>
                  <Input
                    id="montant"
                    type="number"
                    className="h-9"
                    {...register('montant')}
                    placeholder="0"
                  />
                  {errors.montant && (
                    <p className="text-xs text-red-500">{errors.montant.message}</p>
                  )}
                </div>
                <div className="space-y-1">
                  <Label htmlFor="quantite" className="text-xs">
                    Quantite
                  </Label>
                  <Input
                    id="quantite"
                    type="number"
                    className="h-9"
                    {...register('quantite')}
                    placeholder="1"
                  />
                </div>
              </div>

              {/* Lieu de depot */}
              <div className="space-y-1">
                <Label htmlFor="lieuDepot" className="text-xs">
                  Lieu de depot
                </Label>
                <Input
                  id="lieuDepot"
                  className="h-9"
                  {...register('lieuDepot')}
                  placeholder="Lieu de depot"
                />
              </div>

              {/* Banque */}
              <div className="space-y-1">
                <Label className="text-xs">Banque</Label>
                <Controller
                  name="banqueId"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className="h-9">
                        <SelectValue placeholder="Selectionner" />
                      </SelectTrigger>
                      <SelectContent>
                        {banques.map((b) => (
                          <SelectItem key={b.id} value={String(b.id)}>
                            {b.nom}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.banqueId && (
                  <p className="text-xs text-red-500">{errors.banqueId.message}</p>
                )}
              </div>

              {/* Date versement */}
              <div className="space-y-1">
                <Label htmlFor="dateVersement" className="text-xs">
                  Date versement
                </Label>
                <Input
                  id="dateVersement"
                  type="date"
                  className="h-9"
                  {...register('dateVersement')}
                />
                {errors.dateVersement && (
                  <p className="text-xs text-red-500">{errors.dateVersement.message}</p>
                )}
              </div>

              {/* N Recu */}
              <div className="space-y-1">
                <Label htmlFor="numeroRecu" className="text-xs">
                  N. Recu
                </Label>
                <Input
                  id="numeroRecu"
                  className="h-9"
                  {...register('numeroRecu')}
                  placeholder="Numero recu"
                />
              </div>

              {/* Observation */}
              <div className="space-y-1">
                <Label htmlFor="observation" className="text-xs">
                  Observation
                </Label>
                <Input
                  id="observation"
                  className="h-9"
                  {...register('observation')}
                  placeholder="Observation"
                />
              </div>

              {/* Action buttons */}
              <div className="grid grid-cols-2 gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-9"
                  onClick={handleNouveau}
                >
                  <Plus className="mr-1 h-4 w-4" />
                  Nouveau
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  className="h-9"
                  disabled={createMutation.isPending}
                >
                  {createMutation.isPending ? (
                    <Loader2 className="mr-1 h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="mr-1 h-4 w-4" />
                  )}
                  Enregistrer
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-9"
                  onClick={handleAnnuler}
                >
                  <X className="mr-1 h-4 w-4" />
                  Annuler
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="h-9"
                  onClick={handleImprimerRecu}
                >
                  <Printer className="mr-1 h-4 w-4" />
                  Imprimer Recu
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
