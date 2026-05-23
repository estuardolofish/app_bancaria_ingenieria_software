import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Post,
  Req,
  UnauthorizedException,
  UseGuards
} from "@nestjs/common";
import { SessionGuard } from "../auth/session.guard";
import { DepositDto } from "./dto/deposit.dto";
import { TransferDto } from "./dto/transfer.dto";
import { WithdrawDto } from "./dto/withdraw.dto";
import { TransactionsService } from "./transactions.service";

type RequestWithUser = {
  userId?: string;
  userRole?: string;
};

@Controller("transactions")
@UseGuards(SessionGuard)
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @Get()
  listRecent(@Req() request: RequestWithUser) {
    if (!request.userId) {
      throw new UnauthorizedException("No autenticado.");
    }
    return this.transactionsService.listRecent(request.userId, request.userRole === "ADMIN");
  }

  @Post("deposit")
  deposit(@Req() request: RequestWithUser, @Body() dto: DepositDto) {
    if (!request.userId) {
      throw new UnauthorizedException("No autenticado.");
    }
    if (request.userRole !== "ADMIN") {
      throw new ForbiddenException("Solo administradores pueden registrar depósitos.");
    }
    return this.transactionsService.deposit(request.userId, dto, true);
  }

  @Post("withdraw")
  withdraw(@Req() request: RequestWithUser, @Body() dto: WithdrawDto) {
    if (!request.userId) {
      throw new UnauthorizedException("No autenticado.");
    }
    if (request.userRole !== "ADMIN") {
      throw new ForbiddenException("Solo administradores pueden registrar débitos.");
    }
    return this.transactionsService.withdraw(request.userId, dto, true);
  }

  @Post("transfer")
  transfer(@Req() request: RequestWithUser, @Body() dto: TransferDto) {
    if (!request.userId) {
      throw new UnauthorizedException("No autenticado.");
    }
    return this.transactionsService.transfer(request.userId, dto, request.userRole === "ADMIN");
  }
}
