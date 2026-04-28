import { Type } from "class-transformer";
import { IsNumber, IsOptional, IsPositive, IsString, MinLength } from "class-validator";

export class TransferDto {
  @IsString()
  @MinLength(3)
  sourceAccountNumber!: string;

  @IsString()
  @MinLength(3)
  destinationAccountNumber!: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  amount!: number;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  reference?: string;

  @IsOptional()
  @IsString()
  externalReference?: string;
}
