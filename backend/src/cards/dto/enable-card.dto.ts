import { Type } from "class-transformer";
import { IsInt, IsString, Max, Min, MinLength } from "class-validator";

export class EnableCardDto {
  @IsString()
  @MinLength(3)
  accountNumber!: string;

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
}
