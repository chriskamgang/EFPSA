"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import {
  Heart,
  Stethoscope,
  Microscope,
  Baby,
  Eye,
  Pill,
  Syringe,
  Activity,
  Clock,
  GraduationCap,
  ArrowRight,
} from "lucide-react";
import HeroBanner from "@/components/HeroBanner";

const categories = [
  "Toutes",
  "Soins",
  "Laboratoire",
  "Specialites",
  "Paramedical",
];

const formations = [
  {
    id: 1,
    nom: "Infirmier Diplome d'Etat (IDE)",
    categorie: "Soins",
    description:
      "Formation complete aux soins infirmiers, urgences, pharmacologie et accompagnement des patients",
    duree: "3 ans",
    niveau: "Diplome d'Etat",
    icon: "Stethoscope",
  },
  {
    id: 2,
    nom: "Aide-Soignant",
    categorie: "Soins",
    description:
      "Accompagnement des patients dans les gestes de la vie quotidienne et assistance aux soins",
    duree: "1 an",
    niveau: "Certificat",
    icon: "Heart",
  },
  {
    id: 3,
    nom: "Technicien de Laboratoire Medical",
    categorie: "Laboratoire",
    description:
      "Analyses biologiques, hematologie, biochimie et microbiologie medicale",
    duree: "3 ans",
    niveau: "Diplome d'Etat",
    icon: "Microscope",
  },
  {
    id: 4,
    nom: "Sage-Femme / Maieuticien",
    categorie: "Specialites",
    description:
      "Suivi de la grossesse, accouchement, soins du nouveau-ne et gynecologie",
    duree: "3 ans",
    niveau: "Diplome d'Etat",
    icon: "Baby",
  },
  {
    id: 5,
    nom: "Technicien en Ophtalmologie",
    categorie: "Specialites",
    description:
      "Examens de la vision, adaptation de lentilles et assistance en chirurgie ophtalmique",
    duree: "2 ans",
    niveau: "Diplome",
    icon: "Eye",
  },
  {
    id: 6,
    nom: "Preparateur en Pharmacie",
    categorie: "Paramedical",
    description:
      "Preparation et delivrance des medicaments, conseil pharmaceutique et gestion des stocks",
    duree: "2 ans",
    niveau: "Diplome",
    icon: "Pill",
  },
  {
    id: 7,
    nom: "Technicien en Anesthesie-Reanimation",
    categorie: "Specialites",
    description:
      "Assistance a l'anesthesie, surveillance post-operatoire et reanimation",
    duree: "3 ans",
    niveau: "Diplome d'Etat",
    icon: "Syringe",
  },
  {
    id: 8,
    nom: "Kinesitherapeute",
    categorie: "Paramedical",
    description:
      "Reeducation fonctionnelle, physiotherapie et rehabilitation des patients",
    duree: "3 ans",
    niveau: "Diplome d'Etat",
    icon: "Activity",
  },
];

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Stethoscope,
  Heart,
  Microscope,
  Baby,
  Eye,
  Pill,
  Syringe,
  Activity,
};

const categoryColors: Record<
  string,
  { gradient: string; band: string }
> = {
  Soins: {
    gradient: "from-rose-500 to-red-600",
    band: "from-rose-500 to-red-600",
  },
  Laboratoire: {
    gradient: "from-blue-500 to-indigo-600",
    band: "from-blue-500 to-indigo-600",
  },
  Specialites: {
    gradient: "from-violet-500 to-purple-600",
    band: "from-violet-500 to-purple-600",
  },
  Paramedical: {
    gradient: "from-emerald-500 to-teal-600",
    band: "from-emerald-500 to-teal-600",
  },
};

export default function FormationsPage() {
  const [activeCategory, setActiveCategory] = useState("Toutes");

  const filtered =
    activeCategory === "Toutes"
      ? formations
      : formations.filter((f) => f.categorie === activeCategory);

  return (
    <>
      <HeroBanner
        title="Nos Formations"
        subtitle="Des programmes adaptes au secteur de la sante"
      />

      {/* ========== FILTER SECTION ========== */}
      <section className="py-10 bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap justify-center gap-3">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-7 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 cursor-pointer ${
                  activeCategory === cat
                    ? "bg-gradient-to-r from-[var(--color-secondary)] to-[var(--color-secondary-light)] text-white shadow-lg glow-secondary scale-105"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-900"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ========== FORMATIONS GRID ========== */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-7"
          >
            <AnimatePresence mode="popLayout">
              {filtered.map((formation) => {
                const Icon = iconMap[formation.icon];
                const colors =
                  categoryColors[formation.categorie] || categoryColors.Soins;
                return (
                  <motion.div
                    key={formation.id}
                    layout
                    initial={{ opacity: 0, scale: 0.85, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.85, y: -20 }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                    className="group rounded-3xl overflow-hidden bg-white shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-3"
                  >
                    {/* Gradient top band */}
                    <div
                      className={`h-1.5 bg-gradient-to-r ${colors.band}`}
                    />

                    <div className="p-7">
                      {/* Icon container */}
                      <div
                        className={`h-16 w-16 rounded-2xl bg-gradient-to-br ${colors.gradient} flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform duration-500`}
                      >
                        {Icon && (
                          <Icon className="w-8 h-8 text-white" />
                        )}
                      </div>

                      {/* Title */}
                      <h3 className="text-xl font-bold text-gray-900 mb-3 leading-tight">
                        {formation.nom}
                      </h3>

                      {/* Description */}
                      <p className="text-gray-600 text-sm leading-relaxed mb-6">
                        {formation.description}
                      </p>

                      {/* Badges */}
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="inline-flex items-center gap-1.5 bg-gray-50 text-gray-700 text-xs font-medium px-3.5 py-2 rounded-lg border border-gray-100">
                          <Clock className="w-3.5 h-3.5 text-gray-400" />
                          {formation.duree}
                        </span>
                        <span className="inline-flex items-center gap-1.5 bg-gray-50 text-gray-700 text-xs font-medium px-3.5 py-2 rounded-lg border border-gray-100">
                          <GraduationCap className="w-3.5 h-3.5 text-gray-400" />
                          {formation.niveau}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* ========== CTA ========== */}
      <section className="py-16 bg-gradient-to-r from-[var(--color-primary)] via-[var(--color-primary-medium)] to-[var(--color-primary-light)] relative overflow-hidden">
        {/* Glass overlay */}
        <div className="absolute inset-0 bg-white/5 backdrop-blur-[1px]" />
        {/* Decorative elements */}
        <div className="absolute top-0 left-1/4 w-64 h-64 bg-[var(--color-secondary)]/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-48 h-48 bg-[var(--color-accent)]/10 rounded-full blur-3xl" />

        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            <h3 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Vous souhaitez en savoir plus ?
            </h3>
            <p className="text-gray-300 text-lg mb-8 max-w-2xl mx-auto">
              Contactez-nous pour obtenir des informations detaillees sur nos
              programmes et les modalites d&apos;inscription.
            </p>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-[var(--color-secondary)] to-[var(--color-secondary-light)] text-white font-semibold px-10 py-4 rounded-full hover:scale-105 transition-all duration-300 shadow-xl glow-secondary text-lg group"
            >
              Contactez-nous
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
            </Link>
          </motion.div>
        </div>
      </section>
    </>
  );
}
