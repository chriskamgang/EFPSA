# EFPSA DOUALA - GPS (Gestion Professionnelle de la Scolarite)
# Specifications Fonctionnelles Detaillees

## Informations Generales
- **Client** : EFPSA DOUALA (Ecole de Formation des Professionnels de Sante)
- **Adresse** : B.P. 4100, Ndogbati, Douala
- **Telephone** : 696 658 181 / 678 469 658
- **Projet** : Refonte du logiciel GPS en application web
- **Stack** : NestJS (API) + Next.js (Frontend) + PostgreSQL (BDD)

---

## ARCHITECTURE DES ROLES / UTILISATEURS

### Roles identifies
| Role | Acces |
|---|---|
| **Administrateur** | Acces total (structure, parametres, etats, utilisateurs) |
| **Comptable** | Paiements, inscriptions, etats financiers, caisse |
| **Secretaire** | Ajout etudiants, inscriptions, reception dossiers, impressions |
| **Consultation** | Lecture seule sur les etats et listes |

### Gestion des utilisateurs
- Compte (identifiant) + Mot de passe
- Attribution d'un role
- Tracabilite : chaque action est liee a l'utilisateur connecte

---

## MODULE 1 : AUTHENTIFICATION

### 1.1 Connexion
- Champ : Compte (identifiant)
- Champ : Mot de passe
- Bouton : OK / Annuler
- Affichage du nom de l'utilisateur connecte dans la barre de titre
- Session persistante jusqu'a deconnexion

### 1.2 Deconnexion
- Fermer session
- Retour a l'ecran de connexion

---

## MODULE 2 : STRUCTURE (Parametrage)

### 2.1 Gestion des Filieres
**Champs :**
- Code filiere (ex: PS, PHY, PMM, PD, PUEGE, RDL, RIM, RS)
- Libelle (ex: PERSONNELS SANITAIRES, PHYSIOTHERAPY, PROTHESISTE DENTAIRE...)
- Categorie (ex: Sante, IDUS) -- liste deroulante
- Montant inscription (ex: 20 000, 25 000, 30 000 FCFA)

**Actions :** Nouveau, Enregistrer, Annuler, Supprimer, Quitter
**Liste :** Tableau avec Code Filiere | Categorie | Libelle | Montant inscription

### 2.2 Gestion des Specialites
**Champs :**
- Code specialite (ex: IDE, ASG, ATMS, GSA, SFM, TMSIM, TMSLABO)
- Libelle (ex: INFIRMIERS DIPLOMES D'ETAT, AIDE SOIGNANT GENERALISTE, AGENTS TECHNIQUES MEDICO SANITAIRES, GENIE SANITAIRE, SAGE FEMMES / MAIEUTICIENS, TMS IMAGERIE MEDICALE, TMS ANALYSES MEDICALES)
- Filiere (liste deroulante)
- Ecole (liste deroulante, ex: EFPSA DOUALA)
- Annee academique (ex: 2025/2026)
- Bouton : "Afficher pour l'annee academique en cours"

**Actions :** Nouveau, Enregistrer, Annuler, Supprimer, Quitter
**Liste :** Tableau avec Code specialite | Libelle specialite | Code Etablissement | Code Exercice

### 2.3 Gestion des Tranches de Scolarite
**Champs :**
- Code (auto-genere)
- Specialite (liste deroulante)
- Niveau (liste deroulante : Niveau 1, 2, 3)
- Periode (liste deroulante : COURS DU JOUR, FI)
- Tranche (liste deroulante : TRANCHE SCOLARITE 1, 2, 3)
- Montant (ex: 200 000, 150 000, 250 000 FCFA)
- Date d'echeance (ex: 30/10/2025)

**Filtre en haut :** Afficher les tranches par Specialite + Niveau + Periode
**Actions :** Nouveau, Enregistrer, Annuler, Supprimer, Quitter
**Liste :** Tableau avec Code Tranche | Libelle | Code specialite | Niveau | Periode | Montant Tranche | Date d'echeance

### 2.4 Gestion des Banques
**Champs :**
- Code banque (ex: BICEC, CAED, CCA, CCEI-NS, CG, CGCPD, CGINSAM, ECOBA-INSAM, EXUN)
- Nom banque (ex: BICEC, CAISSE CENTRALE, CREDIT COMMUNAUTAIRE D'AF, AFRILAND FIRST BANK INSAM, CREDIT DU GOLFE EFPSA...)
- Telephone 1
- Telephone 2
- Adresse
- Email

**Actions :** Nouveau, Enregistrer, Annuler, Supprimer, Quitter

### 2.5 Gestion des Departements
**Champs :**
- Code departement
- Nom
- Region (liste deroulante)

**Actions :** Nouveau, Enregistrer, Annuler, Supprimer, Quitter

### 2.6 Gestion des Examens (Diplomes d'entree)
**Champs :**
- Code examen (ex: BACAL, BACES, BACA, BACAC, BACB, BACC, BACCG, BACD, BACE, BACF2, BACF3, BACF4, BACF8, BP)
- Libelle (ex: BACCALAUREAT A4 ALL, BACCALAUREAT C, BP...)

**Actions :** Nouveau, Enregistrer, Annuler, Supprimer, Quitter

### 2.7 Gestion des Types de Paiement
**Champs :**
- Code (ex: BLOUS, EAU, FC, FDMMC, FECL, FED, FEMC, FIUB, FIUD, FR, FRAT, FRATH)
- Libelle (ex: BLOUSE, EAU, FRAIS DE CONCOURS, FRAIS DOSSIER MEDICALE, FRAIS EXAM CANDIDAT LIBRE CPE, FRAIS ETUDE DOSSIER, FRAIS D'ENCADREMENT, FRAIS INS. UNIV. DE BUEA, FRAIS INS. UNIV. DE DOUALA, FRAIS DE REPROGRAPHIE, FRAIS DE RATTRAPAGE, FRAIS D'AUTHENTIFICATION)
- Conditionne : OUI / NON (sous condition = lie a un evenement)

**Actions :** Nouveau, Enregistrer, Annuler, Supprimer, Quitter

### 2.8 Gestion des Etats de Sante Particulier
**Champs :**
- Code (ex: ASM, DIAB, EP, HYP, NERF, PAL)
- Libelle (ex: ASTHMATIQUE, DIABETIQUE, EPILEPTIQUE, HYPERTENDU, MAL DE NERF, PALUDISME)

**Actions :** Nouveau, Enregistrer, Annuler, Supprimer, Quitter

### 2.9 Gestion des Motifs de Rabais
**Champs :**
- Code motif (ex: A, CASSOC, NON, INSTARD, MUT, PAF, PRIMEDEL, PI, RED, RES, SURPSCOL, SURPLINSC)
- Libelle (ex: AUCUN, CAS SOCIAL, FED, INSCRIPTION TARDIVE, MUTATION, POUR N'AVOIR PAS FREQUENTE L'ANNEE PASSEE, PRIME DES DELEGUES, PRIME INSCRIPTION ETUDIANT, REDOUBLANT, RESERVATION, SURPLUS DE SCOLARITE, SURPLUS INSCRIPTION)

**Actions :** Nouveau, Enregistrer, Annuler, Supprimer, Quitter

### 2.10 Gestion des Cycles de Formation
**Champs :**
- Code cycle (ex: CYCLEB, CYCLEC)
- Libelle (ex: CYCLE B, CYCLE C)
- Montant inscription (ex: 10 000 FCFA)

**Actions :** Nouveau, Enregistrer, Annuler, Supprimer, Quitter

### 2.11 Affectation des Cycles aux Specialites
**Champs :**
- Code specialite (liste deroulante)
- Niveau (liste deroulante)
- Cycle (liste deroulante)

**Filtre :** Afficher les cycles pour une specialite donnee + niveau
**Boutons :** Afficher, Afficher tout
**Actions :** Nouveau, Enregistrer, Annuler, Supprimer, Quitter
**Liste :** Tableau avec Numero | Code specialite | Niveau | Code cycle | Libelle

---

## MODULE 3 : TRAITEMENT (Operations Quotidiennes)

### 3.1 Paiement Scolarite / Autres Frais
**Ecran principal :**
- Barre superieure : Nouveau, Enregistrer, Annuler, Quitter, Imprimer Recu
- Affichage : CAISSE DU [date du jour] | Heure en temps reel
- **Panneau gauche** : Liste des paiements du jour (Numero | Matricule | Nom | Prenom | Type Paiement | Montant) avec barre de couleur (vert = OK, rouge = dette)
- **Panneau droit** :
  - Type de paiement (liste deroulante)
  - Matricule + bouton Rechercher
  - Bouton "Verifier sa solvabilite anterieure"
  - Montant / Quantite
  - Lieu de depot (liste deroulante)
  - Banque (liste deroulante)
  - Date versement (date picker)
  - N Recu
  - Observation
- **Panneau inferieur** :
  - Dette annee anterieure
  - Reste a payer annee en cours : Tranche1 | Tranche2 | Tranche3 | Reste a payer Total
  - Nbre rame recu
  - Bourse
  - Rabais
- **Situation financiere globale de l'etudiant selectionne** : Matricule | Nom | Prenom | Annee academique | Code specialite | Niveau | Periode | Bourse | Rabais | Montant a payer (vert) | Montant total paye | Reste a payer (rouge)

### 3.2 Paiement des Frais Divers
**Similaire a 3.1 avec en plus :**
- Filtre par Specialite (liste deroulante)
- Filtre par Niveau (liste deroulante)
- Boutons : Afficher tout, Afficher pour la journee

### 3.3 Ajouter Etudiant (Fiche Etudiant)
**Section Identification etudiant :**
- Matricule (ex: 25A073)
- Nom
- Prenom
- Sexe (MASCULIN / FEMININ)
- Ne(e) le (date) a (lieu de naissance)
- Region d'origine (liste deroulante)
- Departement d'origine (liste deroulante)
- Domicile a
- Telephone
- Langue vivante (liste deroulante)
- Pays (liste deroulante, defaut: CAMEROUN)
- Email
- Activite professionnelle (OUI/NON)
- Entreprise
- Diplome (liste deroulante)
- Mention (liste deroulante)
- N Diplome
- Session
- Dernier etablissement
- Annee obtention dernier diplome
- Etat de sante particulier (liste deroulante)

**Section Identification Parent :**
- Nom du pere
- Tel pere
- Nom de la mere
- Tel mere
- Nom personne a contacter
- Tel personne a contacter

**Recherche :** Nom etudiant, Nom pere, Date naissance, Nom mere
**Bouton :** Imprimer la fiche etudiant
**Actions :** Nouveau, Enregistrer, Annuler, Supprimer, Quitter
**Liste :** Tableau avec Matricule | Nom | Prenom | Sexe | Date Naissance | Lieu naissance | Nom pere | Nom mere

### 3.4 Inscription Academique
**Section recherche :**
- Nom (recherche)
- Bouton "Verifier la solvabilite anterieure/en cours"

**Tableau des dettes anterieures et des encours :**
- Exercice | Specialite | Niveau | Periode | Redoublant | Demission | Moratoire | Montant a payer | Montant paye | Bourse | Rabais | Reste a payer

**Liste etudiants :** Matricule | Nom | Prenom | Sexe | Date Naissance | Lieu Naissance

**Formulaire inscription :**
- Cycle (liste deroulante)
- Specialite (liste deroulante)
- Niveau (liste deroulante)
- Periode (liste deroulante)
- Boursier (liste deroulante)

**Boutons :**
- Inscrivez l'etudiant
- Valider l'inscription academique
- Imprimer le recu de preinscription
- Annuler
- Quitter

### 3.5 Validation et Encaissement des Frais d'Inscription
**Meme structure que 3.4 avec en plus :**
- Lieu de depot (liste deroulante)
- Montant (affiche en vert)
- Banque (liste deroulante)
- Date versement
- N Recu bancaire

**Boutons :** Valider l'inscription, Imprimer le recu d'inscription

### 3.6 Renseignement sur la Scolarite d'un Etudiant
**En-tete etudiant :**
- Matricule | Nom | Prenom | Annee academique | Specialite | Niveau | Periode | Montant a payer | Bourse | Rabais | Montant paye | Redouble | Demission | Reste a payer | Moratoire

**Recherche par nom :**
- RAP Pre-Inscription | RAP Tranche2 | RAP Tranche3 | Reste a payer total | Bourse | Rabais

**Boutons :**
- Afficher les paiements valides
- Afficher les paiements invalides
- Afficher tout
- Afficher les paiements des non inscrits
- Afficher la solvabilite multi-exercices

**Liste paiements :**
- N | Matricule | Nom | Prenom | Type Paiement | Montant | Date paiement | Date mise en ligne | Valide | Specialite | Niveau | CodePeriode | Demission | Rembourse

**Actions :**
- Valider ce paiement
- Invalider ce paiement
- Imprimer recu frais
- Imprimer situation globale
- Imprimez l'etat de reglement condense multi annees academiques

### 3.7 Controle de la Solvabilite Etudiant
**Recherche par nom**
**Resume :** RAP Tranche1 | RAP Tranche2 | RAP Tranche3 | Reste a payer total | Bourse | Rabais
**Liste :** N Paiement | Matricule | Nom | Prenom | Type Paiement | Montant | Valide | Specialite | Demission | Rembourse | Moratoire | Niveau | CodePeriode
**Bouton :** Visualiser le detail des paiements

### 3.8 Changement de Specialite et Autres Informations sur Inscription
**Champs :**
- Ancienne Specialite
- Cycle (liste deroulante)
- Nouvelle Specialite
- Niveau (liste deroulante)
- Periode (liste deroulante)

**Liste :** Matricule | Nom | Prenom | Specialite | Montant | Niveau | Periode | Type de versement | Date validation | Date Versement
**Boutons :** OK, Reimprimer recu d'inscription

### 3.9 Mise des Etudiants sous Bourse/Rabais/Moratoire
(Interface de gestion des bourses et rabais par etudiant)

### 3.10 Enregistrement des Moratoires
**En-tete :**
- Nom et prenom (recherche)
- Montant total scolarite | Montant total paye | Rabais | Bourse | Reste a payer

**Info etudiant :** Matricule | Nom | Prenom | Specialite | Niveau | Periode | Montant | Date inscription | Moratoire

**Section "Definir les moratoires par tranche" :**
- Montant
- Date d'echeance

**Liste moratoires :** Matricule | Montant moratoire | Cumul montant verse | Montant restant | Etat | Date d'echeance | Date

**Boutons :**
- Imprimer la liste des etudiants sous moratoire
- Imprimer le recu de moratoire
- Moratoire a echeance
- Nouveau, Enregistrer, Annuler, Supprimer, Fermer

### 3.11 Paiement des Moratoires
(Interface de saisie des paiements de moratoire)

### 3.12 Reception des Dossiers
**Liste etudiants avec colonnes documents :**
- Nom | Prenom | Specialite | Niveau | Periode
- BTS/MINESUP : OUI/NON
- Acte de naissance : OUI/NON
- Bac/GCE : OUI/NON
- Probation : OUI/NON
- CNI : OUI/NON

**Boutons :** OK, Abandonner, Quitter

### 3.13 Enregistrement et Impression des Lettres de Recommandation
**Recherche par nom**
**Liste etudiant :** Matricule | Nom | Prenom | Specialite | Niveau | Periode | Date validation

**Formulaire :**
- Date de debut
- Date de fin
- Entreprise sollicitee

**Liste lettres :** Numero | Matricule | Nom | Prenom | Specialite | Niveau | Date debut | Date fin | Entreprise | Annee academique

**Boutons :**
- Imp la lettre de recommandation en francais
- Print recommendation letter's in english
- Nouveau, Enregistrer, Annuler, Supprimer

### 3.14 Impression Carte d'Acces / Carte Etudiant / Certificat de Scolarite
**Filtres :**
- Cycle (liste deroulante)
- Specialite (liste deroulante)
- Niveau (liste deroulante)
- Periode (liste deroulante)

**Boutons :**
- Inserer la liste des etudiants de cette specialite
- Afficher la liste des etudiants de cette specialite
- Rechercher un nom

**Liste :** Matricule | Nom | Prenom | Specialite | Niveau | Periode | Nom Personne a contacter | Telephone personne a contacter | Nom pere | Telephone pere

**Boutons d'impression :**
- Imprimer les cartes d'acces
- Imp carte d'etudiant
- Supprimer de la liste
- Entrez le nom du signataire du certificat de scolarite
- Imprimer le certificat de scolarite
- Imprimer le certificat de scolarite MBA

---

## MODULE 4 : PARAMETRES

### 4.1 Selection de l'Annee Academique (Exercice)
- Liste des annees : 2015/2016 a 2025/2026 (et suivantes)
- Changement d'exercice = changement du contexte de travail global
- Affiche dans la barre de titre : "EXERCICE OUVERT : 2025/2026"

---

## MODULE 5 : ETATS ET RAPPORTS

### 5.1 Edition des Paiements de Scolarite
**Filtres :** Etablissement, Date1, Date2, Par lieu de depot, Par type de paiement
**Export :** Excel
**Impression :** Validations, Validations et versements, Versements

### 5.2 Edition des Inscriptions pour une Periode
**Filtres :** Etablissement, Date1, Date2
**Impression :** Validations, Validations et versements, Versements

### 5.3 Liste des Paiements des Autres Frais
**Filtres :** Etablissement, Date1, Date2
**Actions :** Impression

### 5.4 Recapitulatif des Encaissements Groupes par Type
**Filtres :** Periode
**Actions :** Impression

### 5.5 Journal des Encaissements Multi Exercices
**Filtres :** Etablissement, Date1, Date2, Par utilisateur, User
**Actions :**
- Imprimer journal des inscriptions multi exercices
- Imprimer journal des encaissements multi exercices

### 5.6 Liste des Invalidations pour une Periode
**Filtres :** Periode
**Actions :** Impression

### 5.7 Liste des Etudiants par Specialite
**Filtres :** Cycle, Specialite, Niveau, Periode
**Options :** Detaillee / Non detaillee
**Actions :**
- OK (afficher)
- Export Excel
- Imp situation des dossiers
- Statistique des inscriptions
- Statistique des inscriptions par tranche d'age

### 5.8 Liste des Eleves par Ecole
**Filtres :** Ecole, Statut, Motif
**Actions :**
- Liste des etudiants boursiers a l'inscription
- Liste de tous les redoublants
- Liste de tous les redoublants ayant entame la scolarite

### 5.9 Liste des Etudiants par Specialite et Paiements
**Filtres :** Cycle, Specialite, Niveau, Periode, Type de paiement
**Actions :**
- Imprimer toute la liste sans bilan
- Imprimer toute la liste pour les criteres selectionnes
- Imp la liste de tous les demissionnaires
- Imprimer la liste de tous les etudiants rembourses
- Imprimer la liste de tous les demissionnaires
- Export excel liste de la scolarite

### 5.10 Liste Solvables / Insolvables
**Filtres :** Cycle, Specialite, Niveau, Periode
**Actions :**
- Liste des solvables de la totalite de la scolarite
- Liste des insolvables de la totalite de la scolarite
- Solvable Tranche 1, 2, 3, 4
- Insolvable Tranche 1, 2, 3, 4
- Sans message / Avec message
- Calcul du solde tranche 1, 2, 3
- Calcul solde annuel

### 5.11 Liste des Etudiants sous Regime de Moratoire
**Actions :** Impression de la liste

### 5.12 Liste des Eleves sous Statut Particulier
**Actions :** Impression de la liste

### 5.13 Etat des Recouvrements
**Document imprime avec en-tete EFPSA :**
- Specialite | Niveau | Periode | Effectif depart | Dem | Effectif reel | Ins percu | Percep dem | Prev recette | Realisation | Bourse | Rabais | Taux scol | Reste a recouvrer | %Rec | %RAR
- Totaux en bas

### 5.14 Envoi des SMS aux Insolvables
**Integration SMS pour relance des etudiants en retard de paiement**

### 5.15 Envoi des SMS Simples
**Envoi SMS personnalise a un ou plusieurs etudiants**

### 5.16 Informations Recapitulatives
**Filtres :** Etablissement, Niveau
**Tableaux :**
- Nombre d'etudiant par specialite (Code specialite | Niveau | Periode | Total)
- Encaissement par type de paiement (Type paiement | Total)
- Nbre total d'etudiant

**Actions :**
- Etat de recouvrement global pour l'etablissement selectionne
- Export excel Etat de recouvrement global
- Etat de recouvrement global pour le niveau selectionne

---

## MODULE 6 : DOCUMENTS IMPRIMABLES

| Document | Description |
|---|---|
| Recu de paiement | Recu pour chaque paiement effectue |
| Recu d'inscription | Recu lors de la validation de l'inscription |
| Recu de preinscription | Recu avant validation definitive |
| Recu de moratoire | Recu pour paiement de moratoire |
| Certificat de scolarite | Document officiel standard |
| Certificat de scolarite MBA | Version MBA du certificat |
| Carte d'acces | Carte d'entree a l'ecole |
| Carte etudiant | Carte d'identite scolaire |
| Lettre de recommandation FR | En francais |
| Lettre de recommandation EN | En anglais |
| Situation financiere globale | Historique complet des paiements d'un etudiant (avec en-tete EFPSA + logos) |
| Fiche etudiant | Informations personnelles completes |
| Etat des recouvrements | Rapport financier global par specialite |
| Journal des encaissements | Liste des encaissements sur une periode |
| Listes diverses | Etudiants par specialite, solvables, insolvables, boursiers, redoublants... |

---

## REGLES METIER IMPORTANTES

1. **Exercice academique** : Toutes les operations sont liees a un exercice (annee academique). L'exercice ouvert est affiche en permanence.

2. **Tranches de scolarite** : La scolarite peut etre payee en 1 a 3 tranches avec dates d'echeance. Le systeme calcule automatiquement le reste a payer par tranche.

3. **Solvabilite** : Un etudiant est solvable si toutes ses tranches sont payees. L'insolvabilite est calculee par tranche.

4. **Moratoire** : Un arrangement de paiement avec echeances pour les etudiants en difficulte financiere.

5. **Rabais** : Reduction accordee pour differents motifs (cas social, redoublant, mutation...). Le montant du rabais est deduit du montant a payer.

6. **Bourse** : Montant pris en charge. Deduit du montant a payer.

7. **Validation des paiements** : Un paiement peut etre valide ou invalide. Seuls les paiements valides comptent dans le calcul de solvabilite.

8. **Demission** : Un etudiant peut etre marque comme demissionnaire. Impact sur les stats et les recouvrements.

9. **Remboursement** : Un paiement peut etre rembourse (marque comme tel).

10. **Multi-etablissement** : Le systeme supporte plusieurs etablissements (ex: EFPSA DOUALA et potentiellement d'autres sites).

11. **Tracabilite** : Chaque operation est datee et liee a un utilisateur.

12. **Code couleur paiements** : Vert = solde positif/OK, Rouge = dette/reste a payer.

13. **Matricule** : Format type "25A073" (annee + lettre + numero sequentiel).

14. **Devises** : Tous les montants en FCFA.
