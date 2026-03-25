import { Body, Controller, Get, Post } from "@nestjs/common";
import { DepositDto } from "./dto/deposit.dto";
import { TransferDto } from "./dto/transfer.dto";
import { WithdrawDto } from "./dto/withdraw.dto";
import { TransactionsService } from "./transactions.service";

@Controller("transactions")
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @Get()
  listRecent() {
    return this.transactionsService.listRecent();
  }

  @Post("deposit")
  deposit(@Body() dto: DepositDto) {
    return this.transactionsService.deposit(dto);
  }

  @Post("withdraw")
  withdraw(@Body() dto: WithdrawDto) {
    return this.transactionsService.withdraw(dto);
  }

  @Post("transfer")
  transfer(@Body() dto: TransferDto) {
    return this.transactionsService.transfer(dto);
  }
}
