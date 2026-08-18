import { IsString, IsArray, IsNotEmpty, IsOptional, IsEnum } from 'class-validator';
import { TypeSms } from '../../../entities/sms-log.entity';

export class SendSmsDto {
  @IsArray()
  @IsNotEmpty()
  mobiles: string[];

  @IsString()
  @IsNotEmpty()
  message: string;

  @IsEnum(TypeSms)
  @IsOptional()
  type?: TypeSms;

  @IsArray()
  @IsOptional()
  etudiantIds?: number[];
}
