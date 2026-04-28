import { Module } from "@nestjs/common";
import { TransactionStatusController } from "./transaction-status.controller";
import { TransactionsController } from "./transactions.controller";
import { TransactionsService } from "./transactions.service";

@Module({
  controllers: [TransactionsController, TransactionStatusController],
  providers: [TransactionsService],
  exports: [TransactionsService]
})
export class TransactionsModule {}
