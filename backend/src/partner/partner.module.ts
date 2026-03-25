import { Module } from "@nestjs/common";
import { TransactionsModule } from "../transactions/transactions.module";
import { PartnerController } from "./partner.controller";
import { PartnerService } from "./partner.service";

@Module({
  imports: [TransactionsModule],
  controllers: [PartnerController],
  providers: [PartnerService]
})
export class PartnerModule {}
