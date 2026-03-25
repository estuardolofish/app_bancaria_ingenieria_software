import { Type } from "class-transformer";
import { IsNumber, IsOptional, IsPositive, IsString, MinLength } from "class-validator";

export class PartnerDepositDto {
  @IsString()
  @MinLength(3)
  accountNumber!: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  amount!: number;

  @IsString()
  @MinLength(3)
  externalReference!: string;

  @IsOptional()
  @IsString()
  description?: string;
}
