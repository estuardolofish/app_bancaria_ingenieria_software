import { Type } from "class-transformer";
import { IsInt, IsNumber, IsOptional, IsPositive, IsString, Max, Min, MinLength } from "class-validator";

export class ConfirmCardTransferDto {
  @IsString()
  @MinLength(3)
  holderName!: string;

  @IsString()
  @MinLength(12)
  cardNumber!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  expiryMonth!: number;

  @Type(() => Number)
  @IsInt()
  @Min(2024)
  @Max(2100)
  expiryYear!: number;

  @IsString()
  @MinLength(3)
  cvc!: string;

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
