import { Controller, Get, Req, UnauthorizedException, UseGuards } from "@nestjs/common";
import { SessionGuard } from "../auth/session.guard";
import { AccountsService } from "./accounts.service";

type RequestWithUser = {
  userId?: string;
  userRole?: string;
};

@Controller("accounts")
@UseGuards(SessionGuard)
export class AccountsController {
  constructor(private readonly accountsService: AccountsService) {}

  @Get()
  findAll(@Req() request: RequestWithUser) {
    if (!request.userId) {
      throw new UnauthorizedException("No autenticado.");
    }
    return this.accountsService.findAll(request.userId, request.userRole === "ADMIN");
  }
}
