import { Injectable, Logger } from '@nestjs/common';

export interface NexahSendResult {
  responsecode: number;
  responsedescription: string;
  responsemessage: string;
  sms?: Array<{
    messageid: string;
    smsclientid: string;
    mobileno: string;
    status: string;
    errorcode: string;
    errordescription: string;
  }>;
}

export interface NexahBalanceResult {
  accountexpdate: string;
  balanceexpdate: string;
  credit: number;
}

@Injectable()
export class NexahService {
  private readonly logger = new Logger(NexahService.name);
  private readonly baseUrl =
    'https://smsvas.com/bulk/public/index.php/api/v1';

  private get credentials() {
    return {
      user: process.env.NEXAH_USER || '',
      password: process.env.NEXAH_PASSWORD || '',
    };
  }

  private get senderId() {
    return process.env.NEXAH_SENDER_ID || 'EFPSA';
  }

  async sendSms(
    mobiles: string[],
    message: string,
  ): Promise<NexahSendResult> {
    const mobilesStr = mobiles
      .map((m) => m.replace(/\s+/g, '').replace(/^\+/, ''))
      .join(',');

    const payload = {
      user: this.credentials.user,
      password: this.credentials.password,
      senderid: this.senderId,
      sms: message,
      mobiles: mobilesStr,
    };

    this.logger.log(
      `Envoi SMS a ${mobiles.length} destinataire(s) via Nexah`,
    );

    try {
      const response = await fetch(`${this.baseUrl}/sendsms`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as NexahSendResult;
      this.logger.log(
        `Reponse Nexah: code=${data.responsecode} desc=${data.responsedescription}`,
      );
      return data;
    } catch (error) {
      this.logger.error('Erreur envoi SMS Nexah', error);
      return {
        responsecode: 0,
        responsedescription: 'error',
        responsemessage: `Erreur de connexion: ${error}`,
      };
    }
  }

  async getBalance(): Promise<NexahBalanceResult> {
    try {
      const response = await fetch(`${this.baseUrl}/smscredit`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(this.credentials),
      });
      return (await response.json()) as NexahBalanceResult;
    } catch (error) {
      this.logger.error('Erreur recuperation balance Nexah', error);
      return {
        accountexpdate: '',
        balanceexpdate: '',
        credit: 0,
      };
    }
  }
}
