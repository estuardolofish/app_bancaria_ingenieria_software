import { Body, Controller, Headers, Post } from "@nestjs/common";
import { PartnerCardChargeDto } from "./dto/partner-card-charge.dto";
import { PartnerDepositDto } from "./dto/partner-deposit.dto";
import { PartnerService } from "./partner.service";

@Controller("partner")
export class PartnerController {
  constructor(private readonly partnerService: PartnerService) {}

  @Post("deposits")
  createDeposit(
    @Headers("x-api-key") apiKey: string | undefined,
    @Body() dto: PartnerDepositDto
  ) {
    return this.partnerService.createDeposit(apiKey, dto);
  }

  @Post("card-charges")
  createCardCharge(
    @Headers("x-api-key") apiKey: string | undefined,
    @Body() dto: PartnerCardChargeDto
  ) {
    return this.partnerService.createCardCharge(apiKey, dto);
  }
}
