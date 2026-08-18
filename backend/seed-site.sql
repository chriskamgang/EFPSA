-- Seed data for site content management tables
-- Run: /Applications/XAMPP/bin/mysql -u root efpsa_gps < seed-site.sql

-- =============================================
-- site_contents - Accueil page
-- =============================================
INSERT INTO site_contents (pageKey, sectionKey, contenu, type, updated_at) VALUES
('accueil', 'hero_title', 'Bienvenue a EFPSA', 'text', NOW()),
('accueil', 'hero_subtitle', 'Excellence, Formation, Performance', 'text', NOW()),
('accueil', 'hero_description', 'EFPSA est un etablissement d''enseignement superieur dedie a la formation professionnelle de qualite. Rejoignez-nous pour construire votre avenir.', 'text', NOW());

-- site_contents - A propos page
INSERT INTO site_contents (pageKey, sectionKey, contenu, type, updated_at) VALUES
('a-propos', 'mission', 'Notre mission est de former des professionnels competents et responsables, capables de repondre aux defis du monde moderne.', 'text', NOW()),
('a-propos', 'vision', 'Devenir un etablissement de reference en Afrique Centrale pour la formation professionnelle et l''excellence academique.', 'text', NOW()),
('a-propos', 'histoire', 'Fondee en 2010, EFPSA a su s''imposer comme un acteur majeur de l''enseignement superieur au Cameroun, formant des milliers de diplomes dans divers domaines.', 'text', NOW());

-- site_contents - Contact page
INSERT INTO site_contents (pageKey, sectionKey, contenu, type, updated_at) VALUES
('contact', 'adresse', 'Douala, Cameroun - Bonamoussadi, Face Lycee de Bonamoussadi', 'text', NOW()),
('contact', 'horaires', 'Lundi - Vendredi: 08h00 - 17h00 | Samedi: 08h00 - 12h00', 'text', NOW());

-- =============================================
-- site_articles
-- =============================================
INSERT INTO site_articles (titre, contenu, resume, imageUrl, categorie, publie, datePublication, created_at, updated_at) VALUES
('Rentree Academique 2026-2027', 'La rentree academique pour l''annee 2026-2027 est prevue pour le 15 septembre 2026. Tous les etudiants sont invites a completer leur inscription avant le 1er septembre. Les cours debuteront des le premier jour avec un programme enrichi et de nouvelles filieres.', 'Informations importantes sur la rentree academique 2026-2027.', NULL, 'actualite', 1, '2026-08-15 10:00:00', NOW(), NOW()),
('Resultats des examens du second semestre', 'Les resultats des examens du second semestre sont desormais disponibles. Les etudiants peuvent consulter leurs notes sur la plateforme en ligne ou se rendre au secretariat. Les reclamations sont ouvertes jusqu''au 30 aout 2026.', 'Consultez vos resultats du second semestre en ligne.', NULL, 'actualite', 1, '2026-08-10 09:00:00', NOW(), NOW()),
('Journee Portes Ouvertes 2026', 'EFPSA organise sa journee portes ouvertes le samedi 5 septembre 2026 de 9h a 16h. Venez decouvrir nos locaux, rencontrer nos enseignants et en savoir plus sur nos formations. Entree libre et gratuite pour tous.', 'Decouvrez EFPSA lors de notre journee portes ouvertes.', NULL, 'evenement', 1, '2026-08-20 08:00:00', NOW(), NOW()),
('Conference sur l''Entrepreneuriat', 'Une conference sur le theme "Entrepreneuriat et Innovation en Afrique" sera organisee le 25 septembre 2026 dans l''amphitheatre principal. Plusieurs entrepreneurs de renom partageront leurs experiences. Inscription obligatoire au secretariat.', 'Conference sur l''entrepreneuriat et l''innovation en Afrique.', NULL, 'evenement', 1, '2026-08-25 14:00:00', NOW(), NOW());

-- =============================================
-- site_team_members
-- =============================================
INSERT INTO site_team_members (nom, prenom, titre, bio, photoUrl, ordre, actif, created_at, updated_at) VALUES
('KAMGANG', 'Jean-Pierre', 'Directeur General', 'Fort de plus de 20 ans d''experience dans l''enseignement superieur, M. Kamgang dirige EFPSA avec une vision axee sur l''excellence et l''innovation pedagogique.', NULL, 1, 1, NOW(), NOW()),
('NDOMBA', 'Marie-Claire', 'Directeur Academique', 'Docteure en Sciences de l''Education, Mme Ndomba supervise l''ensemble des programmes academiques et veille a la qualite de l''enseignement dispense.', NULL, 2, 1, NOW(), NOW()),
('FOTSO', 'Emmanuel', 'Secretaire General', 'M. Fotso assure la gestion administrative quotidienne de l''etablissement et coordonne les services aux etudiants depuis plus de 10 ans.', NULL, 3, 1, NOW(), NOW());
