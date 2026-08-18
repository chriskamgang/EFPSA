"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Menu,
  GraduationCap,
  Building2,
  Layers,
  BookOpen,
  CreditCard,
  Landmark,
  MapPin,
  FileText,
  ClipboardList,
  Heart,
  Tags,
  Users,
  UserCheck,
  Scale,
  Clock,
  FolderOpen,
  Mail,
  BarChart3,
  PieChart,
  Calendar,
  Settings,
  Home,
  Info,
  Repeat,
  Award,
  Printer,
  Receipt,
  CheckCircle,
  Link2,
  RefreshCw,
  Globe,
  Newspaper,
  Image as ImageIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
}

interface NavSection {
  title: string;
  icon: React.ElementType;
  items: NavItem[];
}

const navigationSections: NavSection[] = [
  {
    title: "Structure",
    icon: Building2,
    items: [
      { label: "Filiere", href: "/structure/filieres", icon: Layers },
      { label: "Specialite", href: "/structure/specialites", icon: BookOpen },
      { label: "Tranche", href: "/structure/tranches-scolarite", icon: CreditCard },
      { label: "Banque", href: "/structure/banques", icon: Landmark },
      { label: "Departement", href: "/structure/departements", icon: MapPin },
      { label: "Examen", href: "/structure/examens", icon: FileText },
      { label: "Type de paiement", href: "/structure/types-paiement", icon: ClipboardList },
      { label: "Etat de sante", href: "/structure/etats-sante", icon: Heart },
      { label: "Motif des rabais", href: "/structure/motifs-rabais", icon: Tags },
      { label: "Cycles de formation", href: "/structure/cycles", icon: GraduationCap },
      { label: "Affectation cycles", href: "/structure/cycles-specialites", icon: Link2 },
    ],
  },
  {
    title: "Traitement",
    icon: ClipboardList,
    items: [
      { label: "Paiement scolarite", href: "/paiements", icon: CreditCard },
      { label: "Frais divers", href: "/paiements/frais-divers", icon: Receipt },
      { label: "Ajouter etudiant", href: "/etudiants", icon: Users },
      { label: "Inscription academique", href: "/inscriptions", icon: UserCheck },
      { label: "Validation inscription", href: "/inscriptions?tab=validation", icon: CheckCircle },
      { label: "Mise a jour inscriptions", href: "/mise-a-jour-inscriptions", icon: RefreshCw },
      { label: "Renseignement scolarite", href: "/renseignements", icon: Info },
      { label: "Solvabilite", href: "/solvabilite", icon: Scale },
      { label: "Changement specialite", href: "/changement-specialite", icon: Repeat },
      { label: "Bourses/Rabais", href: "/bourses-rabais", icon: Award },
      { label: "Enreg. moratoires", href: "/moratoires", icon: Clock },
      { label: "Paiement moratoires", href: "/paiements-moratoire", icon: CreditCard },
      { label: "Dossiers", href: "/dossiers", icon: FolderOpen },
      { label: "Recommandations", href: "/recommandations", icon: Mail },
      { label: "Impressions", href: "/impressions", icon: Printer },
    ],
  },
  {
    title: "Etats",
    icon: BarChart3,
    items: [
      { label: "Editer tous les paiements de la scolarite pour une periode donnee", href: "/etats/paiements-periode", icon: CreditCard },
      { label: "Editer toutes les inscriptions pour une periode donnee", href: "/etats/inscriptions-periode", icon: FileText },
      { label: "Liste des paiements des autres frais de scolarite pour une periode donnee", href: "/etats/frais-divers-periode", icon: Receipt },
      { label: "Recapitulatif des encaissements groupes par type pour une periode", href: "/etats/recap-encaissements", icon: PieChart },
      { label: "Journal des encaissements multi exercices", href: "/etats/journal-multi-exercices", icon: BookOpen },
      { label: "Liste des invalidations pour une periode donnee", href: "/etats/invalidations", icon: ClipboardList },
      { label: "Liste des etudiants par specialite", href: "/etats/etudiants-specialite", icon: GraduationCap },
      { label: "Liste des eleves par ecole", href: "/etats/eleves-ecole", icon: Building2 },
      { label: "Liste des etudiants par specialite et leurs differents paiements", href: "/etats/etudiants-paiements", icon: Users },
      { label: "Liste des etudiants sous regime de moratoire", href: "/etats/etudiants-moratoire", icon: Clock },
      { label: "Liste des eleves sous statut particulier", href: "/etats/statut-particulier", icon: Heart },
      { label: "Etat des recouvrements", href: "/etats/recouvrements", icon: BarChart3 },
      { label: "Envoi des sms aux insolvables", href: "/etats/sms-insolvables", icon: Mail },
      { label: "Envoi des sms simples", href: "/etats/sms-simples", icon: Mail },
    ],
  },
  {
    title: 'Site Web',
    icon: Globe,
    items: [
      { label: 'Contenu des pages', href: '/site-contenu', icon: FileText },
      { label: 'Actualites', href: '/site-actualites', icon: Newspaper },
      { label: 'Galerie', href: '/site-galerie', icon: ImageIcon },
      { label: 'Equipe', href: '/site-equipe', icon: Users },
    ],
  },
  {
    title: "Parametres",
    icon: Settings,
    items: [
      { label: "Etablissement", href: "/parametres/etablissement", icon: Building2 },
      { label: "Annees academiques", href: "/parametres/annees-academiques", icon: Calendar },
      { label: "Utilisateurs", href: "/parametres/utilisateurs", icon: Users },
    ],
  },
];

function SidebarContent({
  collapsed,
  onToggle,
}: {
  collapsed: boolean;
  onToggle: () => void;
}) {
  const pathname = usePathname();
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    Structure: true,
    Traitement: true,
    Etats: false,
    'Site Web': false,
    Parametres: false,
  });

  const toggleSection = (title: string) => {
    setOpenSections((prev) => ({ ...prev, [title]: !prev[title] }));
  };

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      {/* Logo */}
      <div className="flex h-16 items-center gap-2 px-4 border-b border-sidebar-border">
        <GraduationCap className="h-8 w-8 text-white shrink-0" />
        {!collapsed && (
          <div className="flex flex-col">
            <span className="text-lg font-bold text-white">EFPSA</span>
            <span className="text-[10px] text-blue-200 -mt-1">
              Gestion Professionnelle de la Scolarite
            </span>
          </div>
        )}
      </div>

      {/* Dashboard link */}
      <div className="px-2 py-2">
        <Link
          href="/dashboard"
          className={cn(
            "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
            pathname === "/dashboard"
              ? "bg-sidebar-accent text-sidebar-accent-foreground"
              : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          )}
        >
          <Home className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Tableau de bord</span>}
        </Link>
      </div>

      <Separator className="bg-sidebar-border" />

      {/* Navigation sections */}
      <nav className="flex-1 overflow-y-auto px-2 py-2 space-y-1">
        {navigationSections.map((section) => (
          <div key={section.title}>
            <button
              onClick={() => toggleSection(section.title)}
              className={cn(
                "flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-semibold transition-colors text-sidebar-foreground/90 hover:bg-sidebar-accent",
                collapsed && "justify-center"
              )}
            >
              <section.icon className="h-4 w-4 shrink-0" />
              {!collapsed && (
                <>
                  <span className="flex-1 text-left">{section.title}</span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 transition-transform",
                      openSections[section.title] && "rotate-180"
                    )}
                  />
                </>
              )}
            </button>
            {!collapsed && openSections[section.title] && (
              <div className="ml-2 mt-1 space-y-0.5">
                {section.items.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 rounded-md px-3 py-1.5 text-sm transition-colors",
                      pathname === item.href || pathname.startsWith(item.href + "/")
                        ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                        : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
                    )}
                  >
                    <item.icon className="h-3.5 w-3.5 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>

      {/* Collapse button */}
      <div className="border-t border-sidebar-border p-2">
        <button
          onClick={onToggle}
          className="flex w-full items-center justify-center rounded-md p-2 text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors"
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>
      </div>
    </div>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { user, logout } = useAuth();

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* Sidebar Desktop */}
      <aside
        className={cn(
          "hidden lg:flex flex-col transition-all duration-300 shrink-0",
          sidebarCollapsed ? "w-16" : "w-64"
        )}
      >
        <SidebarContent
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        />
      </aside>

      {/* Main content area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header className="flex h-16 items-center justify-between border-b bg-white px-4 shadow-sm">
          <div className="flex items-center gap-4">
            {/* Mobile menu */}
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64 p-0">
                <SheetTitle className="sr-only">Menu de navigation</SheetTitle>
                <SidebarContent collapsed={false} onToggle={() => {}} />
              </SheetContent>
            </Sheet>

            <div className="flex items-center gap-2 text-sm">
              <span className="hidden md:inline-flex items-center gap-1.5 rounded-md bg-blue-50 px-3 py-1.5 text-blue-700 font-medium border border-blue-200">
                <Calendar className="h-3.5 w-3.5" />
                EXERCICE OUVERT : 2025/2026
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-sm font-medium text-gray-900">
                {user ? `${user.prenom} ${user.nom}` : "Utilisateur"}
              </span>
              <span className="text-xs text-gray-500">
                {user?.role || "Administrateur"}
              </span>
            </div>
            <div className="h-9 w-9 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-sm font-bold">
              {user ? user.prenom?.charAt(0).toUpperCase() + user.nom?.charAt(0).toUpperCase() : "U"}
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={logout}
              title="Deconnexion"
              className="text-gray-500 hover:text-red-600"
            >
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
