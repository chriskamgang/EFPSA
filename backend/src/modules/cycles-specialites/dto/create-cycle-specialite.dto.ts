import { IsNumber, IsNotEmpty } from 'class-validator';

export class CreateCycleSpecialiteDto {
  @IsNumber()
  @IsNotEmpty()
  specialiteId: number;

  @IsNumber()
  @IsNotEmpty()
  niveau: number;

  @IsNumber()
  @IsNotEmpty()
  cycleId: number;
}
