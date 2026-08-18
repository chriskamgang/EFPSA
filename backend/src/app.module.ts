import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import {
  Etablissement, AnneeAcademique, Region, Departement, Filiere,
  Specialite, Cycle, CycleSpecialite, TrancheScolarite, Banque,
  Examen, TypePaiement, EtatSante, MotifRabais, Utilisateur,
  Etudiant, Inscription, Paiement, BourseRabais, Moratoire,
  PaiementMoratoire, DossierReception, LettreRecommandation, SmsLog,
  SiteArticle, SiteGallery, SiteContent, SiteTeamMember,
} from './entities';
import { FilieresModule } from './modules/filieres/filieres.module';
import { SpecialitesModule } from './modules/specialites/specialites.module';
import { CyclesModule } from './modules/cycles/cycles.module';
import { CyclesSpecialitesModule } from './modules/cycles-specialites/cycles-specialites.module';
import { TranchesScolariteModule } from './modules/tranches-scolarite/tranches-scolarite.module';
import { BanquesModule } from './modules/banques/banques.module';
import { RegionsModule } from './modules/regions/regions.module';
import { DepartementsModule } from './modules/departements/departements.module';
import { ExamensModule } from './modules/examens/examens.module';
import { TypesPaiementModule } from './modules/types-paiement/types-paiement.module';
import { EtatsSanteModule } from './modules/etats-sante/etats-sante.module';
import { MotifsRabaisModule } from './modules/motifs-rabais/motifs-rabais.module';
import { AnneesAcademiquesModule } from './modules/annees-academiques/annees-academiques.module';
import { UtilisateursModule } from './modules/utilisateurs/utilisateurs.module';
import { EtablissementsModule } from './modules/etablissements/etablissements.module';
import { EtudiantsModule } from './modules/etudiants/etudiants.module';
import { InscriptionsModule } from './modules/inscriptions/inscriptions.module';
import { PaiementsModule } from './modules/paiements/paiements.module';
import { BourseRabaisModule } from './modules/bourses-rabais/bourses-rabais.module';
import { MoratoiresModule } from './modules/moratoires/moratoires.module';
import { PaiementsMoratoireModule } from './modules/paiements-moratoire/paiements-moratoire.module';
import { DossiersReceptionModule } from './modules/dossiers-reception/dossiers-reception.module';
import { LettresRecommandationModule } from './modules/lettres-recommandation/lettres-recommandation.module';
import { SmsModule } from './modules/sms/sms.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { SiteContentModule } from './modules/site-content/site-content.module';
import { SiteArticlesModule } from './modules/site-articles/site-articles.module';
import { SiteGalleryModule } from './modules/site-gallery/site-gallery.module';
import { SiteTeamModule } from './modules/site-team/site-team.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: 'localhost',
      port: 3306,
      username: 'root',
      password: '',
      database: 'efpsa_gps',
      entities: [
        Etablissement, AnneeAcademique, Region, Departement, Filiere,
        Specialite, Cycle, CycleSpecialite, TrancheScolarite, Banque,
        Examen, TypePaiement, EtatSante, MotifRabais, Utilisateur,
        Etudiant, Inscription, Paiement, BourseRabais, Moratoire,
        PaiementMoratoire, DossierReception, LettreRecommandation, SmsLog,
        SiteArticle, SiteGallery, SiteContent, SiteTeamMember,
      ],
      synchronize: true,
    }),
    AuthModule,
    FilieresModule,
    SpecialitesModule,
    CyclesModule,
    CyclesSpecialitesModule,
    TranchesScolariteModule,
    BanquesModule,
    RegionsModule,
    DepartementsModule,
    ExamensModule,
    TypesPaiementModule,
    EtatsSanteModule,
    MotifsRabaisModule,
    AnneesAcademiquesModule,
    UtilisateursModule,
    EtablissementsModule,
    EtudiantsModule,
    InscriptionsModule,
    PaiementsModule,
    BourseRabaisModule,
    MoratoiresModule,
    PaiementsMoratoireModule,
    DossiersReceptionModule,
    LettresRecommandationModule,
    SmsModule,
    DashboardModule,
    SiteContentModule,
    SiteArticlesModule,
    SiteGalleryModule,
    SiteTeamModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
