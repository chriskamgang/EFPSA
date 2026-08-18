"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Target,
  Eye,
  Star,
  Lightbulb,
  Shield,
  Heart,
  Quote,
  Loader2,
} from "lucide-react";
import HeroBanner from "@/components/HeroBanner";
import SectionTitle from "@/components/SectionTitle";
import api from "@/lib/api";

const API_BASE = "http://localhost:3000";

const milestones = [
  {
    year: "2004",
    title: "Fondation de l'EFPSA a Douala",
    description:
      "Creation de l'Ecole de Formation des Professionnels de la Sante, avec pour ambition de former l'elite sanitaire du Cameroun.",
  },
  {
    year: "2010",
    title: "Accreditation par le Ministere de la Sante Publique",
    description:
      "Reconnaissance officielle qui consacre la qualite de nos enseignements et de nos infrastructures pedagogiques.",
  },
  {
    year: "2016",
    title: "Ouverture des specialites en laboratoire et sage-femme",
    description:
      "Diversification de notre offre de formation pour repondre aux besoins croissants du secteur de la sante.",
  },
  {
    year: "2024",
    title: "Plus de 500 diplomes et 8 formations sanitaires",
    description:
      "Un cap symbolique franchi, temoignant de notre engagement durable pour la sante publique en Afrique Centrale.",
  },
];

const fallbackTeamMembers = [
  {
    name: "Dr. [Nom du Directeur]",
    title: "Directeur General",
    bio: "Fort de plus de 20 ans d'experience dans l'enseignement superieur, il dirige l'institution avec passion et vision.",
    gradient: "from-[var(--color-secondary)] to-[var(--color-primary)]",
    photoUrl: null as string | null,
  },
  {
    name: "[Nom du Directeur Academique]",
    title: "Directeur Academique",
    bio: "Responsable de la qualite academique et de l'innovation pedagogique au sein de l'etablissement.",
    gradient: "from-[var(--color-accent)] to-[var(--color-secondary)]",
    photoUrl: null as string | null,
  },
  {
    name: "[Nom du Secretaire General]",
    title: "Secretaire General",
    bio: "Garant de la bonne gestion administrative et du suivi des affaires generales de l'institution.",
    gradient: "from-[var(--color-primary)] to-[var(--color-primary-light)]",
    photoUrl: null as string | null,
  },
];

const values = [
  {
    icon: Star,
    title: "Excellence",
    description: "Nous visons l'excellence dans la formation sanitaire",
  },
  {
    icon: Lightbulb,
    title: "Innovation",
    description:
      "Methodes pedagogiques modernes et equipements de pointe",
  },
  {
    icon: Shield,
    title: "Integrite",
    description:
      "Ethique et deontologie au coeur de notre enseignement",
  },
  {
    icon: Heart,
    title: "Humanisme",
    description: "Le patient au centre de notre philosophie de soin",
  },
];

const gradientOptions = [
  "from-[var(--color-secondary)] to-[var(--color-primary)]",
  "from-[var(--color-accent)] to-[var(--color-secondary)]",
  "from-[var(--color-primary)] to-[var(--color-primary-light)]",
];

const staggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" as const },
  },
};

export default function AProposPage() {
  const [teamMembers, setTeamMembers] = useState(fallbackTeamMembers);
  const [missionText, setMissionText] = useState(
    "Former des professionnels sanitaires competents, devoues et capables de repondre aux besoins de sante des populations."
  );
  const [visionText, setVisionText] = useState(
    "Devenir l'ecole de reference en Afrique Centrale pour la formation des professionnels de sante."
  );
  const [loadingTeam, setLoadingTeam] = useState(true);

  useEffect(() => {
    // Fetch team members
    api
      .get("/site-team")
      .then((res) => {
        const data = res.data;
        if (Array.isArray(data) && data.length > 0) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const mapped = data.map((item: any, index: number) => ({
            name: (item.name || item.nom || "Membre") as string,
            title: (item.title || item.role || item.poste || "") as string,
            bio: (item.bio || item.description || "") as string,
            gradient: gradientOptions[index % gradientOptions.length],
            photoUrl: (item.photoUrl as string) || null,
          }));
          setTeamMembers(mapped);
        }
      })
      .catch(() => {
        // Silently fallback
      })
      .finally(() => {
        setLoadingTeam(false);
      });

    // Fetch page content for mission/vision
    api
      .get("/site-content/page/a-propos")
      .then((res) => {
        const data = res.data;
        if (data) {
          if (data.mission) setMissionText(data.mission);
          if (data.vision) setVisionText(data.vision);
        }
      })
      .catch(() => {
        // Silently fallback
      });
  }, []);

  return (
    <>
      <HeroBanner
        title="A Propos"
        subtitle="Decouvrez notre histoire et notre engagement pour la sante"
      />

      {/* ========== NOTRE HISTOIRE ========== */}
      <section className="py-24 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTitle title="Notre Histoire" />

          <div className="relative mt-16">
            {/* Vertical gradient line */}
            <div className="absolute left-4 md:left-1/2 md:-translate-x-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-[var(--color-secondary)] to-[var(--color-accent)]" />

            <div className="space-y-16">
              {milestones.map((milestone, i) => {
                const isLeft = i % 2 === 0;
                return (
                  <motion.div
                    key={milestone.year}
                    initial={{ opacity: 0, x: isLeft ? -60 : 60 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: "-80px" }}
                    transition={{ duration: 0.7, delay: i * 0.1, ease: "easeOut" }}
                    className="relative grid md:grid-cols-2 gap-8 items-center"
                  >
                    {/* Circle dot on the line */}
                    <div className="absolute left-4 md:left-1/2 -translate-x-1/2 h-4 w-4 rounded-full bg-[var(--color-secondary)] glow-secondary z-10 ring-4 ring-white" />

                    {/* Mobile layout: always right of line */}
                    <div className="md:hidden pl-12">
                      <span className="inline-block bg-gradient-to-r from-[var(--color-secondary)] to-[var(--color-accent)] text-white text-sm font-bold px-4 py-1.5 rounded-full mb-3">
                        {milestone.year}
                      </span>
                      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-2">
                          {milestone.title}
                        </h3>
                        <p className="text-gray-600 text-sm leading-relaxed">
                          {milestone.description}
                        </p>
                      </div>
                    </div>

                    {/* Desktop layout: alternating */}
                    {isLeft ? (
                      <>
                        <div className="hidden md:block md:text-right md:pr-14">
                          <span className="inline-block bg-gradient-to-r from-[var(--color-secondary)] to-[var(--color-accent)] text-white text-sm font-bold px-5 py-2 rounded-full mb-4">
                            {milestone.year}
                          </span>
                          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 hover:shadow-2xl transition-shadow duration-500">
                            <h3 className="text-xl font-bold text-gray-900 mb-3">
                              {milestone.title}
                            </h3>
                            <p className="text-gray-600 leading-relaxed">
                              {milestone.description}
                            </p>
                          </div>
                        </div>
                        <div className="hidden md:block" />
                      </>
                    ) : (
                      <>
                        <div className="hidden md:block" />
                        <div className="hidden md:block md:pl-14">
                          <span className="inline-block bg-gradient-to-r from-[var(--color-secondary)] to-[var(--color-accent)] text-white text-sm font-bold px-5 py-2 rounded-full mb-4">
                            {milestone.year}
                          </span>
                          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 hover:shadow-2xl transition-shadow duration-500">
                            <h3 className="text-xl font-bold text-gray-900 mb-3">
                              {milestone.title}
                            </h3>
                            <p className="text-gray-600 leading-relaxed">
                              {milestone.description}
                            </p>
                          </div>
                        </div>
                      </>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ========== MISSION & VISION ========== */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Mission */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="relative bg-white rounded-2xl shadow-xl p-8 overflow-hidden group hover:shadow-2xl transition-shadow duration-500"
            >
              {/* Gradient top border */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[var(--color-secondary)] to-[var(--color-accent)]" />
              <div className="flex items-center gap-4 mb-6">
                <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-[var(--color-secondary)] to-[var(--color-accent)] flex items-center justify-center shadow-lg">
                  <Target className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900">
                  Notre Mission
                </h3>
              </div>
              <p className="text-gray-600 text-lg leading-relaxed">
                {missionText}
              </p>
            </motion.div>

            {/* Vision */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="relative bg-white rounded-2xl shadow-xl p-8 overflow-hidden group hover:shadow-2xl transition-shadow duration-500"
            >
              {/* Gradient top border */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[var(--color-secondary)] to-[var(--color-accent)]" />
              <div className="flex items-center gap-4 mb-6">
                <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-[var(--color-secondary)] to-[var(--color-accent)] flex items-center justify-center shadow-lg">
                  <Eye className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900">
                  Notre Vision
                </h3>
              </div>
              <p className="text-gray-600 text-lg leading-relaxed">
                {visionText}
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ========== MOT DU DIRECTEUR ========== */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            {/* Photo placeholder */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="relative h-96 rounded-3xl bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary-light)] overflow-hidden shadow-2xl"
            >
              {/* Subtle overlay pattern */}
              <div
                className="absolute inset-0 opacity-10"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 2px 2px, white 1px, transparent 1px)",
                  backgroundSize: "30px 30px",
                }}
              />
              {/* Decorative floating elements */}
              <div className="absolute top-8 right-8 h-20 w-20 rounded-full bg-[var(--color-secondary)]/20 animate-float" />
              <div className="absolute bottom-12 left-8 h-14 w-14 rounded-full bg-[var(--color-accent)]/20 animate-float" style={{ animationDelay: "1s" }} />
              <div className="flex items-center justify-center h-full relative z-10">
                <span className="text-white/40 text-lg font-medium">
                  Photo du Directeur
                </span>
              </div>
            </motion.div>

            {/* Quote */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
              className="relative"
            >
              {/* Large decorative quote mark */}
              <Quote className="w-20 h-20 text-[var(--color-secondary)]/20 mb-4" />
              <blockquote className="text-xl leading-relaxed italic text-gray-700 -mt-4">
                Notre engagement est de former des professionnels de sante
                d&apos;excellence, capables de transformer le systeme sanitaire
                de notre pays. Chaque etudiant qui franchit nos portes porte en
                lui le potentiel de sauver des vies et d&apos;ameliorer la sante
                de communautes entieres.
              </blockquote>
              <div className="mt-8">
                <div className="h-1 w-16 bg-gradient-to-r from-[var(--color-secondary)] to-[var(--color-accent)] rounded-full mb-4" />
                <p className="font-bold text-gray-900 text-xl">
                  Dr. [Nom du Directeur]
                </p>
                <p className="text-[var(--color-accent)] font-semibold mt-1">
                  Directeur General, EFPSA
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ========== NOTRE EQUIPE ========== */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTitle
            title="Notre Equipe"
            subtitle="Des professionnels devoues"
          />

          {loadingTeam ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="h-10 w-10 text-[#00b4d8] animate-spin" />
            </div>
          ) : (
            <motion.div
              className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-14"
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-50px" }}
            >
              {teamMembers.map((member) => (
                <motion.div
                  key={member.name}
                  variants={fadeUp}
                  className="group rounded-3xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 bg-white"
                >
                  {/* Photo area */}
                  <div
                    className={`h-56 ${!member.photoUrl ? `bg-gradient-to-br ${member.gradient}` : ""} relative overflow-hidden`}
                  >
                    {member.photoUrl ? (
                      <img
                        src={`${API_BASE}/${member.photoUrl}`}
                        alt={member.name}
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    ) : (
                      <>
                        <div
                          className="absolute inset-0 opacity-10"
                          style={{
                            backgroundImage:
                              "radial-gradient(circle at 2px 2px, white 1px, transparent 1px)",
                            backgroundSize: "24px 24px",
                          }}
                        />
                        <div className="flex items-center justify-center h-full relative z-10">
                          <span className="text-white/40 text-sm font-medium">
                            Photo
                          </span>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Info area */}
                  <div className="p-6">
                    <h3 className="font-bold text-lg text-gray-900">
                      {member.name}
                    </h3>
                    <p className="text-[var(--color-secondary)] text-sm font-semibold mt-1">
                      {member.title}
                    </p>
                    <p className="text-gray-500 text-sm mt-2 leading-relaxed">
                      {member.bio}
                    </p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </section>

      {/* ========== NOS VALEURS ========== */}
      <section className="py-24 bg-[var(--color-primary)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTitle title="Nos Valeurs" light />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mt-14">
            {values.map((value, i) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, scale: 0.7 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{
                  duration: 0.5,
                  delay: i * 0.12,
                  ease: "easeOut",
                }}
                className="glass rounded-2xl p-8 text-center group hover:scale-105 transition-transform duration-300"
              >
                <div className="h-16 w-16 rounded-full bg-[var(--color-secondary)]/20 flex items-center justify-center mx-auto mb-5 group-hover:bg-[var(--color-secondary)]/30 transition-colors duration-300">
                  <value.icon className="w-8 h-8 text-[var(--color-secondary)]" />
                </div>
                <h3 className="text-xl font-bold text-white mb-3">
                  {value.title}
                </h3>
                <p className="text-gray-300 text-sm leading-relaxed">
                  {value.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
