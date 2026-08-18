"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  Users,
  Stethoscope,
  Award,
  TrendingUp,
  UserCheck,
  Briefcase,
  Heart,
  ChevronDown,
  Microscope,
  Quote,
  Calendar,
  ArrowRight,
} from "lucide-react";
import SectionTitle from "@/components/SectionTitle";
import AnimatedCounter from "@/components/AnimatedCounter";
import api from "@/lib/api";

const API_BASE = "http://localhost:3000";

/* ───────── Animation Variants ───────── */

const staggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: "easeOut" as const },
  },
};

const fadeUpFast = {
  hidden: { opacity: 0, y: 25 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" as const },
  },
};

/* ───────── Data ───────── */

const stats = [
  {
    icon: Users,
    end: 500,
    suffix: "+",
    label: "Etudiants",
    gradient: "from-secondary to-secondary-light",
  },
  {
    icon: Stethoscope,
    end: 8,
    suffix: "",
    label: "Formations Sanitaires",
    gradient: "from-accent to-accent-light",
  },
  {
    icon: Award,
    end: 20,
    suffix: "+",
    label: "Ans d'experience",
    gradient: "from-gold to-gold-dark",
  },
  {
    icon: TrendingUp,
    end: 95,
    suffix: "%",
    label: "Taux de reussite",
    gradient: "from-emerald-400 to-teal-500",
  },
];

const formations = [
  {
    icon: Stethoscope,
    title: "Infirmier Diplome d'Etat",
    description:
      "Formez-vous aux soins infirmiers et devenez un professionnel de sante qualifie",
    gradient: "from-red-500 to-rose-600",
  },
  {
    icon: Heart,
    title: "Aide-Soignant",
    description:
      "Accompagnez les patients au quotidien avec competence et bienveillance",
    gradient: "from-emerald-500 to-teal-600",
  },
  {
    icon: Microscope,
    title: "Technicien de Laboratoire",
    description:
      "Maitrisez les analyses medicales et les techniques de laboratoire",
    gradient: "from-blue-500 to-indigo-600",
  },
];

const reasons = [
  {
    icon: Heart,
    title: "Excellence en Sante",
    description:
      "Un enseignement de qualite avec des professionnels de sante experimentes",
    glow: "glow-accent",
  },
  {
    icon: UserCheck,
    title: "Stages Hospitaliers",
    description:
      "Des stages pratiques dans les meilleurs etablissements de sante",
    glow: "glow-secondary",
  },
  {
    icon: Briefcase,
    title: "Insertion Professionnelle",
    description:
      "95% de nos diplomes trouvent un emploi dans les 6 mois",
    glow: "glow-accent",
  },
  {
    icon: Award,
    title: "Diplomes Reconnus",
    description:
      "Des diplomes reconnus par le Ministere de la Sante Publique",
    glow: "glow-secondary",
  },
];

const testimonials = [
  {
    quote:
      "L'EFPSA m'a permis d'acquerir toutes les competences necessaires pour exercer en tant qu'infirmiere. Les stages hospitaliers sont une experience inestimable.",
    name: "Marie Nguemo",
    role: "Diplome Infirmier, Promotion 2024",
    gradient: "from-secondary to-secondary-light",
  },
  {
    quote:
      "Grace a la formation de Technicien de Laboratoire, j'ai pu integrer un laboratoire d'analyses medicales des la fin de mes etudes. Une formation d'excellence.",
    name: "Jean-Paul Kamga",
    role: "Technicien de Laboratoire, Promotion 2023",
    gradient: "from-accent to-accent-light",
  },
  {
    quote:
      "La qualite de l'encadrement et le soutien des enseignants m'ont aide a reussir mes examens avec brio. Je recommande vivement l'EFPSA.",
    name: "Aissatou Bella",
    role: "Aide-Soignante, Promotion 2024",
    gradient: "from-gold to-gold-dark",
  },
];

/* ───────── Mesh background circles ───────── */

const meshCircles = [
  {
    size: "w-[500px] h-[500px]",
    position: "top-[5%] left-[-5%]",
    color: "bg-secondary",
    opacity: "opacity-[0.12]",
    delay: 0,
    duration: 12,
  },
  {
    size: "w-[600px] h-[600px]",
    position: "top-[40%] right-[-10%]",
    color: "bg-accent",
    opacity: "opacity-[0.08]",
    delay: 2,
    duration: 14,
  },
  {
    size: "w-[400px] h-[400px]",
    position: "bottom-[5%] left-[20%]",
    color: "bg-secondary",
    opacity: "opacity-[0.10]",
    delay: 1,
    duration: 10,
  },
  {
    size: "w-[350px] h-[350px]",
    position: "top-[10%] right-[15%]",
    color: "bg-secondary-light",
    opacity: "opacity-[0.07]",
    delay: 3,
    duration: 16,
  },
  {
    size: "w-[300px] h-[300px]",
    position: "bottom-[20%] right-[30%]",
    color: "bg-accent",
    opacity: "opacity-[0.06]",
    delay: 1.5,
    duration: 11,
  },
];

const gradientColors = [
  "from-blue-500 to-indigo-600",
  "from-amber-500 to-orange-600",
  "from-green-500 to-teal-600",
];

function formatDateFR(dateStr: string): string {
  const months = [
    "Janvier", "Fevrier", "Mars", "Avril", "Mai", "Juin",
    "Juillet", "Aout", "Septembre", "Octobre", "Novembre", "Decembre",
  ];
  const d = new Date(dateStr);
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

/* ═══════════════════════════════════════════════ */
/*                  HOME PAGE                      */
/* ═══════════════════════════════════════════════ */

export default function Home() {
  const [recentArticles, setRecentArticles] = useState<Array<{
    id: number | string;
    titre: string;
    categorie: string;
    resume: string;
    date: string;
    imageUrl: string | null;
    color: string;
  }>>([]);

  useEffect(() => {
    // Fetch recent articles (limit to 3)
    api
      .get("/site-articles")
      .then((res) => {
        const data = res.data;
        if (Array.isArray(data) && data.length > 0) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const mapped = data.slice(0, 3).map((item: any, index: number) => ({
            id: (item.id as number) || index + 1,
            titre: (item.title || item.titre || "Sans titre") as string,
            categorie: (item.category || item.categorie || "Actualite") as string,
            resume: (item.summary || item.resume || item.excerpt || "") as string,
            date: (item.publishedAt || item.date || item.createdAt || new Date().toISOString()) as string,
            imageUrl: (item.imageUrl as string) || null,
            color: gradientColors[index % gradientColors.length],
          }));
          setRecentArticles(mapped);
        }
      })
      .catch(() => {
        // Silently ignore - section simply won't show
      });
  }, []);

  return (
    <>
      {/* ════════════════ HERO SECTION ════════════════ */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-primary via-primary-medium to-primary-light">
        {/* Animated mesh background */}
        {meshCircles.map((circle, i) => (
          <motion.div
            key={i}
            className={`absolute ${circle.size} ${circle.position} ${circle.color} ${circle.opacity} rounded-full blur-3xl`}
            animate={{
              y: [0, -40, 20, -20, 0],
              x: [0, 20, -15, 25, 0],
              scale: [1, 1.1, 0.95, 1.05, 1],
            }}
            transition={{
              duration: circle.duration,
              repeat: Infinity,
              delay: circle.delay,
              ease: "easeInOut",
            }}
          />
        ))}

        {/* Dot grid pattern overlay */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(255,255,255,0.8) 1px, transparent 1px)",
            backgroundSize: "30px 30px",
          }}
        />

        {/* Content */}
        <motion.div
          className="relative z-10 text-center px-4 max-w-5xl mx-auto"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          {/* Glass badge */}
          <motion.div variants={fadeUp}>
            <span className="glass inline-flex items-center gap-2 text-sm font-medium text-white/90 px-6 py-2.5 rounded-full mb-8">
              <span className="text-lg">🏥</span> Ecole de Formations des
              Professionnels Sanitaires
            </span>
          </motion.div>

          {/* Main title */}
          <motion.h1
            variants={fadeUp}
            className="text-5xl sm:text-6xl md:text-8xl font-bold text-white leading-[1.1] tracking-tight"
          >
            Formez-vous aux
            <br />
            <span className="text-gradient">Metiers de la Sante</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            variants={fadeUp}
            className="mt-6 text-lg md:text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed"
          >
            Un etablissement de l&apos;IUEs/INSAM — Excellence, Innovation,
            Professionnalisme
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            variants={fadeUp}
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link
              href="/formations"
              className="inline-flex items-center justify-center bg-gradient-to-r from-secondary to-secondary-dark text-white font-semibold px-8 py-4 rounded-full hover:scale-105 hover:glow-secondary transition-all duration-300 shadow-lg shadow-secondary/20"
            >
              Decouvrir nos formations
            </Link>
            <Link
              href="/contact"
              className="glass inline-flex items-center justify-center text-white font-semibold px-8 py-4 rounded-full border border-white/20 hover:border-secondary/50 transition-all duration-300"
            >
              Nous contacter
            </Link>
          </motion.div>

          {/* Mini stats */}
          <motion.p
            variants={fadeUp}
            className="mt-8 text-sm text-gray-500 tracking-wide"
          >
            500+ Etudiants &bull; 8 Formations &bull; 95% Reussite
          </motion.p>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10"
          animate={{ y: [0, 12, 0] }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <ChevronDown className="w-8 h-8 text-white/40" />
        </motion.div>
      </section>

      {/* ════════════════ STATS SECTION ════════════════ */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTitle
            title="L'EFPSA en Chiffres"
            subtitle="Notre impact en quelques chiffres"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mt-14">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.6, delay: i * 0.12 }}
                className="group relative bg-white rounded-2xl p-8 shadow-xl border border-gray-100 hover:-translate-y-2 hover:shadow-2xl transition-all duration-500 cursor-default overflow-hidden"
              >
                {/* Left colored bar */}
                <div
                  className={`absolute left-0 top-0 h-full w-1 rounded-full bg-gradient-to-b ${stat.gradient}`}
                />

                {/* Icon */}
                <div
                  className={`h-14 w-14 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center mb-5 shadow-lg`}
                >
                  <stat.icon className="w-7 h-7 text-white" />
                </div>

                {/* Counter */}
                <AnimatedCounter end={stat.end} suffix={stat.suffix} />

                {/* Label */}
                <p className="mt-2 text-gray-500 font-medium text-sm">
                  {stat.label}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════ FORMATIONS SECTION ════════════════ */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTitle
            title="Nos Formations"
            subtitle="Des programmes adaptes au secteur de la sante"
          />

          <motion.div
            className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-14"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
          >
            {formations.map((formation) => (
              <motion.div
                key={formation.title}
                variants={fadeUp}
                className="group rounded-3xl overflow-hidden cursor-pointer hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 bg-white"
              >
                {/* Gradient top */}
                <div
                  className={`h-48 bg-gradient-to-br ${formation.gradient} flex items-center justify-center relative overflow-hidden`}
                >
                  {/* Subtle pattern inside gradient */}
                  <div
                    className="absolute inset-0 opacity-10"
                    style={{
                      backgroundImage:
                        "radial-gradient(circle, rgba(255,255,255,0.5) 1px, transparent 1px)",
                      backgroundSize: "20px 20px",
                    }}
                  />
                  <formation.icon className="relative z-10 h-20 w-20 text-white group-hover:scale-110 transition-transform duration-500" />
                </div>

                {/* Content */}
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-3">
                    {formation.title}
                  </h3>
                  <p className="text-gray-600 mb-5 leading-relaxed">
                    {formation.description}
                  </p>
                  <Link
                    href="/formations"
                    className="inline-flex items-center text-secondary font-semibold group/link"
                  >
                    <span className="group-hover/link:mr-2 transition-all duration-300">
                      En savoir plus
                    </span>
                    <span className="group-hover/link:translate-x-1 transition-transform duration-300">
                      &rarr;
                    </span>
                  </Link>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ════════════════ WHY CHOOSE US ════════════════ */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTitle
            title="Pourquoi l'EFPSA ?"
            subtitle="Ce qui fait notre difference"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-14">
            {reasons.map((reason, i) => (
              <motion.div
                key={reason.title}
                initial={{ opacity: 0, x: i % 2 === 0 ? -50 : 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.6, delay: i * 0.12 }}
                className="group rounded-2xl p-8 bg-gradient-to-br from-gray-50 to-white border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-500"
              >
                {/* Icon circle */}
                <div
                  className={`h-16 w-16 rounded-2xl bg-gradient-to-br from-secondary to-secondary-light flex items-center justify-center shadow-lg group-hover:${reason.glow} transition-all duration-500`}
                >
                  <reason.icon className="w-8 h-8 text-white" />
                </div>

                <h3 className="text-xl font-bold text-gray-900 mt-5">
                  {reason.title}
                </h3>
                <p className="text-gray-600 mt-2 leading-relaxed">
                  {reason.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════ RECENT ARTICLES ════════════════ */}
      {recentArticles.length > 0 && (
        <section className="py-24 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionTitle
              title="Actualites Recentes"
              subtitle="Les dernieres nouvelles de l'EFPSA"
            />

            <motion.div
              className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-14"
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-50px" }}
            >
              {recentArticles.map((article, index) => (
                <motion.article
                  key={article.id}
                  variants={fadeUpFast}
                  className="group rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 bg-white"
                >
                  {/* Image or gradient */}
                  <div
                    className={`relative h-48 ${!article.imageUrl ? `bg-gradient-to-br ${article.color}` : ""} overflow-hidden`}
                  >
                    {article.imageUrl ? (
                      <img
                        src={`${API_BASE}/${article.imageUrl}`}
                        alt={article.titre}
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    ) : (
                      <div
                        className="absolute inset-0 opacity-10"
                        style={{
                          backgroundImage:
                            "radial-gradient(circle at 2px 2px, white 1px, transparent 1px)",
                          backgroundSize: "24px 24px",
                        }}
                      />
                    )}
                    <span className="absolute top-4 left-4 glass text-white text-xs font-semibold px-3 py-1 rounded-full backdrop-blur-md">
                      {article.categorie}
                    </span>
                  </div>

                  <div className="p-6">
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <Calendar className="h-4 w-4 text-[#00b4d8]" />
                      <span>{formatDateFR(article.date as string)}</span>
                    </div>
                    <h3 className="text-lg font-bold mt-2 line-clamp-2 group-hover:text-[#00b4d8] transition-colors duration-300">
                      {article.titre}
                    </h3>
                    <p className="text-gray-600 text-sm mt-2 line-clamp-2">
                      {article.resume}
                    </p>
                    <Link
                      href="/actualites"
                      className="flex items-center gap-1 text-[#00b4d8] font-semibold mt-4 group/link"
                    >
                      Lire la suite
                      <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/link:translate-x-1" />
                    </Link>
                  </div>
                </motion.article>
              ))}
            </motion.div>

            <div className="text-center mt-10">
              <Link
                href="/actualites"
                className="inline-flex items-center justify-center bg-gradient-to-r from-[#00b4d8] to-[#0096b7] text-white font-semibold px-8 py-3 rounded-full hover:scale-105 transition-all duration-300 shadow-lg"
              >
                Voir toutes les actualites
                <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ════════════════ TESTIMONIALS ════════════════ */}
      <section className="py-24 bg-primary relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute top-0 left-0 w-96 h-96 bg-secondary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-accent/5 rounded-full blur-3xl" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTitle
            title="Temoignages"
            subtitle="Ce que disent nos etudiants"
            light={true}
          />

          <motion.div
            className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-14"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
          >
            {testimonials.map((t) => (
              <motion.div
                key={t.name}
                variants={fadeUpFast}
                className="glass rounded-2xl p-8 flex flex-col justify-between"
              >
                {/* Quote mark */}
                <div>
                  <Quote className="w-10 h-10 text-secondary/30 mb-4" />
                  <p className="text-white/90 italic leading-relaxed">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>

                {/* Author */}
                <div className="flex items-center gap-4 mt-8">
                  <div
                    className={`h-12 w-12 rounded-full bg-gradient-to-br ${t.gradient} flex items-center justify-center text-white font-bold text-lg`}
                  >
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-white font-bold">{t.name}</p>
                    <p className="text-secondary text-sm">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ════════════════ CTA SECTION ════════════════ */}
      <section className="relative py-20 overflow-hidden bg-gradient-to-r from-secondary via-secondary-dark to-primary">
        {/* Pattern overlay */}
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(255,255,255,0.8) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-5 leading-tight">
              Pret a construire votre avenir
              <br />
              dans la sante ?
            </h2>
            <p className="text-lg text-white/80 mb-10 max-w-2xl mx-auto leading-relaxed">
              Rejoignez l&apos;EFPSA et faites partie de la prochaine generation
              de professionnels sanitaires
            </p>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center bg-white text-primary font-bold px-10 py-4 rounded-full hover:scale-105 hover:shadow-2xl transition-all duration-300 shadow-lg"
            >
              Contactez-nous
            </Link>
          </motion.div>
        </div>
      </section>
    </>
  );
}
