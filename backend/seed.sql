-- ============================================
-- SEED DATA EFPSA GPS
-- ============================================

-- Etablissement
INSERT IGNORE INTO etablissements (code, nom, adresse, bp, ville, telephone1, email)
VALUES ('EFPSA', 'EFPSA - Ecole de Formation Professionnelle', 'Douala, Cameroun', 'BP 1234', 'Douala', '699000000', 'contact@efpsa.cm');

-- Annee Academique
INSERT IGNORE INTO annees_academiques (libelle, dateDebut, dateFin, estActive)
VALUES ('2025-2026', '2025-09-01', '2026-07-31', 1);

-- ============================================
-- REGIONS (2)
-- ============================================
INSERT IGNORE INTO regions (code, nom) VALUES
('LT', 'Littoral'),
('CE', 'Centre');

-- ============================================
-- DEPARTEMENTS (5) - lie a Region Littoral (id=1)
-- ============================================
INSERT IGNORE INTO departements (code, nom, region_id) VALUES
('WOU', 'Wouri', 1),
('SAN', 'Sanaga Maritime', 1),
('NKA', 'Nkam', 1),
('MFO', 'Mfoundi', 2),
('LEK', 'Lekie', 2);

-- ============================================
-- FILIERES (5)
-- ============================================
INSERT IGNORE INTO filieres (code, libelle, categorie, montantInscription) VALUES
('GI', 'Genie Informatique', 'INDUSTRIELLE', 500000),
('GC', 'Genie Civil', 'INDUSTRIELLE', 450000),
('CE', 'Comptabilite et Gestion des Entreprises', 'TERTIAIRE', 400000),
('SE', 'Secretariat de Direction', 'TERTIAIRE', 350000),
('EL', 'Electrotechnique', 'INDUSTRIELLE', 480000);

-- ============================================
-- SPECIALITES (5) - liees aux filieres, etablissement id=1, annee id=1
-- ============================================
INSERT IGNORE INTO specialites (code, libelle, filiere_id, etablissement_id, annee_academique_id) VALUES
('IDA', 'Informatique de Gestion / Developpement d''Applications', 1, 1, 1),
('RSI', 'Reseaux et Securite Informatique', 1, 1, 1),
('BTP', 'Batiments et Travaux Publics', 2, 1, 1),
('CGE', 'Comptabilite et Gestion des Entreprises', 3, 1, 1),
('SAD', 'Secretariat Bureautique et Communication', 4, 1, 1);

-- ============================================
-- CYCLES DE FORMATION (3)
-- ============================================
INSERT IGNORE INTO cycles (code, libelle, montantInscription) VALUES
('BTS', 'Brevet de Technicien Superieur', 50000),
('HND', 'Higher National Diploma', 50000),
('LIC', 'Licence Professionnelle', 75000);

-- ============================================
-- AFFECTATION CYCLES / SPECIALITES (cycle_specialite)
-- ============================================
INSERT IGNORE INTO cycles_specialites (specialiteId, cycleId, niveau, specialite_id, cycle_id) VALUES
(1, 1, 1, 1, 1),
(1, 1, 2, 1, 1),
(2, 1, 1, 2, 1),
(2, 1, 2, 2, 1),
(3, 1, 1, 3, 1),
(3, 1, 2, 3, 1),
(4, 2, 1, 4, 2),
(4, 2, 2, 4, 2),
(5, 2, 1, 5, 2),
(1, 3, 1, 1, 3),
(2, 3, 1, 2, 3);

-- ============================================
-- TRANCHES DE SCOLARITE (5)
-- ============================================
INSERT IGNORE INTO tranches_scolarite (code, libelle, niveau, periode, montant, dateEcheance, specialite_id, annee_academique_id) VALUES
('TR1-IDA', 'Tranche 1 - IDA', 1, 'COURS DU JOUR', 150000, '2025-11-30', 1, 1),
('TR2-IDA', 'Tranche 2 - IDA', 1, 'COURS DU JOUR', 150000, '2026-02-28', 1, 1),
('TR3-IDA', 'Tranche 3 - IDA', 1, 'COURS DU JOUR', 200000, '2026-05-31', 1, 1),
('TR1-RSI', 'Tranche 1 - RSI', 1, 'COURS DU JOUR', 150000, '2025-11-30', 2, 1),
('TR1-BTP', 'Tranche 1 - BTP', 1, 'COURS DU JOUR', 130000, '2025-11-30', 3, 1);

-- ============================================
-- BANQUES (2)
-- ============================================
INSERT IGNORE INTO banques (code, nom, telephone1, adresse) VALUES
('AF', 'Afriland First Bank', '233424242', 'Douala, Akwa'),
('SGC', 'Societe Generale Cameroun', '233434343', 'Douala, Bonanjo');

-- ============================================
-- EXAMENS (5)
-- ============================================
INSERT IGNORE INTO examens (code, libelle) VALUES
('BAC', 'Baccalaureat'),
('GCE-AL', 'GCE Advanced Level'),
('GCE-OL', 'GCE Ordinary Level'),
('PROB', 'Probatoire'),
('BTS-EX', 'Examen BTS');

-- ============================================
-- TYPES DE PAIEMENT (3)
-- ============================================
INSERT IGNORE INTO types_paiement (code, libelle, conditionne) VALUES
('SCOL', 'Scolarite', 1),
('INSC', 'Frais d''inscription', 0),
('DIV', 'Frais divers', 0);

-- ============================================
-- ETATS DE SANTE (4)
-- ============================================
INSERT IGNORE INTO etats_sante (code, libelle) VALUES
('BON', 'Bon etat de sante'),
('HAN', 'Handicap physique'),
('MAL', 'Maladie chronique'),
('AUT', 'Autre');

-- ============================================
-- MOTIFS DE RABAIS (4)
-- ============================================
INSERT IGNORE INTO motifs_rabais (code, libelle) VALUES
('BOURS', 'Boursier du gouvernement'),
('PERS', 'Personnel de l''etablissement'),
('HAND', 'Etudiant handicape'),
('MERIT', 'Merite academique');

SELECT 'Seed data inserted successfully!' AS result;
