# EFPSA - Schema de Base de Donnees (MySQL / XAMPP)

## Vue d'ensemble des tables (24 tables)

### Tables de parametrage (Structure)
- etablissements
- annees_academiques
- filieres
- specialites
- cycles
- cycles_specialites
- tranches_scolarite
- banques
- regions
- departements
- examens
- types_paiement
- etats_sante
- motifs_rabais

### Tables principales (Traitement)
- utilisateurs
- etudiants
- inscriptions
- paiements
- bourses_rabais
- moratoires
- paiements_moratoire
- dossiers_reception
- lettres_recommandation
- sms_logs

---

## SCRIPT SQL COMPLET (MySQL)

```sql
-- ============================================
-- EFPSA GPS - Base de donnees MySQL
-- Gestion Professionnelle de la Scolarite
-- ============================================

CREATE DATABASE IF NOT EXISTS efpsa_gps
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE efpsa_gps;

-- ============================================
-- TABLES DE PARAMETRAGE
-- ============================================

-- 1. Etablissements
CREATE TABLE etablissements (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(20) NOT NULL UNIQUE,
    nom VARCHAR(200) NOT NULL,
    adresse VARCHAR(300),
    bp VARCHAR(50),
    ville VARCHAR(100),
    telephone1 VARCHAR(20),
    telephone2 VARCHAR(20),
    fax VARCHAR(20),
    email VARCHAR(100),
    logo_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Annees academiques
CREATE TABLE annees_academiques (
    id INT AUTO_INCREMENT PRIMARY KEY,
    libelle VARCHAR(20) NOT NULL UNIQUE, -- ex: "2025/2026"
    date_debut DATE,
    date_fin DATE,
    est_active TINYINT(1) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 3. Regions
CREATE TABLE regions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(10) NOT NULL UNIQUE,
    nom VARCHAR(100) NOT NULL
) ENGINE=InnoDB;

-- 4. Departements
CREATE TABLE departements (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(20) NOT NULL UNIQUE,
    nom VARCHAR(100) NOT NULL,
    region_id INT,
    FOREIGN KEY (region_id) REFERENCES regions(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 5. Filieres
CREATE TABLE filieres (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(20) NOT NULL UNIQUE,
    libelle VARCHAR(200) NOT NULL,
    categorie VARCHAR(50) NOT NULL, -- "Sante", "IDUS"
    montant_inscription INT DEFAULT 0, -- en FCFA
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 6. Specialites
CREATE TABLE specialites (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(20) NOT NULL UNIQUE,
    libelle VARCHAR(200) NOT NULL,
    filiere_id INT,
    etablissement_id INT,
    annee_academique_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (filiere_id) REFERENCES filieres(id) ON DELETE SET NULL,
    FOREIGN KEY (etablissement_id) REFERENCES etablissements(id) ON DELETE SET NULL,
    FOREIGN KEY (annee_academique_id) REFERENCES annees_academiques(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 7. Cycles
CREATE TABLE cycles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(20) NOT NULL UNIQUE,
    libelle VARCHAR(100) NOT NULL,
    montant_inscription INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 8. Affectation cycles aux specialites
CREATE TABLE cycles_specialites (
    id INT AUTO_INCREMENT PRIMARY KEY,
    specialite_id INT NOT NULL,
    niveau INT NOT NULL, -- 1, 2, 3
    cycle_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_cycle_spec (specialite_id, niveau, cycle_id),
    FOREIGN KEY (specialite_id) REFERENCES specialites(id) ON DELETE CASCADE,
    FOREIGN KEY (cycle_id) REFERENCES cycles(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 9. Tranches de scolarite
CREATE TABLE tranches_scolarite (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(20),
    libelle VARCHAR(100) NOT NULL, -- "TRANCHE SCOLARITE 1"
    specialite_id INT,
    niveau INT NOT NULL,
    periode VARCHAR(20) NOT NULL, -- "FI", "COURS DU JOUR"
    montant INT NOT NULL, -- en FCFA
    date_echeance DATE,
    annee_academique_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (specialite_id) REFERENCES specialites(id) ON DELETE CASCADE,
    FOREIGN KEY (annee_academique_id) REFERENCES annees_academiques(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 10. Banques
CREATE TABLE banques (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(20) NOT NULL UNIQUE,
    nom VARCHAR(200) NOT NULL,
    telephone1 VARCHAR(20),
    telephone2 VARCHAR(20),
    adresse VARCHAR(300),
    email VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 11. Examens (diplomes d'entree)
CREATE TABLE examens (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(20) NOT NULL UNIQUE,
    libelle VARCHAR(200) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 12. Types de paiement
CREATE TABLE types_paiement (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(20) NOT NULL UNIQUE,
    libelle VARCHAR(200) NOT NULL,
    conditionne TINYINT(1) DEFAULT 0, -- sous condition ou non
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 13. Etats de sante
CREATE TABLE etats_sante (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(20) NOT NULL UNIQUE,
    libelle VARCHAR(200) NOT NULL
) ENGINE=InnoDB;

-- 14. Motifs de rabais
CREATE TABLE motifs_rabais (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(20) NOT NULL UNIQUE,
    libelle VARCHAR(200) NOT NULL
) ENGINE=InnoDB;

-- ============================================
-- TABLES PRINCIPALES
-- ============================================

-- 15. Utilisateurs
CREATE TABLE utilisateurs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    compte VARCHAR(50) NOT NULL UNIQUE,
    mot_de_passe VARCHAR(255) NOT NULL, -- hash bcrypt
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100),
    role ENUM('admin', 'comptable', 'secretaire', 'consultation') NOT NULL,
    actif TINYINT(1) DEFAULT 1,
    etablissement_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (etablissement_id) REFERENCES etablissements(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 16. Etudiants
CREATE TABLE etudiants (
    id INT AUTO_INCREMENT PRIMARY KEY,
    matricule VARCHAR(20) NOT NULL UNIQUE, -- ex: "25A073"
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    sexe ENUM('MASCULIN', 'FEMININ') NOT NULL,
    date_naissance DATE,
    lieu_naissance VARCHAR(100),
    region_origine_id INT,
    departement_origine_id INT,
    domicile VARCHAR(200),
    telephone VARCHAR(20),
    langue_vivante VARCHAR(50),
    pays VARCHAR(50) DEFAULT 'CAMEROUN',
    email VARCHAR(100),
    activite_professionnelle TINYINT(1) DEFAULT 0,
    entreprise VARCHAR(200),
    examen_id INT, -- diplome d'entree
    mention VARCHAR(50),
    numero_diplome VARCHAR(50),
    session VARCHAR(20),
    dernier_etablissement VARCHAR(200),
    annee_obtention_diplome VARCHAR(10),
    etat_sante_id INT,
    -- Parents
    nom_pere VARCHAR(100),
    tel_pere VARCHAR(20),
    nom_mere VARCHAR(100),
    tel_mere VARCHAR(20),
    nom_personne_contact VARCHAR(100),
    tel_personne_contact VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (region_origine_id) REFERENCES regions(id) ON DELETE SET NULL,
    FOREIGN KEY (departement_origine_id) REFERENCES departements(id) ON DELETE SET NULL,
    FOREIGN KEY (examen_id) REFERENCES examens(id) ON DELETE SET NULL,
    FOREIGN KEY (etat_sante_id) REFERENCES etats_sante(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 17. Inscriptions
CREATE TABLE inscriptions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    etudiant_id INT NOT NULL,
    annee_academique_id INT NOT NULL,
    specialite_id INT NOT NULL,
    cycle_id INT,
    niveau INT NOT NULL,
    periode VARCHAR(20) NOT NULL, -- "FI", "COURS DU JOUR"
    boursier TINYINT(1) DEFAULT 0,
    redoublant TINYINT(1) DEFAULT 0,
    demission TINYINT(1) DEFAULT 0,
    moratoire TINYINT(1) DEFAULT 0,
    montant_inscription INT DEFAULT 0,
    date_inscription DATE,
    date_validation DATE,
    lieu_depot VARCHAR(100),
    banque_id INT,
    date_versement DATE,
    numero_recu VARCHAR(50),
    validee TINYINT(1) DEFAULT 0,
    utilisateur_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_inscription (etudiant_id, annee_academique_id, specialite_id, niveau),
    FOREIGN KEY (etudiant_id) REFERENCES etudiants(id) ON DELETE CASCADE,
    FOREIGN KEY (annee_academique_id) REFERENCES annees_academiques(id) ON DELETE RESTRICT,
    FOREIGN KEY (specialite_id) REFERENCES specialites(id) ON DELETE RESTRICT,
    FOREIGN KEY (cycle_id) REFERENCES cycles(id) ON DELETE SET NULL,
    FOREIGN KEY (banque_id) REFERENCES banques(id) ON DELETE SET NULL,
    FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 18. Paiements
CREATE TABLE paiements (
    id INT AUTO_INCREMENT PRIMARY KEY,
    numero INT, -- numero sequentiel
    etudiant_id INT NOT NULL,
    inscription_id INT,
    type_paiement_id INT NOT NULL,
    montant INT NOT NULL, -- en FCFA
    date_paiement DATE NOT NULL,
    date_mise_en_ligne TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    date_validation DATETIME,
    valide TINYINT(1) DEFAULT 1,
    lieu_depot VARCHAR(100),
    banque_id INT,
    date_versement DATE,
    numero_recu VARCHAR(50),
    observation TEXT,
    rembourse TINYINT(1) DEFAULT 0,
    utilisateur_id INT, -- qui a saisi
    utilisateur_validation_id INT, -- qui a valide
    annee_academique_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (etudiant_id) REFERENCES etudiants(id) ON DELETE CASCADE,
    FOREIGN KEY (inscription_id) REFERENCES inscriptions(id) ON DELETE SET NULL,
    FOREIGN KEY (type_paiement_id) REFERENCES types_paiement(id) ON DELETE RESTRICT,
    FOREIGN KEY (banque_id) REFERENCES banques(id) ON DELETE SET NULL,
    FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id) ON DELETE SET NULL,
    FOREIGN KEY (utilisateur_validation_id) REFERENCES utilisateurs(id) ON DELETE SET NULL,
    FOREIGN KEY (annee_academique_id) REFERENCES annees_academiques(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 19. Bourses et rabais
CREATE TABLE bourses_rabais (
    id INT AUTO_INCREMENT PRIMARY KEY,
    inscription_id INT NOT NULL,
    type ENUM('BOURSE', 'RABAIS') NOT NULL,
    montant INT NOT NULL,
    motif_rabais_id INT, -- si type = RABAIS
    observation TEXT,
    utilisateur_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (inscription_id) REFERENCES inscriptions(id) ON DELETE CASCADE,
    FOREIGN KEY (motif_rabais_id) REFERENCES motifs_rabais(id) ON DELETE SET NULL,
    FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 20. Moratoires
CREATE TABLE moratoires (
    id INT AUTO_INCREMENT PRIMARY KEY,
    inscription_id INT NOT NULL,
    montant_total INT NOT NULL,
    date_echeance DATE,
    etat ENUM('EN_COURS', 'SOLDE', 'ECHU') DEFAULT 'EN_COURS',
    utilisateur_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (inscription_id) REFERENCES inscriptions(id) ON DELETE CASCADE,
    FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 21. Paiements de moratoire
CREATE TABLE paiements_moratoire (
    id INT AUTO_INCREMENT PRIMARY KEY,
    moratoire_id INT NOT NULL,
    montant INT NOT NULL,
    date_paiement DATE NOT NULL,
    banque_id INT,
    numero_recu VARCHAR(50),
    utilisateur_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (moratoire_id) REFERENCES moratoires(id) ON DELETE CASCADE,
    FOREIGN KEY (banque_id) REFERENCES banques(id) ON DELETE SET NULL,
    FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 22. Reception des dossiers
CREATE TABLE dossiers_reception (
    id INT AUTO_INCREMENT PRIMARY KEY,
    inscription_id INT NOT NULL,
    bts_minesup TINYINT(1) DEFAULT 0,
    acte_naissance TINYINT(1) DEFAULT 0,
    bac_gce TINYINT(1) DEFAULT 0,
    probation TINYINT(1) DEFAULT 0,
    cni TINYINT(1) DEFAULT 0,
    utilisateur_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (inscription_id) REFERENCES inscriptions(id) ON DELETE CASCADE,
    FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 23. Lettres de recommandation
CREATE TABLE lettres_recommandation (
    id INT AUTO_INCREMENT PRIMARY KEY,
    inscription_id INT NOT NULL,
    date_debut DATE NOT NULL,
    date_fin DATE NOT NULL,
    entreprise VARCHAR(200),
    langue ENUM('FR', 'EN') DEFAULT 'FR',
    utilisateur_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (inscription_id) REFERENCES inscriptions(id) ON DELETE CASCADE,
    FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 24. Logs SMS
CREATE TABLE sms_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    etudiant_id INT NOT NULL,
    telephone VARCHAR(20) NOT NULL,
    message TEXT NOT NULL,
    type ENUM('INSOLVABLE', 'SIMPLE') NOT NULL,
    statut VARCHAR(20) DEFAULT 'ENVOYE',
    utilisateur_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (etudiant_id) REFERENCES etudiants(id) ON DELETE CASCADE,
    FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ============================================
-- INDEX POUR LA PERFORMANCE
-- ============================================

-- Recherche etudiants
CREATE INDEX idx_etudiants_nom ON etudiants(nom);
CREATE INDEX idx_etudiants_nom_prenom ON etudiants(nom, prenom);

-- Paiements
CREATE INDEX idx_paiements_etudiant ON paiements(etudiant_id);
CREATE INDEX idx_paiements_date ON paiements(date_paiement);
CREATE INDEX idx_paiements_annee ON paiements(annee_academique_id);
CREATE INDEX idx_paiements_type ON paiements(type_paiement_id);
CREATE INDEX idx_paiements_valide ON paiements(valide);
CREATE INDEX idx_paiements_inscription ON paiements(inscription_id);

-- Inscriptions
CREATE INDEX idx_inscriptions_etudiant ON inscriptions(etudiant_id);
CREATE INDEX idx_inscriptions_annee ON inscriptions(annee_academique_id);
CREATE INDEX idx_inscriptions_specialite ON inscriptions(specialite_id);

-- Moratoires
CREATE INDEX idx_moratoires_inscription ON moratoires(inscription_id);
CREATE INDEX idx_moratoires_etat ON moratoires(etat);

-- Tranches
CREATE INDEX idx_tranches_specialite ON tranches_scolarite(specialite_id);
CREATE INDEX idx_tranches_annee ON tranches_scolarite(annee_academique_id);

-- ============================================
-- VUE : SITUATION FINANCIERE ETUDIANT
-- ============================================

CREATE VIEW vue_situation_financiere AS
SELECT
    e.matricule,
    e.nom,
    e.prenom,
    i.id AS inscription_id,
    aa.libelle AS annee_academique,
    s.code AS code_specialite,
    s.libelle AS specialite,
    i.niveau,
    i.periode,
    i.redoublant,
    i.demission,
    i.moratoire,
    IFNULL((SELECT SUM(ts.montant) FROM tranches_scolarite ts
            WHERE ts.specialite_id = i.specialite_id
            AND ts.niveau = i.niveau
            AND ts.periode = i.periode
            AND ts.annee_academique_id = i.annee_academique_id), 0) AS montant_a_payer,
    IFNULL((SELECT SUM(p.montant) FROM paiements p
            WHERE p.inscription_id = i.id
            AND p.valide = 1
            AND p.rembourse = 0), 0) AS montant_paye,
    IFNULL((SELECT SUM(br.montant) FROM bourses_rabais br
            WHERE br.inscription_id = i.id AND br.type = 'BOURSE'), 0) AS bourse,
    IFNULL((SELECT SUM(br.montant) FROM bourses_rabais br
            WHERE br.inscription_id = i.id AND br.type = 'RABAIS'), 0) AS rabais
FROM etudiants e
JOIN inscriptions i ON e.id = i.etudiant_id
JOIN annees_academiques aa ON i.annee_academique_id = aa.id
JOIN specialites s ON i.specialite_id = s.id;

-- ============================================
-- DONNEES INITIALES
-- ============================================

-- Etablissement EFPSA
INSERT INTO etablissements (code, nom, adresse, bp, ville, telephone1, telephone2, fax)
VALUES ('EFPSA', 'EFPSA DOUALA', 'NDOGBATI', '4100', 'Douala', '696658181', '678469658', 'NDOGBATI');

-- Annees academiques
INSERT INTO annees_academiques (libelle, est_active) VALUES
('2015/2016', 0), ('2016/2017', 0), ('2017/2018', 0), ('2018/2019', 0),
('2019/2020', 0), ('2020/2021', 0), ('2021/2022', 0), ('2022/2023', 0),
('2023/2024', 0), ('2024/2025', 0), ('2025/2026', 1);

-- Compte admin par defaut (mot de passe: admin123 -- A CHANGER)
INSERT INTO utilisateurs (compte, mot_de_passe, nom, prenom, role, etablissement_id)
VALUES ('admin', '$2b$10$placeholder_hash_a_remplacer', 'ADMINISTRATEUR', 'Systeme', 'admin', 1);
```

---

## DIAGRAMME RELATIONNEL

```
etablissements ──┐
                 ├──> specialites ──> cycles_specialites <── cycles
filieres ────────┘        │                                    │
                          ├──> tranches_scolarite              │
annees_academiques ───────┤                                    │
                          │                                    │
regions ──> departements  │                                    │
                          │                                    │
examens ──┐               │                                    │
          ├──> etudiants ──> inscriptions <────────────────────┘
etats_sante┘       │            │
                   │            ├──> paiements <── types_paiement
                   │            ├──> bourses_rabais <── motifs_rabais
                   │            ├──> moratoires ──> paiements_moratoire
                   │            ├──> dossiers_reception
                   │            └──> lettres_recommandation
                   │
                   └──> sms_logs

banques ──> inscriptions, paiements, paiements_moratoire
utilisateurs ──> (toutes les tables pour tracabilite)
```

---

## NOTES TECHNIQUES

1. **Moteur** : InnoDB (support des transactions et cles etrangeres)
2. **Charset** : utf8mb4 (support accents et caracteres speciaux)
3. **Montants** : INT en FCFA (pas de centimes)
4. **Booleans** : TINYINT(1) (0 = false, 1 = true)
5. **Enums** : Utilises pour les champs a valeurs fixes (role, sexe, type bourse/rabais, etat moratoire, langue)
6. **Mot de passe** : Hash bcrypt, jamais en clair
7. **ON DELETE** : CASCADE pour les donnees dependantes, SET NULL pour les references optionnelles, RESTRICT pour les donnees critiques
8. **Matricule** : Format "25A073" (annee + lettre + numero sequentiel)
9. **XAMPP** : Accessible via phpMyAdmin sur http://localhost/phpmyadmin
