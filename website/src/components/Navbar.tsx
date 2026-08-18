"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

const navLinks = [
  { href: "/", label: "Accueil" },
  { href: "/a-propos", label: "A propos" },
  { href: "/formations", label: "Formations" },
  { href: "/galerie", label: "Galerie" },
  { href: "/actualites", label: "Actualites" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? "glass-dark shadow-lg shadow-black/20"
          : "bg-transparent"
      }`}
      style={
        scrolled
          ? { borderBottom: "1px solid rgba(0, 180, 216, 0.15)" }
          : undefined
      }
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Left side: Logos + Name */}
          <Link href="/" className="flex items-center gap-3 group">
            <img
              src="http://localhost:3000/uploads/logo-efpsa.jpeg"
              alt="Logo EFPSA"
              className="h-12 w-12 object-contain rounded-lg"
            />
            <img
              src="http://localhost:3000/uploads/logo-iues-insam.jpeg"
              alt="Logo IUEs/INSAM"
              className="h-12 w-12 object-contain rounded-lg"
            />
            <span className="text-lg font-bold text-white hidden sm:inline transition-all duration-300 group-hover:text-gradient">
              EFPSA
            </span>
          </Link>

          {/* Right side: Desktop nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative px-4 py-1.5 text-sm font-medium transition-all duration-300 rounded-full ${
                    isActive
                      ? "text-secondary"
                      : "text-white/80 hover:text-white hover:bg-secondary/10"
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-secondary rounded-full" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Mobile hamburger */}
          <button
            className="lg:hidden p-2 rounded-full hover:bg-white/10 transition-colors text-white"
            onClick={() => setMobileOpen(true)}
            aria-label="Ouvrir le menu"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Mobile menu - full screen overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-50 glass-dark flex flex-col"
          >
            {/* Close button top-right */}
            <div className="flex justify-end p-6">
              <button
                onClick={() => setMobileOpen(false)}
                className="p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
                aria-label="Fermer le menu"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Centered nav links */}
            <nav className="flex-1 flex flex-col items-center justify-center gap-2">
              {navLinks.map((link, index) => {
                const isActive = pathname === link.href;
                return (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    transition={{
                      duration: 0.4,
                      delay: index * 0.08,
                      ease: "easeOut",
                    }}
                  >
                    <Link
                      href={link.href}
                      className={`block text-2xl font-medium px-8 py-3 rounded-2xl transition-all duration-300 ${
                        isActive
                          ? "text-secondary bg-secondary/10"
                          : "text-white hover:text-secondary hover:bg-white/5"
                      }`}
                    >
                      {link.label}
                    </Link>
                  </motion.div>
                );
              })}
            </nav>

            {/* Bottom logos */}
            <div className="flex items-center justify-center gap-4 pb-10">
              <img
                src="http://localhost:3000/uploads/logo-efpsa.jpeg"
                alt="Logo EFPSA"
                className="h-10 w-10 object-contain rounded-lg opacity-50"
              />
              <img
                src="http://localhost:3000/uploads/logo-iues-insam.jpeg"
                alt="Logo IUEs/INSAM"
                className="h-10 w-10 object-contain rounded-lg opacity-50"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
