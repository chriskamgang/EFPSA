"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, X, ChevronLeft, ChevronRight, ZoomIn, Loader2 } from "lucide-react";
import HeroBanner from "@/components/HeroBanner";
import api from "@/lib/api";

const API_BASE = "http://localhost:3000";

const fallbackImages = [
  { id: 1, titre: "Batiment principal", categorie: "Campus", color: "from-blue-400 to-blue-600", imageUrl: null as string | null },
  { id: 2, titre: "Salle informatique", categorie: "Campus", color: "from-indigo-400 to-indigo-600", imageUrl: null as string | null },
  { id: 3, titre: "Ceremonie de remise des diplomes", categorie: "Evenements", color: "from-amber-400 to-amber-600", imageUrl: null as string | null },
  { id: 4, titre: "Journee portes ouvertes", categorie: "Evenements", color: "from-green-400 to-green-600", imageUrl: null as string | null },
  { id: 5, titre: "Club de debat", categorie: "Vie etudiante", color: "from-purple-400 to-purple-600", imageUrl: null as string | null },
  { id: 6, titre: "Tournoi sportif", categorie: "Vie etudiante", color: "from-red-400 to-red-600", imageUrl: null as string | null },
  { id: 7, titre: "Bibliotheque", categorie: "Campus", color: "from-teal-400 to-teal-600", imageUrl: null as string | null },
  { id: 8, titre: "Conference internationale", categorie: "Evenements", color: "from-orange-400 to-orange-600", imageUrl: null as string | null },
  { id: 9, titre: "Sortie pedagogique", categorie: "Vie etudiante", color: "from-pink-400 to-pink-600", imageUrl: null as string | null },
  { id: 10, titre: "Amphitheatre", categorie: "Campus", color: "from-cyan-400 to-cyan-600", imageUrl: null as string | null },
  { id: 11, titre: "Soiree culturelle", categorie: "Evenements", color: "from-rose-400 to-rose-600", imageUrl: null as string | null },
  { id: 12, titre: "Espace detente", categorie: "Vie etudiante", color: "from-emerald-400 to-emerald-600", imageUrl: null as string | null },
];

const gradientColors = [
  "from-blue-400 to-blue-600",
  "from-indigo-400 to-indigo-600",
  "from-amber-400 to-amber-600",
  "from-green-400 to-green-600",
  "from-purple-400 to-purple-600",
  "from-red-400 to-red-600",
  "from-teal-400 to-teal-600",
  "from-orange-400 to-orange-600",
  "from-pink-400 to-pink-600",
  "from-cyan-400 to-cyan-600",
  "from-rose-400 to-rose-600",
  "from-emerald-400 to-emerald-600",
];

type ImageItem = {
  id: number | string;
  titre: string;
  categorie: string;
  color: string;
  imageUrl: string | null;
};

export default function GaleriePage() {
  const [activeCategory, setActiveCategory] = useState("Tout");
  const [selectedImage, setSelectedImage] = useState<ImageItem | null>(null);
  const [images, setImages] = useState<ImageItem[]>(fallbackImages);
  const [filterCategories, setFilterCategories] = useState(["Tout", "Campus", "Evenements", "Vie etudiante"]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/site-gallery")
      .then((res) => {
        const data = res.data;
        if (Array.isArray(data) && data.length > 0) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const mapped: ImageItem[] = data.map((item: any, index: number) => ({
            id: (item.id as number) || index + 1,
            titre: (item.title || item.titre || "Sans titre") as string,
            categorie: (item.category || item.categorie || "Autre") as string,
            color: gradientColors[index % gradientColors.length],
            imageUrl: (item.imageUrl as string) || null,
          }));
          setImages(mapped);

          // Extract unique categories dynamically
          const uniqueCategories = Array.from(new Set(mapped.map((img) => img.categorie)));
          setFilterCategories(["Tout", ...uniqueCategories]);
        }
      })
      .catch(() => {
        // Silently fallback to hardcoded data
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const filtered =
    activeCategory === "Tout"
      ? images
      : images.filter((img) => img.categorie === activeCategory);

  const navigateImage = useCallback(
    (direction: "prev" | "next") => {
      if (!selectedImage) return;
      const currentIndex = filtered.findIndex((img) => img.id === selectedImage.id);
      if (currentIndex === -1) return;
      const newIndex =
        direction === "next"
          ? (currentIndex + 1) % filtered.length
          : (currentIndex - 1 + filtered.length) % filtered.length;
      setSelectedImage(filtered[newIndex]);
    },
    [selectedImage, filtered]
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selectedImage) return;
      if (e.key === "Escape") setSelectedImage(null);
      if (e.key === "ArrowRight") navigateImage("next");
      if (e.key === "ArrowLeft") navigateImage("prev");
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedImage, navigateImage]);

  return (
    <>
      <HeroBanner
        title="Galerie"
        subtitle="Decouvrez notre campus et nos evenements"
      />

      {/* Filter buttons */}
      <section className="py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap justify-center gap-3">
            {filterCategories.map((cat) => (
              <motion.button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`px-7 py-2.5 rounded-full text-sm font-semibold transition-all duration-300 ${
                  activeCategory === cat
                    ? "bg-gradient-to-r from-[#00b4d8] to-[#0096b7] text-white shadow-lg shadow-[#00b4d8]/25"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-900"
                }`}
              >
                {cat}
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery grid */}
      <section className="py-12 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="h-10 w-10 text-[#00b4d8] animate-spin" />
            </div>
          ) : (
            <motion.div
              layout
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
            >
              <AnimatePresence mode="popLayout">
                {filtered.map((image, index) => (
                  <motion.div
                    key={image.id}
                    layout
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.4, delay: index * 0.05 }}
                    onClick={() => setSelectedImage(image)}
                    className="aspect-square rounded-2xl overflow-hidden relative group cursor-pointer"
                  >
                    {/* Image or gradient background */}
                    {image.imageUrl ? (
                      <img
                        src={`${API_BASE}/${image.imageUrl}`}
                        alt={image.titre}
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                    ) : (
                      <div
                        className={`absolute inset-0 bg-gradient-to-br ${image.color} transition-transform duration-700 group-hover:scale-110`}
                      />
                    )}

                    {/* Bottom gradient overlay - always visible */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

                    {/* Hover darker overlay */}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-500" />

                    {/* Zoom icon centered on hover */}
                    <div className="absolute inset-0 flex items-center justify-center z-10">
                      <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        className="h-14 w-14 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 group-hover:scale-100 scale-50 transition-all duration-500"
                      >
                        <ZoomIn className="h-6 w-6 text-white" />
                      </motion.div>
                    </div>

                    {/* Title at bottom */}
                    <div className="absolute bottom-0 left-0 right-0 p-4 z-10">
                      <p className="text-white font-medium text-sm drop-shadow-lg">
                        {image.titre}
                      </p>
                      <p className="text-white/60 text-xs mt-0.5">
                        {image.categorie}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </section>

      {/* Lightbox */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedImage(null)}
          >
            {/* Close button */}
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute top-6 right-6 z-50 h-11 w-11 rounded-full glass flex items-center justify-center text-white hover:bg-white/20 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Navigation - Previous */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                navigateImage("prev");
              }}
              className="absolute left-4 md:left-8 z-50 h-12 w-12 rounded-full glass flex items-center justify-center text-white hover:bg-white/20 transition-colors"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>

            {/* Navigation - Next */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                navigateImage("next");
              }}
              className="absolute right-4 md:right-8 z-50 h-12 w-12 rounded-full glass flex items-center justify-center text-white hover:bg-white/20 transition-colors"
            >
              <ChevronRight className="h-6 w-6" />
            </button>

            {/* Large display */}
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl"
            >
              <div className="aspect-[4/3] rounded-3xl overflow-hidden relative">
                {selectedImage.imageUrl ? (
                  <img
                    src={`${API_BASE}/${selectedImage.imageUrl}`}
                    alt={selectedImage.titre}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                ) : (
                  <>
                    <div
                      className={`absolute inset-0 bg-gradient-to-br ${selectedImage.color}`}
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center">
                        <Camera className="h-20 w-20 text-white/30 mx-auto mb-6" />
                      </div>
                    </div>
                  </>
                )}
              </div>
              <div className="text-center mt-6">
                <h3 className="text-white text-2xl md:text-3xl font-bold">
                  {selectedImage.titre}
                </h3>
                <p className="text-white/50 mt-2 text-sm">
                  {selectedImage.categorie}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
