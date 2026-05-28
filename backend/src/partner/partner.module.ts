import { Module } from "@nestjs/common";
import { CardsModule } from "../cards/cards.module";
import { TransactionsModule } from "../transactions/transactions.module";
import { PartnerController } from "./partner.controller";
import { PartnerService } from "./partner.service";

@Module({
  imports: [TransactionsModule, CardsModule],
  controllers: [PartnerController],
  providers: [PartnerService]
})
export class PartnerModule {}
