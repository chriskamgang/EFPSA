import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Etablissement } from '../entities/etablissement.entity';
import { AnneeAcademique } from '../entities/annee-academique.entity';
import { Utilisateur, RoleUtilisateur } from '../entities/utilisateur.entity';

async function seed() {
  const dataSource = new DataSource({
    type: 'mysql',
    host: 'localhost',
    port: 3306,
    username: 'root',
    password: '',
    database: 'efpsa_gps',
    entities: [__dirname + '/../entities/*.entity{.ts,.js}'],
    synchronize: true,
  });

  await dataSource.initialize();
  console.log('Connexion a la base de donnees etablie.');

  const etablissementRepo = dataSource.getRepository(Etablissement);
  const anneeRepo = dataSource.getRepository(AnneeAcademique);
  const utilisateurRepo = dataSource.getRepository(Utilisateur);

  // 1. Creer l'etablissement EFPSA DOUALA
  let etablissement = await etablissementRepo.findOne({
    where: { code: 'EFPSA-DLA' },
  });
  if (!etablissement) {
    etablissement = etablissementRepo.create({
      code: 'EFPSA-DLA',
      nom: 'EFPSA DOUALA',
      ville: 'Douala',
      email: 'contact@efpsa-douala.cm',
    });
    etablissement = await etablissementRepo.save(etablissement);
    console.log('Etablissement EFPSA DOUALA cree.');
  } else {
    console.log('Etablissement EFPSA DOUALA existe deja.');
  }

  // 2. Creer les annees academiques de 2015/2016 a 2025/2026
  for (let year = 2015; year <= 2025; year++) {
    const libelle = `${year}/${year + 1}`;
    const existing = await anneeRepo.findOne({ where: { libelle } });
    if (!existing) {
      const annee = anneeRepo.create({
        libelle,
        dateDebut: new Date(`${year}-09-01`),
        dateFin: new Date(`${year + 1}-07-31`),
        estActive: year === 2025, // 2025/2026 est active
      });
      await anneeRepo.save(annee);
      console.log(`Annee academique ${libelle} creee.${year === 2025 ? ' (active)' : ''}`);
    } else {
      console.log(`Annee academique ${libelle} existe deja.`);
    }
  }

  // 3. Creer l'utilisateur admin
  let admin = await utilisateurRepo.findOne({ where: { compte: 'admin' } });
  if (!admin) {
    const hashedPassword = await bcrypt.hash('admin123', 10);
    admin = utilisateurRepo.create({
      nom: 'Administrateur',
      prenom: 'EFPSA',
      compte: 'admin',
      motDePasse: hashedPassword,
      role: RoleUtilisateur.ADMIN,
      actif: true,
      etablissement: etablissement,
    });
    await utilisateurRepo.save(admin);
    console.log('Utilisateur admin cree (compte: admin, mot de passe: admin123).');
  } else {
    console.log('Utilisateur admin existe deja.');
  }

  await dataSource.destroy();
  console.log('Seed termine avec succes.');
}

seed().catch((error) => {
  console.error('Erreur lors du seed:', error);
  process.exit(1);
});
