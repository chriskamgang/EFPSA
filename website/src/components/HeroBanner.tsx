"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";

interface HeroBannerProps {
  title: string;
  subtitle?: string;
}

export default function HeroBanner({ title, subtitle }: HeroBannerProps) {
  return (
    <section className="relative h-72 md:h-80 flex items-center justify-center overflow-hidden bg-gradient-to-br from-primary via-primary-medium to-primary-light">
      {/* Dot grid overlay */}
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, white 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      {/* Animated geometric shapes */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Circle top-left */}
        <div className="absolute top-10 left-[10%] w-20 h-20 rounded-full border border-secondary/20 animate-float opacity-30" />
        {/* Circle bottom-right */}
        <div className="absolute bottom-16 right-[15%] w-14 h-14 rounded-full bg-secondary/10 animate-float-delayed opacity-40" />
        {/* Small circle */}
        <div className="absolute top-1/3 right-[25%] w-6 h-6 rounded-full bg-accent/15 animate-pulse-glow" />
        {/* Triangle top-right */}
        <div
          className="absolute top-16 right-[10%] w-0 h-0 animate-float opacity-20"
          style={{
            borderLeft: "15px solid transparent",
            borderRight: "15px solid transparent",
            borderBottom: "26px solid rgba(0, 180, 216, 0.3)",
          }}
        />
        {/* Triangle bottom-left */}
        <div
          className="absolute bottom-20 left-[20%] w-0 h-0 animate-float-delayed opacity-15"
          style={{
            borderLeft: "12px solid transparent",
            borderRight: "12px solid transparent",
            borderBottom: "20px solid rgba(247, 37, 133, 0.3)",
          }}
        />
        {/* Small dot cluster */}
        <div className="absolute top-1/2 left-[5%] w-3 h-3 rounded-full bg-secondary/20 animate-pulse-glow" />
        <div className="absolute top-[45%] left-[7%] w-2 h-2 rounded-full bg-secondary/15 animate-pulse-glow" />
      </div>

      {/* Content */}
      <div className="relative z-10 text-center px-4">
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="text-5xl md:text-6xl font-bold text-white"
          style={{ textShadow: "0 4px 20px rgba(0, 0, 0, 0.3)" }}
        >
          {title}
        </motion.h1>

        {subtitle && (
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15, ease: "easeOut" }}
            className="mt-4 text-lg text-secondary-light max-w-2xl mx-auto"
          >
            {subtitle}
          </motion.p>
        )}

        {/* Breadcrumb */}
        <motion.nav
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-6 flex items-center justify-center gap-1 text-sm text-gray-400"
        >
          <Link
            href="/"
            className="hover:text-secondary transition-colors duration-300"
          >
            Accueil
          </Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-secondary">{title}</span>
        </motion.nav>
      </div>

      {/* Bottom wave shape */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg
          viewBox="0 0 1440 60"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-8 md:h-12"
          preserveAspectRatio="none"
        >
          <path
            d="M0 60L0 30C360 0 720 10 1080 30C1260 42 1380 50 1440 45L1440 60H0Z"
            fill="white"
          />
        </svg>
      </div>
    </section>
  );
}
