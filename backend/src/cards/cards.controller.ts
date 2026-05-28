import { Body, Controller, Post, Req, UnauthorizedException, UseGuards } from "@nestjs/common";
import { SessionGuard } from "../auth/session.guard";
import { ConfirmCardTransferDto } from "./dto/confirm-card-transfer.dto";
import { EnableCardDto } from "./dto/enable-card.dto";
import { CardsService } from "./cards.service";

type RequestWithUser = {
  userId?: string;
  userRole?: string;
};

@Controller("cards")
@UseGuards(SessionGuard)
export class CardsController {
  constructor(private readonly cardsService: CardsService) {}

  @Post("enable")
  enableCard(@Req() request: RequestWithUser, @Body() dto: EnableCardDto) {
    if (!request.userId) {
      throw new UnauthorizedException("No autenticado.");
    }

    return this.cardsService.enableCard(request.userId, dto, request.userRole === "ADMIN");
  }

  @Post("confirm-transfer")
  confirmTransfer(@Req() request: RequestWithUser, @Body() dto: ConfirmCardTransferDto) {
    if (!request.userId) {
      throw new UnauthorizedException("No autenticado.");
    }

    return this.cardsService.confirmCardTransfer(
      request.userId,
      dto,
      request.userRole === "ADMIN"
    );
  }
}
