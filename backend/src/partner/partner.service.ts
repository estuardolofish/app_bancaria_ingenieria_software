import { Injectable, UnauthorizedException } from "@nestjs/common";
import { TransactionType } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { TransactionsService } from "../transactions/transactions.service";
import { PartnerDepositDto } from "./dto/partner-deposit.dto";

@Injectable()
export class PartnerService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly transactionsService: TransactionsService
  ) {}

  async createDeposit(apiKey: string | undefined, dto: PartnerDepositDto) {
    if (!apiKey) {
      throw new UnauthorizedException("x-api-key es requerido.");
    }

    const client = await this.prisma.apiClient.findUnique({
      where: { apiKey }
    });

    if (!client || !client.isActive) {
      throw new UnauthorizedException("API key inválida o inactiva.");
    }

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
}
