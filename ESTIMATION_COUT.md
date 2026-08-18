# EFPSA GPS - Estimation du Cout et Planification

## Resume du Projet
- **Type** : Application web de gestion de scolarite
- **Stack** : NestJS + Next.js + MySQL (XAMPP)
- **Modules** : 5 modules principaux, 24 tables, ~15 documents imprimables
- **Client** : EFPSA DOUALA

---

## DECOUPAGE EN PHASES

### Phase 1 : Base + Authentification + Structure (Parametrage)
| Tache | Detail |
|---|---|
| Setup projet (NestJS + Next.js + MySQL) | Config, ORM, migrations |
| Authentification | Login, logout, gestion sessions, JWT |
| Gestion utilisateurs | CRUD, roles (admin, comptable, secretaire, consultation) |
| Gestion filieres | CRUD complet |
| Gestion specialites | CRUD + filtres par annee |
| Gestion cycles | CRUD + affectation aux specialites |
| Gestion tranches scolarite | CRUD + filtres specialite/niveau/periode |
| Gestion banques | CRUD |
| Gestion departements/regions | CRUD |
| Gestion examens | CRUD |
| Gestion types de paiement | CRUD |
| Gestion etats de sante | CRUD |
| Gestion motifs de rabais | CRUD |
| Selection annee academique | Changement d'exercice |

### Phase 2 : Gestion des Etudiants + Inscriptions
| Tache | Detail |
|---|---|
| Fiche etudiant complete | Ajout, modification, recherche, impression |
| Generation matricule | Auto-generation format "25A073" |
| Inscription academique | Verification solvabilite, choix cycle/specialite/niveau |
| Validation inscription | Encaissement frais, lieu depot, banque, recu |
| Changement de specialite | Mise a jour inscription |
| Reception des dossiers | Suivi documents (BTS, acte naissance, BAC, CNI...) |

### Phase 3 : Paiements + Finances
| Tache | Detail |
|---|---|
| Paiement scolarite | Caisse du jour, saisie paiement, verification solvabilite |
| Paiement frais divers | Par specialite, niveau |
| Renseignement scolarite etudiant | Historique paiements, validation/invalidation |
| Controle solvabilite | Liste paiements, detail par etudiant |
| Gestion bourses et rabais | Attribution, calcul impact |
| Enregistrement moratoires | Definition par tranche, echeances |
| Paiement moratoires | Suivi versements moratoire |

### Phase 4 : Documents + Impressions
| Tache | Detail |
|---|---|
| Recu de paiement | Generation PDF |
| Recu d'inscription / preinscription | Generation PDF |
| Situation financiere globale | Document avec en-tete EFPSA + logos |
| Certificat de scolarite | Standard + version MBA |
| Carte etudiant / carte d'acces | Generation PDF |
| Lettre de recommandation | FR + EN, avec entreprise et dates |
| Fiche etudiant imprimable | PDF |
| Recu de moratoire | PDF |

### Phase 5 : Etats, Rapports + SMS
| Tache | Detail |
|---|---|
| Edition paiements par periode | Filtres date, lieu, type |
| Edition inscriptions par periode | Avec filtres |
| Recapitulatif encaissements | Groupes par type |
| Journal encaissements multi-exercices | Par utilisateur |
| Liste etudiants par specialite | Detaillee/non detaillee + stats |
| Liste solvables/insolvables | Par tranche (1 a 4) + calcul solde |
| Etat des recouvrements | Rapport complet avec % |
| Listes speciales | Boursiers, redoublants, demissionnaires, moratoire |
| Export Excel | Sur tous les etats |
| Informations recapitulatives | Dashboard avec totaux |
| Integration SMS | Envoi aux insolvables + SMS simples |

### Phase 6 : Tests + Deploiement + Formation
| Tache | Detail |
|---|---|
| Tests complets | Tests fonctionnels de tous les modules |
| Correction bugs | Ajustements |
| Deploiement XAMPP | Installation sur site chez EFPSA |
| Formation utilisateurs | Comptable, secretaire, admin |
| Documentation utilisateur | Guide simple |

---

## ESTIMATION DES COUTS

### Option A : Prix Global (Recommande)

| Phase | Description | Prix (FCFA) |
|---|---|---|
| Phase 1 | Base + Auth + Parametrage (11 CRUDs) | 400 000 |
| Phase 2 | Etudiants + Inscriptions | 500 000 |
| Phase 3 | Paiements + Finances | 700 000 |
| Phase 4 | Documents + Impressions (8 documents PDF) | 500 000 |
| Phase 5 | Etats, Rapports + SMS | 600 000 |
| Phase 6 | Tests + Deploiement + Formation | 300 000 |
| **TOTAL** | | **3 000 000 FCFA** |

### Option B : Prix avec Maintenance

| Element | Prix (FCFA) |
|---|---|
| Developpement complet | 3 000 000 |
| Maintenance annuelle (mises a jour, corrections, support) | 300 000 / an |
| **Total annee 1** | **3 300 000 FCFA** |

### Option C : Prix Reduit (si budget serre)

| Element | Prix (FCFA) |
|---|---|
| Phase 1 + 2 + 3 (fonctionnalites essentielles) | 1 600 000 |
| Phase 4 + 5 (rapports et impressions) livree apres | 1 100 000 |
| Phase 6 (deploiement + formation) | 300 000 |
| **Total** | **3 000 000 FCFA** |
| *Mais paiement etale en 2 fois* | *1 600 000 puis 1 400 000* |

---

## ECHEANCIER DE PAIEMENT PROPOSE

### Option recommandee (3 tranches)
| Etape | Montant (FCFA) | Quand |
|---|---|---|
| **Avance** (demarrage) | 1 000 000 (33%) | A la signature |
| **2eme tranche** (apres Phase 3) | 1 000 000 (33%) | Quand paiements fonctionnels |
| **Solde** (livraison finale) | 1 000 000 (34%) | A la livraison + formation |
| **Total** | **3 000 000 FCFA** | |

---

## PLANNING PREVISIONNEL

| Semaine | Phase | Livrable |
|---|---|---|
| S1-S2 | Phase 1 | Login + tous les parametrages fonctionnels |
| S3-S4 | Phase 2 | Gestion etudiants + inscriptions |
| S5-S7 | Phase 3 | Paiements, solvabilite, moratoires |
| S8-S9 | Phase 4 | Tous les documents PDF |
| S10-S11 | Phase 5 | Rapports, exports Excel, SMS |
| S12 | Phase 6 | Tests, deploiement, formation |
| **Total** | | **~3 mois** |

---

## CE QUI EST INCLUS

- Code source complet (propriete du client)
- Installation sur le serveur/PC de l'ecole (XAMPP)
- Formation des utilisateurs (1 journee)
- Support technique pendant 1 mois apres livraison
- Documentation utilisateur basique

## CE QUI N'EST PAS INCLUS

- Hebergement cloud (si souhaite plus tard)
- Achat de materiel (PC, imprimante)
- Maintenance au-dela du 1er mois (contrat separe)
- Ajout de nouveaux modules non prevus dans les specs
- Application mobile
- Nom de domaine / certificat SSL (si mise en ligne)

---

## AVANTAGES POUR LE CLIENT

1. **Application web moderne** vs ancien logiciel desktop vieillissant
2. **Accessible depuis plusieurs postes** (pas limite a 1 PC)
3. **Mises a jour faciles** a distance
4. **Interface moderne et intuitive**
5. **Export Excel** sur tous les rapports
6. **Pas de licence logicielle** a payer (open source stack)
7. **Evolutif** : possibilite d'ajouter des modules plus tard (notes, emploi du temps...)
