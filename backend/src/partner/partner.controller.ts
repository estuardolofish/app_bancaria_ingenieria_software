import { Body, Controller, Headers, Post } from "@nestjs/common";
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
}
