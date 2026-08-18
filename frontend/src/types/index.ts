// ==========================================
// Types TypeScript - EFPSA GPS
// 24 entites de la base de donnees
// ==========================================

export interface Etablissement {
  id: number;
  code: string;
  nom: string;
  adresse: string;
  bp: string;
  ville: string;
  telephone1: string;
  telephone2: string;
  fax: string;
  email: string;
  logoUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface AnneeAcademique {
  id: number;
  libelle: string;
  dateDebut: string;
  dateFin: string;
  estOuverte: boolean;
  etablissementId: number;
  etablissement?: Etablissement;
  createdAt: string;
  updatedAt: string;
}

export interface Region {
  id: number;
  nom: string;
  code: string;
  createdAt: string;
  updatedAt: string;
}

export interface Departement {
  id: number;
  nom: string;
  code: string;
  regionId: number;
  region?: Region;
  createdAt: string;
  updatedAt: string;
}

export interface Filiere {
  id: number;
  code: string;
  libelle: string;
  categorie: string;
  montantInscription: number;
  createdAt: string;
  updatedAt: string;
}

export interface Specialite {
  id: number;
  code: string;
  libelle: string;
  filiere?: Filiere;
  etablissement?: Etablissement;
  anneeAcademique?: AnneeAcademique;
  createdAt: string;
  updatedAt: string;
}

export interface Cycle {
  id: number;
  code: string;
  libelle: string;
  montantInscription: number;
  createdAt: string;
  updatedAt: string;
}

export interface CycleSpecialite {
  id: number;
  cycleId: number;
  specialiteId: number;
  cycle?: Cycle;
  specialite?: Specialite;
  createdAt: string;
  updatedAt: string;
}

export interface TrancheScolarite {
  id: number;
  libelle: string;
  pourcentage: number;
  dateLimite: string;
  anneeAcademiqueId: number;
  cycleSpecialiteId: number;
  montant: number;
  anneeAcademique?: AnneeAcademique;
  cycleSpecialite?: CycleSpecialite;
  createdAt: string;
  updatedAt: string;
}

export interface Banque {
  id: number;
  code: string;
  nom: string;
  telephone1: string;
  telephone2: string;
  adresse: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface Examen {
  id: number;
  code: string;
  libelle: string;
  createdAt: string;
  updatedAt: string;
}

export interface TypePaiement {
  id: number;
  code: string;
  libelle: string;
  conditionne: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EtatSante {
  id: number;
  code: string;
  libelle: string;
  createdAt: string;
  updatedAt: string;
}

export interface MotifRabais {
  id: number;
  code: string;
  libelle: string;
  createdAt: string;
  updatedAt: string;
}

export interface Utilisateur {
  id: number;
  nom: string;
  prenom: string;
  compte: string;
  email: string;
  telephone: string;
  role: string;
  estActif: boolean;
  derniereConnexion: string;
  etablissementId: number;
  etablissement?: Etablissement;
  createdAt: string;
  updatedAt: string;
}

export interface Etudiant {
  id: number;
  matricule: string;
  nom: string;
  prenom: string;
  sexe: string;
  dateNaissance: string;
  lieuNaissance: string;
  domicile: string;
  telephone: string;
  langueVivante: string;
  pays: string;
  email: string;
  activiteProfessionnelle: boolean;
  entreprise: string;
  mention: string;
  numeroDiplome: string;
  session: string;
  dernierEtablissement: string;
  anneeObtentionDiplome: string;
  nomPere: string;
  telPere: string;
  nomMere: string;
  telMere: string;
  nomPersonneContact: string;
  telPersonneContact: string;
  regionOrigine?: Region;
  departementOrigine?: Departement;
  examen?: Examen;
  etatSante?: EtatSante;
  createdAt: string;
  updatedAt: string;
}

export interface Inscription {
  id: number;
  niveau: number;
  periode: string;
  boursier: boolean;
  redoublant: boolean;
  demission: boolean;
  moratoire: boolean;
  montantInscription: number;
  dateInscription: string;
  dateValidation: string;
  lieuDepot: string;
  dateVersement: string;
  numeroRecu: string;
  validee: boolean;
  rembourse?: boolean;
  codePeriode?: string;
  etudiant?: Etudiant;
  anneeAcademique?: AnneeAcademique;
  specialite?: Specialite;
  cycle?: Cycle;
  banque?: Banque;
  utilisateur?: Utilisateur;
  createdAt: string;
  updatedAt: string;
}

export interface Paiement {
  id: number;
  inscriptionId: number;
  typePaiementId: number;
  banqueId: number;
  montant: number;
  datePaiement: string;
  numeroRecu: string;
  numeroBordereau: string;
  observation: string;
  utilisateurId: number;
  inscription?: Inscription;
  typePaiement?: TypePaiement;
  banque?: Banque;
  utilisateur?: Utilisateur;
  createdAt: string;
  updatedAt: string;
}

export interface BourseRabais {
  id: number;
  inscriptionId: number;
  motifRabaisId: number;
  montant: number;
  pourcentage: number;
  dateAttribution: string;
  observation: string;
  inscription?: Inscription;
  motifRabais?: MotifRabais;
  createdAt: string;
  updatedAt: string;
}

export interface Moratoire {
  id: number;
  inscriptionId: number;
  montantTotal: number;
  montantPaye: number;
  montantRestant: number;
  dateDebut: string;
  dateFin: string;
  nombreEcheances: number;
  motif: string;
  estApprouve: boolean;
  estSolde: boolean;
  utilisateurId: number;
  inscription?: Inscription;
  utilisateur?: Utilisateur;
  createdAt: string;
  updatedAt: string;
}

export interface PaiementMoratoire {
  id: number;
  moratoireId: number;
  montant: number;
  datePaiement: string;
  numeroRecu: string;
  observation: string;
  moratoire?: Moratoire;
  createdAt: string;
  updatedAt: string;
}

export interface DossierReception {
  id: number;
  inscriptionId: number;
  pieceRecue: string;
  dateReception: string;
  observation: string;
  utilisateurId: number;
  inscription?: Inscription;
  utilisateur?: Utilisateur;
  createdAt: string;
  updatedAt: string;
}

export interface LettreRecommandation {
  id: number;
  etudiantId: number;
  destinataire: string;
  objet: string;
  contenu: string;
  dateEmission: string;
  reference: string;
  utilisateurId: number;
  etudiant?: Etudiant;
  utilisateur?: Utilisateur;
  createdAt: string;
  updatedAt: string;
}

export interface SmsLog {
  id: number;
  destinataire: string;
  message: string;
  statut: string;
  dateEnvoi: string;
  etudiantId: number;
  etudiant?: Etudiant;
  utilisateurId: number;
  utilisateur?: Utilisateur;
  createdAt: string;
  updatedAt: string;
}

// Types utilitaires
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface LoginResponse {
  token: string;
  utilisateur: Utilisateur;
}

export interface SelectOption {
  value: string;
  label: string;
}

// ===== Site Management =====

export interface SiteContent {
  id: number;
  pageKey: string;
  sectionKey: string;
  contenu: string;
  type: string;
  updatedAt: string;
}

export interface SiteArticle {
  id: number;
  titre: string;
  contenu: string;
  resume: string | null;
  imageUrl: string | null;
  categorie: string | null;
  publie: boolean;
  datePublication: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SiteGalleryItem {
  id: number;
  titre: string;
  description: string | null;
  imageUrl: string;
  categorie: string | null;
  ordre: number;
  actif: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SiteTeamMember {
  id: number;
  nom: string;
  prenom: string;
  titre: string;
  bio: string | null;
  photoUrl: string | null;
  ordre: number;
  actif: boolean;
  createdAt: string;
  updatedAt: string;
}
