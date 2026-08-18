import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { SmsService } from './sms.service';
import { SendSmsDto } from './dto/send-sms.dto';
import { TypeSms } from '../../entities/sms-log.entity';

@Controller('sms')
@UseGuards(JwtAuthGuard)
export class SmsController {
  constructor(private readonly smsService: SmsService) {}

  @Post('send')
  send(@Body() dto: SendSmsDto, @CurrentUser() user: any) {
    return this.smsService.sendSms(dto, user.id);
  }

  @Get('balance')
  getBalance() {
    return this.smsService.getBalance();
  }

  @Get('logs')
  getLogs(@Query('type') type?: string) {
    if (type && Object.values(TypeSms).includes(type as TypeSms)) {
      return this.smsService.findByType(type as TypeSms);
    }
    return this.smsService.findAll();
  }
}
