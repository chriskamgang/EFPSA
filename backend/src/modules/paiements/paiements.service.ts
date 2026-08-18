import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Paiement, Etablissement } from '../../entities';
import { CreatePaiementDto } from './dto/create-paiement.dto';
import { UpdatePaiementDto } from './dto/update-paiement.dto';
import * as fs from 'fs';
import * as path from 'path';

const PAIEMENT_RELATIONS = {
  inscription: { etudiant: true },
  typePaiement: true,
  banque: true,
  utilisateurSaisie: true,
  utilisateurValidation: true,
  anneeAcademique: true,
  etudiant: true,
};

@Injectable()
export class PaiementsService {
  constructor(
    @InjectRepository(Paiement)
    private readonly paiementRepository: Repository<Paiement>,
    @InjectRepository(Etablissement)
    private readonly etablissementRepository: Repository<Etablissement>,
  ) {}

  findAll() {
    return this.paiementRepository.find({
      relations: PAIEMENT_RELATIONS,
    });
  }

  findByInscription(inscriptionId: number) {
    return this.paiementRepository.find({
      where: { inscription: { id: inscriptionId } },
      relations: PAIEMENT_RELATIONS,
    });
  }

  findByDate(date: string) {
    return this.paiementRepository.find({
      where: { datePaiement: new Date(date) as any },
      relations: PAIEMENT_RELATIONS,
    });
  }

  async findOne(id: number) {
    const paiement = await this.paiementRepository.findOne({
      where: { id },
      relations: PAIEMENT_RELATIONS,
    });
    if (!paiement) throw new NotFoundException(`Paiement #${id} non trouve`);
    return paiement;
  }

  create(dto: CreatePaiementDto, userId: number) {
    const paiement = this.paiementRepository.create({
      montant: dto.montant,
      datePaiement: new Date(),
      dateVersement: dto.dateVersement ? new Date(dto.dateVersement) : undefined,
      numeroRecu: dto.numeroRecu,
      observation: dto.observation,
      inscription: { id: dto.inscriptionId } as any,
      typePaiement: { id: dto.typePaiementId } as any,
      banque: dto.banqueId ? { id: dto.banqueId } as any : undefined,
      utilisateurSaisie: { id: userId } as any,
    });
    return this.paiementRepository.save(paiement);
  }

  async valider(id: number, userId: number) {
    await this.findOne(id);
    await this.paiementRepository.update(id, {
      valide: true,
      dateValidation: new Date(),
      utilisateurValidation: { id: userId } as any,
    });
    return this.findOne(id);
  }

  async invalider(id: number) {
    await this.findOne(id);
    await this.paiementRepository.update(id, {
      valide: false,
      dateValidation: undefined as any,
      utilisateurValidation: undefined as any,
    });
    return this.findOne(id);
  }

  async update(id: number, dto: UpdatePaiementDto) {
    await this.findOne(id);
    const updateData: any = { ...dto };
    if (dto.dateVersement) {
      updateData.dateVersement = new Date(dto.dateVersement);
    }
    if (dto.inscriptionId) {
      updateData.inscription = { id: dto.inscriptionId };
      delete updateData.inscriptionId;
    }
    if (dto.typePaiementId) {
      updateData.typePaiement = { id: dto.typePaiementId };
      delete updateData.typePaiementId;
    }
    if (dto.banqueId) {
      updateData.banque = { id: dto.banqueId };
      delete updateData.banqueId;
    }
    await this.paiementRepository.update(id, updateData);
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.paiementRepository.delete(id);
  }

  async generateReceipt(id: number) {
    const paiement = await this.paiementRepository.findOne({
      where: { id },
      relations: {
        inscription: {
          etudiant: true,
          specialite: true,
          cycle: true,
          anneeAcademique: true,
          paiements: { typePaiement: true, banque: true },
          boursesRabais: { motifRabais: true },
        },
        typePaiement: true,
        banque: true,
        utilisateurSaisie: true,
      },
    });
    if (!paiement) throw new NotFoundException(`Paiement #${id} non trouve`);

    // Load both etablissements for logos and names
    const etablissements = await this.etablissementRepository.find({ order: { id: 'ASC' } });
    const loadLogo = (url: string | undefined): string => {
      if (!url) return '';
      try {
        const logoPath = path.join(process.cwd(), url.replace(/^\//, ''));
        const logoBuffer = fs.readFileSync(logoPath);
        const ext = path.extname(logoPath).toLowerCase().replace('.', '');
        const mimeType = ext === 'svg' ? 'image/svg+xml' : `image/${ext === 'jpg' ? 'jpeg' : ext}`;
        return `data:${mimeType};base64,${logoBuffer.toString('base64')}`;
      } catch { return ''; }
    };
    const logoLeft = loadLogo(etablissements[0]?.logoUrl);   // IUEs/INSAM
    const logoRight = loadLogo(etablissements[1]?.logoUrl);  // EFPSA
    const schoolName = etablissements[0]?.nom || 'IUEs/INSAM';
    const schoolName2 = etablissements[1]?.nom || 'EFPSA';

    const inscription = paiement.inscription;
    const etudiant = inscription?.etudiant;
    const specialite = inscription?.specialite;
    const cycle = inscription?.cycle;
    const annee = inscription?.anneeAcademique;

    const formatAmount = (n: number) =>
      new Intl.NumberFormat('fr-FR').format(n);
    const formatDate = (d: Date | string) =>
      d ? new Date(d).toLocaleDateString('fr-FR') : 'N/A';
    const now = new Date();

    // All payments for this inscription
    const allPaiements = inscription?.paiements || [];
    const totalPaye = allPaiements.reduce((s, p) => s + (p.montant || 0), 0);
    const totalBourseRabais = (inscription?.boursesRabais || []).reduce(
      (s, br) => s + (br.montant || 0), 0,
    );
    const montantInscription = inscription?.montantInscription || 0;
    const resteAPayer = Math.max(0, montantInscription - totalPaye - totalBourseRabais);

    // Payment details rows
    let paymentRows = '';
    allPaiements.forEach((p, i) => {
      paymentRows += `
        <tr>
          <td>${i + 1}</td>
          <td>${p.banque?.nom || 'N/A'}</td>
          <td>${formatDate(p.dateVersement)}</td>
          <td>${formatDate(p.datePaiement)}</td>
          <td>${p.typePaiement?.libelle || '-'}</td>
          <td style="text-align:right">${formatAmount(p.montant || 0)}</td>
        </tr>`;
    });

    // Bourse/Rabais info
    let bourseInfo = '';
    if (totalBourseRabais > 0) {
      const motifs = (inscription?.boursesRabais || [])
        .map(br => `${br.motifRabais?.libelle || 'Rabais'}: ${formatAmount(br.montant)} FCFA`)
        .join(', ');
      bourseInfo = `<div><strong>Avantage :</strong> <span class="amount-highlight">${motifs}</span></div>`;
    }

    // Receipt content (one copy)
    const receiptContent = `
      <div class="receipt-copy" style="border-right: 2px dashed #000">
        <div class="copy-label">EXEMPLAIRE PARENTS</div>
        <div class="date-time">Genere le ${now.toLocaleDateString('fr-FR')} a ${now.toLocaleTimeString('fr-FR')}</div>
        <div class="header">
          <div style="display:flex;align-items:center;justify-content:center;gap:10px;">
            ${logoLeft ? `<img src="${logoLeft}" alt="Logo IUEs" style="max-height:50px;max-width:60px;object-fit:contain;">` : ''}
            <div style="flex:1;text-align:center;">
              <div class="school-name">${schoolName}</div>
              <div class="school-name" style="font-size:10px;">${schoolName2}</div>
            </div>
            ${logoRight ? `<img src="${logoRight}" alt="Logo EFPSA" style="max-height:50px;max-width:60px;object-fit:contain;">` : ''}
          </div>
          <div class="academic-year">Annee academique : ${annee?.libelle || 'N/A'}</div>
          <div class="receipt-title">RECU DE PAIEMENT - N° ${paiement.numeroRecu || paiement.id}</div>
        </div>
        <div class="student-info">
          <h4>Informations de l'Etudiant</h4>
          <div><strong>Matricule :</strong> ${etudiant?.matricule || 'N/A'}</div>
          <div><strong>Nom :</strong> ${etudiant?.nom || ''} ${etudiant?.prenom || ''}</div>
          <div><strong>Specialite :</strong> ${specialite?.libelle || 'N/A'} | <strong>Cycle :</strong> ${cycle?.libelle || 'N/A'} | <strong>Niveau :</strong> ${inscription?.niveau || ''}</div>
          <div><strong>Periode :</strong> ${inscription?.periode || 'N/A'}</div>
          <div><strong>Date validation :</strong> ${formatDate(paiement.datePaiement)}</div>
          <div><strong>Banque :</strong> ${paiement.banque?.nom || 'N/A'}</div>
          ${bourseInfo}
        </div>
        <div class="payment-details">
          <h4>Details du Paiement</h4>
          <table class="payment-table">
            <thead><tr><th>N°</th><th>Banque</th><th>Date versement</th><th>Date validation</th><th>Type</th><th>Montant (FCFA)</th></tr></thead>
            <tbody>${paymentRows}</tbody>
          </table>
        </div>
        <div class="recap-section">
          <h4>Recapitulatif</h4>
          <table class="recap-table">
            <thead><tr><th>Montant Inscription</th><th>Total Paye</th><th>Bourse/Rabais</th><th>Reste a Payer</th><th>Statut</th></tr></thead>
            <tbody>
              <tr>
                <td>${formatAmount(montantInscription)}</td>
                <td>${formatAmount(totalPaye)}</td>
                <td>${formatAmount(totalBourseRabais)}</td>
                <td style="font-weight:bold;color:${resteAPayer > 0 ? '#dc3545' : '#28a745'}">${formatAmount(resteAPayer)}</td>
                <td>${resteAPayer <= 0 ? '<span style="color:#28a745;font-weight:bold">SOLDE</span>' : '<span style="color:#dc3545;font-weight:bold">NON SOLDE</span>'}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="footer-info">
          <div><strong>N.B :</strong> Vos dossiers d'examen ne seront transmis qu'apres paiement de la totalite des frais de scolarite.</div>
          <div>Les frais d'inscription et d'etude de dossier ne sont pas remboursables, ni substituables.</div>
        </div>
        <div class="signature-section">
          <div>Valide par : ${paiement.utilisateurSaisie?.nom || 'Comptable'} ${paiement.utilisateurSaisie?.prenom || ''}</div>
          <div class="signature-line">Signature : _____________</div>
        </div>
      </div>`;

    // Full HTML with 2 copies side by side
    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Recu de Paiement - ${paiement.numeroRecu || paiement.id}</title>
  <style>
    @page { size: A4 landscape; margin: 0.5cm; }
    body { font-family: Arial, sans-serif; margin: 0; padding: 0; font-size: 12px; line-height: 1.2; color: #000; background: white; }
    .receipt-main-container { width: 100%; display: flex; flex-direction: row; gap: 3mm; justify-content: center; align-items: flex-start; }
    .receipt-copy { width: 140mm; min-height: 180mm; padding: 6px; border: 1px solid #000; background: white; position: relative; display: flex; flex-direction: column; box-sizing: border-box; float: left; }
    .copy-label { position: absolute; top: 1px; right: 2px; font-size: 8px; font-weight: bold; color: #666; background: #f0f0f0; padding: 1px 3px; border: 1px solid #ccc; }
    .date-time { position: absolute; top: 0; left: 0; font-size: 8px; color: #666; background: #f0f0f0; padding: 2px 3px; }
    .header { text-align: center; margin-bottom: 4px; border-bottom: 1px solid #000; padding-bottom: 3px; padding-top: 14px; }
    .school-name { font-size: 11px; font-weight: bold; margin-bottom: 2px; }
    .academic-year { font-size: 12px; margin-bottom: 2px; }
    .receipt-title { font-size: 14px; font-weight: bold; text-decoration: underline; margin: 3px 0; }
    .student-info { background: #f9f9f9; padding: 4px; border: 1px solid #ccc; margin-bottom: 8px; font-size: 10px; }
    .student-info h4 { margin: 0 0 4px 0; font-size: 12px; text-align: center; border-bottom: 1px solid #ccc; padding-bottom: 3px; }
    .student-info div { line-height: 1.4; }
    .student-info strong { min-width: 35px; font-size: 11px; }
    .payment-details { background: #fff; border: 1px solid #000; padding: 3px; margin-bottom: 4px; flex: 1; }
    .payment-details h4 { margin: 0 0 3px 0; font-size: 12px; text-align: center; background: #f0f0f0; padding: 2px; }
    .payment-table { width: 100%; border-collapse: collapse; font-size: 10px; }
    .payment-table th { background: #e0e0e0; padding: 3px; border: 1px solid #000; font-weight: bold; text-align: center; }
    .payment-table td { border: 1px solid #000; padding: 3px; text-align: center; }
    .recap-section { margin: 3px 0; }
    .recap-section h4 { font-size: 12px; margin-bottom: 3px; text-align: center; background: #f0f0f0; padding: 2px; }
    .recap-table { width: 100%; border-collapse: collapse; font-size: 10px; }
    .recap-table th { background: #e0e0e0; padding: 3px; border: 1px solid #000; font-weight: bold; text-align: center; }
    .recap-table td { border: 1px solid #000; padding: 3px; text-align: center; }
    .footer-info { margin-top: 3px; font-size: 9px; line-height: 1.2; text-align: justify; background: #f9f9f9; padding: 3px; border-left: 2px solid #000; }
    .footer-info > div { margin: 3px 0; }
    .signature-section { margin-top: 5px; text-align: right; font-size: 10px; background: #f0f0f0; padding: 4px; }
    .signature-line { margin-top: 3px; font-size: 10px; font-weight: bold; }
    .amount-highlight { background: #fff3cd; padding: 0 2px; border-radius: 2px; font-weight: bold; color: #856404; }
  </style>
</head>
<body>
  <div class="receipt-main-container">
    ${receiptContent}
    <div class="receipt-copy" style="border-left: 2px dashed #000;">
      <div class="copy-label">EXEMPLAIRE ECOLE</div>
      <div class="date-time">Genere le ${now.toLocaleDateString('fr-FR')} a ${now.toLocaleTimeString('fr-FR')}</div>
      <div class="header">
        <div class="school-name">EFPSA - ECOLE DE FORMATION PROFESSIONNELLE</div>
        <div class="academic-year">Annee academique : ${annee?.libelle || 'N/A'}</div>
        <div class="receipt-title">RECU DE PAIEMENT - N° ${paiement.numeroRecu || paiement.id}</div>
      </div>
      <div class="student-info">
        <h4>Informations de l'Etudiant</h4>
        <div><strong>Matricule :</strong> ${etudiant?.matricule || 'N/A'}</div>
        <div><strong>Nom :</strong> ${etudiant?.nom || ''} ${etudiant?.prenom || ''}</div>
        <div><strong>Specialite :</strong> ${specialite?.libelle || 'N/A'} | <strong>Cycle :</strong> ${cycle?.libelle || 'N/A'} | <strong>Niveau :</strong> ${inscription?.niveau || ''}</div>
        <div><strong>Periode :</strong> ${inscription?.periode || 'N/A'}</div>
        <div><strong>Date validation :</strong> ${formatDate(paiement.datePaiement)}</div>
        <div><strong>Banque :</strong> ${paiement.banque?.nom || 'N/A'}</div>
        ${bourseInfo}
      </div>
      <div class="payment-details">
        <h4>Details du Paiement</h4>
        <table class="payment-table">
          <thead><tr><th>N°</th><th>Banque</th><th>Date versement</th><th>Date validation</th><th>Type</th><th>Montant (FCFA)</th></tr></thead>
          <tbody>${paymentRows}</tbody>
        </table>
      </div>
      <div class="recap-section">
        <h4>Recapitulatif</h4>
        <table class="recap-table">
          <thead><tr><th>Montant Inscription</th><th>Total Paye</th><th>Bourse/Rabais</th><th>Reste a Payer</th><th>Statut</th></tr></thead>
          <tbody>
            <tr>
              <td>${formatAmount(montantInscription)}</td>
              <td>${formatAmount(totalPaye)}</td>
              <td>${formatAmount(totalBourseRabais)}</td>
              <td style="font-weight:bold;color:${resteAPayer > 0 ? '#dc3545' : '#28a745'}">${formatAmount(resteAPayer)}</td>
              <td>${resteAPayer <= 0 ? '<span style="color:#28a745;font-weight:bold">SOLDE</span>' : '<span style="color:#dc3545;font-weight:bold">NON SOLDE</span>'}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="footer-info">
        <div><strong>N.B :</strong> Vos dossiers d'examen ne seront transmis qu'apres paiement de la totalite des frais de scolarite.</div>
        <div>Les frais d'inscription et d'etude de dossier ne sont pas remboursables, ni substituables.</div>
      </div>
      <div class="signature-section">
        <div>Valide par : ${paiement.utilisateurSaisie?.nom || 'Comptable'} ${paiement.utilisateurSaisie?.prenom || ''}</div>
        <div class="signature-line">Signature : _____________</div>
      </div>
    </div>
  </div>
</body>
</html>`;

    return {
      html,
      paiement,
      filename: `Recu_${paiement.numeroRecu || paiement.id}.pdf`,
    };
  }
}
