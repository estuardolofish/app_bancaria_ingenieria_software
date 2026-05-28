import { Injectable, UnauthorizedException } from "@nestjs/common";
import { TransactionType } from "@prisma/client";
import { CardsService } from "../cards/cards.service";
import { PrismaService } from "../prisma/prisma.service";
import { TransactionsService } from "../transactions/transactions.service";
import { PartnerCardChargeDto } from "./dto/partner-card-charge.dto";
import { PartnerDepositDto } from "./dto/partner-deposit.dto";

@Injectable()
export class PartnerService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly transactionsService: TransactionsService,
    private readonly cardsService: CardsService
  ) {}

  private async validateApiKey(apiKey: string | undefined) {
    if (!apiKey) {
      throw new UnauthorizedException("x-api-key es requerido.");
    }

    const client = await this.prisma.apiClient.findUnique({
      where: { apiKey }
    });

    if (!client || !client.isActive) {
      throw new UnauthorizedException("API key inválida o inactiva.");
    }

    return client;
  }

  async createDeposit(apiKey: string | undefined, dto: PartnerDepositDto) {
    const client = await this.validateApiKey(apiKey);

    const account = await this.prisma.account.findUnique({
      where: { number: dto.accountNumber },
      select: { userId: true }
    });

    if (!account) {
      throw new UnauthorizedException("Cuenta destino inválida.");
    }

    return this.transactionsService.deposit(
      account.userId,
      {
        accountNumber: dto.accountNumber,
        amount: dto.amount,
        description: dto.description ?? `Depósito externo desde ${client.name}`,
        externalReference: dto.externalReference
      },
      true,
      TransactionType.API_DEPOSIT
    );
  }

  async createCardCharge(apiKey: string | undefined, dto: PartnerCardChargeDto) {
    const client = await this.validateApiKey(apiKey);

    return this.cardsService.confirmCardTransfer(
      "PARTNER_API",
      {
        holderName: dto.holderName,
        cardNumber: dto.cardNumber,
        expiryMonth: dto.expiryMonth,
        expiryYear: dto.expiryYear,
        cvc: dto.cvc,
        destinationAccountNumber: dto.destinationAccountNumber,
        amount: dto.amount,
        description: dto.description ?? `Cobro externo desde ${client.name}`,
        externalReference: dto.externalReference
      },
      true
    );
  }
}
