"use client";

import React, { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, Save, Building2 } from "lucide-react";

interface Etablissement {
  id: number;
  code: string;
  nom: string;
  adresse?: string;
  bp?: string;
  ville?: string;
  telephone1?: string;
  telephone2?: string;
  fax?: string;
  email?: string;
  logoUrl?: string;
}

type EtablissementForm = Omit<Etablissement, "id">;

export default function EtablissementPage() {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const { data: etablissements = [], isLoading } = useQuery<Etablissement[]>({
    queryKey: ["etablissements"],
    queryFn: () => api.get("/etablissements").then((r) => r.data),
  });

  const etab = etablissements[0];

  const { register, handleSubmit, reset } = useForm<EtablissementForm>();

  React.useEffect(() => {
    if (etab) {
      reset({
        code: etab.code,
        nom: etab.nom,
        adresse: etab.adresse || "",
        bp: etab.bp || "",
        ville: etab.ville || "",
        telephone1: etab.telephone1 || "",
        telephone2: etab.telephone2 || "",
        fax: etab.fax || "",
        email: etab.email || "",
      });
    }
  }, [etab, reset]);

  const updateMutation = useMutation({
    mutationFn: (data: EtablissementForm) =>
      etab
        ? api.put(`/etablissements/${etab.id}`, data)
        : api.post("/etablissements", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["etablissements"] });
      toast.success("Etablissement mis a jour");
    },
    onError: () => toast.error("Erreur lors de la mise a jour"),
  });

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !etab) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Le fichier ne doit pas depasser 5 Mo");
      return;
    }

    const formData = new FormData();
    formData.append("logo", file);

    setUploading(true);
    try {
      await api.post(`/etablissements/${etab.id}/logo`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      queryClient.invalidateQueries({ queryKey: ["etablissements"] });
      toast.success("Logo mis a jour avec succes");
    } catch {
      toast.error("Erreur lors du chargement du logo");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Building2 className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold">Parametres de l&apos;etablissement</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Logo */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Logo de l&apos;etablissement</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4">
            <div className="w-40 h-40 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center overflow-hidden bg-gray-50">
              {etab?.logoUrl ? (
                <img
                  src={`http://localhost:3000${etab.logoUrl}`}
                  alt="Logo"
                  className="max-w-full max-h-full object-contain"
                />
              ) : (
                <div className="text-center text-gray-400">
                  <Upload className="h-8 w-8 mx-auto mb-2" />
                  <span className="text-sm">Aucun logo</span>
                </div>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleLogoUpload}
              className="hidden"
            />
            <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading || !etab}
            >
              <Upload className="h-4 w-4 mr-2" />
              {uploading ? "Chargement..." : "Charger un logo"}
            </Button>
            <p className="text-xs text-gray-500 text-center">
              Formats acceptes : JPG, PNG, GIF, SVG. Max 5 Mo.
            </p>
          </CardContent>
        </Card>

        {/* Infos */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Informations generales</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleSubmit((data) => updateMutation.mutate(data))}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Code</Label>
                  <Input {...register("code")} placeholder="Code etablissement" />
                </div>
                <div>
                  <Label>Nom</Label>
                  <Input {...register("nom")} placeholder="Nom de l'etablissement" />
                </div>
                <div className="md:col-span-2">
                  <Label>Adresse</Label>
                  <Input {...register("adresse")} placeholder="Adresse" />
                </div>
                <div>
                  <Label>Boite postale</Label>
                  <Input {...register("bp")} placeholder="BP" />
                </div>
                <div>
                  <Label>Ville</Label>
                  <Input {...register("ville")} placeholder="Ville" />
                </div>
                <div>
                  <Label>Telephone 1</Label>
                  <Input {...register("telephone1")} placeholder="Telephone 1" />
                </div>
                <div>
                  <Label>Telephone 2</Label>
                  <Input {...register("telephone2")} placeholder="Telephone 2" />
                </div>
                <div>
                  <Label>Fax</Label>
                  <Input {...register("fax")} placeholder="Fax" />
                </div>
                <div>
                  <Label>Email</Label>
                  <Input {...register("email")} type="email" placeholder="Email" />
                </div>
              </div>
              <div className="flex justify-end">
                <Button type="submit" disabled={updateMutation.isPending}>
                  <Save className="h-4 w-4 mr-2" />
                  {updateMutation.isPending ? "Enregistrement..." : "Enregistrer"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
