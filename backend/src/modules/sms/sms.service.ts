import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SmsLog, TypeSms } from '../../entities/sms-log.entity';
import { NexahService } from './nexah.service';
import { SendSmsDto } from './dto/send-sms.dto';

@Injectable()
export class SmsService {
  private readonly logger = new Logger(SmsService.name);

  constructor(
    @InjectRepository(SmsLog)
    private readonly smsLogRepository: Repository<SmsLog>,
    private readonly nexahService: NexahService,
  ) {}

  async sendSms(dto: SendSmsDto, userId: number) {
    const type = dto.type || TypeSms.SIMPLE;
    const result = await this.nexahService.sendSms(dto.mobiles, dto.message);

    const logs: SmsLog[] = [];
    for (let i = 0; i < dto.mobiles.length; i++) {
      const smsDetail = result.sms?.[i];
      const statut =
        smsDetail?.status === 'SENT' || result.responsecode === 0
          ? 'ENVOYE'
          : 'ECHEC';

      const log = this.smsLogRepository.create({
        telephone: dto.mobiles[i],
        message: dto.message,
        type,
        statut,
        etudiant: dto.etudiantIds?.[i]
          ? ({ id: dto.etudiantIds[i] } as any)
          : undefined,
        utilisateur: { id: userId } as any,
      });
      logs.push(log);
    }

    await this.smsLogRepository.save(logs);

    return {
      nexahResponse: result,
      logsCount: logs.length,
    };
  }

  async getBalance() {
    return this.nexahService.getBalance();
  }

  findAll() {
    return this.smsLogRepository.find({
      relations: { etudiant: true, utilisateur: true },
      order: { createdAt: 'DESC' },
      take: 500,
    });
  }

  findByType(type: TypeSms) {
    return this.smsLogRepository.find({
      where: { type },
      relations: { etudiant: true, utilisateur: true },
      order: { createdAt: 'DESC' },
      take: 500,
    });
  }
}
