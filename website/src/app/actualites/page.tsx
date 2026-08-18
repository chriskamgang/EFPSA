"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Calendar, ArrowRight, Send, Loader2 } from "lucide-react";
import HeroBanner from "@/components/HeroBanner";
import SectionTitle from "@/components/SectionTitle";
import api from "@/lib/api";

const API_BASE = "http://localhost:3000";

const fallbackArticles = [
  {
    id: 1,
    titre: "Rentree academique 2025/2026",
    categorie: "Annonce",
    resume:
      "L'EFPSA a le plaisir d'annoncer la rentree academique pour l'annee 2025/2026. Les inscriptions sont desormais ouvertes pour toutes les filieres de sante.",
    date: "2025-09-01",
    imageUrl: null as string | null,
    color: "from-blue-500 to-indigo-600",
  },
  {
    id: 2,
    titre: "Ceremonie de remise des diplomes",
    categorie: "Evenement",
    resume:
      "La promotion 2024 a ete celebree lors d'une grande ceremonie en presence de personnalites du monde medical et academique.",
    date: "2025-07-15",
    imageUrl: null as string | null,
    color: "from-amber-500 to-orange-600",
  },
  {
    id: 3,
    titre: "Nouveau partenariat hospitalier",
    categorie: "Actualite",
    resume:
      "L'EFPSA renforce ses partenariats avec les hopitaux de reference pour offrir des stages cliniques de qualite a ses etudiants en sante.",
    date: "2025-06-20",
    imageUrl: null as string | null,
    color: "from-green-500 to-teal-600",
  },
  {
    id: 4,
    titre: "Journee portes ouvertes",
    categorie: "Evenement",
    resume:
      "Venez decouvrir nos formations en sciences de la sante et rencontrer nos enseignants lors de notre prochaine journee portes ouvertes.",
    date: "2025-05-10",
    imageUrl: null as string | null,
    color: "from-purple-500 to-pink-600",
  },
  {
    id: 5,
    titre: "Resultats du concours d'entree",
    categorie: "Annonce",
    resume:
      "Les resultats du concours d'entree pour l'annee academique 2025/2026 sont disponibles. Consultez la liste des admis.",
    date: "2025-08-01",
    imageUrl: null as string | null,
    color: "from-red-500 to-rose-600",
  },
  {
    id: 6,
    titre: "Seminaire sur la sante publique",
    categorie: "Actualite",
    resume:
      "Un seminaire sur les enjeux de la sante publique au Cameroun a ete organise en partenariat avec le Ministere de la Sante.",
    date: "2025-04-22",
    imageUrl: null as string | null,
    color: "from-cyan-500 to-blue-600",
  },
];

const gradientColors = [
  "from-blue-500 to-indigo-600",
  "from-amber-500 to-orange-600",
  "from-green-500 to-teal-600",
  "from-purple-500 to-pink-600",
  "from-red-500 to-rose-600",
  "from-cyan-500 to-blue-600",
];

function formatDateFR(dateStr: string): string {
  const months = [
    "Janvier",
    "Fevrier",
    "Mars",
    "Avril",
    "Mai",
    "Juin",
    "Juillet",
    "Aout",
    "Septembre",
    "Octobre",
    "Novembre",
    "Decembre",
  ];
  const d = new Date(dateStr);
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

export default function ActualitesPage() {
  const [email, setEmail] = useState("");
  const [articles, setArticles] = useState(fallbackArticles);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/site-articles")
      .then((res) => {
        const data = res.data;
        if (Array.isArray(data) && data.length > 0) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const mapped = data.map((item: any, index: number) => ({
            id: (item.id as number) || index + 1,
            titre: (item.title || item.titre || "Sans titre") as string,
            categorie: (item.category || item.categorie || "Actualite") as string,
            resume: (item.summary || item.resume || item.excerpt || "") as string,
            date: (item.publishedAt || item.date || item.createdAt || new Date().toISOString()) as string,
            imageUrl: (item.imageUrl as string) || null,
            color: gradientColors[index % gradientColors.length],
          }));
          setArticles(mapped);
        }
      })
      .catch(() => {
        // Silently fallback to hardcoded data
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    alert("Merci pour votre inscription!");
    setEmail("");
  };

  return (
    <>
      <HeroBanner
        title="Actualites"
        subtitle="Restez informe de nos derniers evenements"
      />

      {/* Articles Grid */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="h-10 w-10 text-[#00b4d8] animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {articles.map((article, index) => (
                <motion.article
                  key={article.id}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{
                    duration: 0.5,
                    delay: index * 0.1,
                    ease: "easeOut",
                  }}
                  className="group rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 bg-white"
                >
                  {/* Image or gradient placeholder */}
                  <div
                    className={`relative h-52 ${!article.imageUrl ? `bg-gradient-to-br ${article.color}` : ""} overflow-hidden`}
                  >
                    {article.imageUrl ? (
                      <img
                        src={`${API_BASE}/${article.imageUrl}`}
                        alt={article.titre as string}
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
                    {/* Category badge */}
                    <span className="absolute top-4 left-4 glass text-white text-xs font-semibold px-3 py-1 rounded-full backdrop-blur-md">
                      {article.categorie}
                    </span>
                  </div>

                  {/* Body */}
                  <div className="p-6">
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <Calendar className="h-4 w-4 text-[#00b4d8]" />
                      <span>{formatDateFR(article.date as string)}</span>
                    </div>
                    <h3 className="text-xl font-bold mt-2 line-clamp-2 group-hover:text-[#00b4d8] transition-colors duration-300">
                      {article.titre}
                    </h3>
                    <p className="text-gray-600 text-sm mt-3 line-clamp-3">
                      {article.resume}
                    </p>
                    <a
                      href="#"
                      className="flex items-center gap-1 text-[#00b4d8] font-semibold mt-4 group/link"
                    >
                      Lire la suite
                      <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/link:translate-x-1" />
                    </a>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-20 bg-[#0a1628]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTitle
            light
            title="Newsletter"
            subtitle="Abonnez-vous pour recevoir nos actualites"
          />

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="glass-dark rounded-2xl p-8 max-w-lg mx-auto"
          >
            <form onSubmit={handleNewsletter} className="space-y-4">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Votre adresse email"
                required
                className="w-full bg-white/10 border border-white/20 text-white placeholder:text-gray-400 rounded-xl px-5 py-3 focus:outline-none focus:border-[#00b4d8] focus:ring-1 focus:ring-[#00b4d8] transition-all duration-300"
              />
              <button
                type="submit"
                className="w-full bg-gradient-to-r from-[#00b4d8] to-[#0096b7] text-white rounded-xl py-3 font-semibold hover:shadow-lg hover:shadow-[#00b4d8]/25 transition-all duration-300 flex items-center justify-center gap-2"
              >
                <Send className="h-4 w-4" />
                S&apos;abonner
              </button>
            </form>
          </motion.div>
        </div>
      </section>
    </>
  );
}
