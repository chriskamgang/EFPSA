"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  CreditCard,
  GraduationCap,
  TrendingUp,
  Calendar,
  UserCheck,
  AlertTriangle,
  Loader2,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

const formatMontant = (n: number) =>
  new Intl.NumberFormat("fr-FR").format(n) + " FCFA";

export default function DashboardPage() {
  const { user } = useAuth();

  const { data: stats, isLoading } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: () => api.get("/dashboard/stats").then((r) => r.data),
    refetchInterval: 30000,
  });

  const statsCards = [
    {
      title: "Etudiants inscrits",
      value: stats?.totalEtudiants ?? "---",
      icon: Users,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      title: "Inscriptions",
      value: stats?.totalInscriptions ?? "---",
      icon: UserCheck,
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      title: "Paiements recus",
      value: stats ? formatMontant(stats.totalPaiements || 0) : "---",
      icon: CreditCard,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
    {
      title: "Taux de recouvrement",
      value: stats ? `${(stats.tauxRecouvrement || 0).toFixed(1)}%` : "---",
      icon: TrendingUp,
      color: "text-orange-600",
      bgColor: "bg-orange-50",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Banniere de bienvenue */}
      <Card className="border-0 bg-gradient-to-r from-blue-600 to-blue-800 text-white">
        <CardContent className="py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 rounded-full bg-white/20 flex items-center justify-center">
                <GraduationCap className="h-8 w-8" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">
                  Bienvenue, {user ? `${user.prenom} ${user.nom}` : "Utilisateur"} !
                </h1>
                <p className="text-blue-100 text-sm mt-1">
                  Gestion Professionnelle de la Scolarite - EFPSA
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge className="bg-white/20 text-white border-white/30 hover:bg-white/30 text-sm px-4 py-1.5">
                <Calendar className="h-4 w-4 mr-2" />
                EXERCICE OUVERT : 2025/2026
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Info utilisateur connecte */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm font-medium text-blue-800 text-center">
          EXERCICE OUVERT : 2025/2026 --- UTILISATEUR CONNECTE :{" "}
          {user ? `${user.prenom} ${user.nom}` : "Non connecte"}
        </p>
      </div>

      {/* Cartes statistiques */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statsCards.map((card) => (
          <Card key={card.title} className="border shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                {card.title}
              </CardTitle>
              <div className={`h-9 w-9 rounded-lg ${card.bgColor} flex items-center justify-center`}>
                <card.icon className={`h-5 w-5 ${card.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">
                {isLoading ? (
                  <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
                ) : (
                  card.value
                )}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Annee academique 2025/2026
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Section informations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Paiements recents */}
        <Card className="border shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Paiements recents</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center h-32">
                <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
              </div>
            ) : stats?.paiementsRecents?.length > 0 ? (
              <div className="space-y-2 max-h-[250px] overflow-y-auto">
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                {stats.paiementsRecents.map((p: any) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between py-2 px-3 rounded-md bg-gray-50 text-sm"
                  >
                    <div>
                      <span className="font-medium">
                        {p.inscription?.etudiant?.nom || ""}{" "}
                        {p.inscription?.etudiant?.prenom || ""}
                      </span>
                      <span className="text-gray-500 ml-2 text-xs">
                        {p.inscription?.etudiant?.matricule || ""}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-gray-500">
                        {p.typePaiement?.libelle || ""}
                      </span>
                      <span className="font-semibold text-green-700">
                        {formatMontant(p.montant || 0)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-center h-32 text-gray-400 text-sm">
                Aucun paiement recent
              </div>
            )}
          </CardContent>
        </Card>

        {/* Alertes - etudiants insolvables */}
        <Card className="border shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-500" />
              Alertes - Insolvables
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center h-32">
                <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
              </div>
            ) : stats?.alertes?.length > 0 ? (
              <div className="space-y-2 max-h-[250px] overflow-y-auto">
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                {stats.alertes.map((a: any, idx: number) => (
                  <div
                    key={a.inscriptionId || idx}
                    className="flex items-center justify-between py-2 px-3 rounded-md bg-red-50 text-sm"
                  >
                    <div>
                      <span className="font-medium">
                        {a.etudiant?.nom || ""} {a.etudiant?.prenom || ""}
                      </span>
                      <span className="text-gray-500 ml-2 text-xs">
                        {a.etudiant?.matricule || ""}
                      </span>
                    </div>
                    <span className="font-semibold text-red-600">
                      Reste: {formatMontant(a.resteAPayer || 0)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-center h-32 text-gray-400 text-sm">
                Aucune alerte
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
