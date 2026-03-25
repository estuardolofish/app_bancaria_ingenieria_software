import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma, TransactionType } from "@prisma/client";
import { serializeTransaction } from "../common/serializers/transaction.serializer";
import { toMoney } from "../common/utils/money";
import { PrismaService } from "../prisma/prisma.service";
import { DepositDto } from "./dto/deposit.dto";
import { TransferDto } from "./dto/transfer.dto";
import { WithdrawDto } from "./dto/withdraw.dto";

@Injectable()
export class TransactionsService {
  constructor(private readonly prisma: PrismaService) {}

  private async getAccountByNumber(accountNumber: string, tx: Prisma.TransactionClient = this.prisma) {
    const account = await tx.account.findUnique({
      where: { number: accountNumber }
    });

    if (!account) {
      throw new NotFoundException(`La cuenta ${accountNumber} no existe.`);
    }

    return account;
  }

  async listRecent() {
    const transactions = await this.prisma.transaction.findMany({
      orderBy: {
        createdAt: "desc"
      },
      take: 20
    });

    return transactions.map((transaction) => serializeTransaction(transaction));
  }

  async deposit(data: DepositDto, type: TransactionType = TransactionType.DEPOSIT, externalReference?: string) {
    return this.prisma.$transaction(async (tx) => {
      const account = await this.getAccountByNumber(data.accountNumber, tx);
      const nextBalance = Number(account.balance) + data.amount;

      await tx.account.update({
        where: { id: account.id },
        data: {
          balance: toMoney(nextBalance)
        }
      });

      const transaction = await tx.transaction.create({
        data: {
          type,
          amount: toMoney(data.amount),
          description: data.description,
          reference: data.reference,
          externalReference,
          accountId: account.id
        }
      });

      return serializeTransaction(transaction);
    });
  }

  async withdraw(data: WithdrawDto) {
    return this.prisma.$transaction(async (tx) => {
      const account = await this.getAccountByNumber(data.accountNumber, tx);
      const currentBalance = Number(account.balance);

      if (currentBalance < data.amount) {
        throw new BadRequestException("Saldo insuficiente para realizar el débito.");
      }

      const nextBalance = currentBalance - data.amount;

      await tx.account.update({
        where: { id: account.id },
        data: {
          balance: toMoney(nextBalance)
        }
      });

      const transaction = await tx.transaction.create({
        data: {
          type: TransactionType.WITHDRAWAL,
          amount: toMoney(data.amount),
          description: data.description,
          reference: data.reference,
          accountId: account.id
        }
      });

      return serializeTransaction(transaction);
    });
  }

  async transfer(data: TransferDto) {
    if (data.sourceAccountNumber === data.destinationAccountNumber) {
      throw new BadRequestException("La cuenta origen y destino no pueden ser iguales.");
    }

    return this.prisma.$transaction(async (tx) => {
      const source = await this.getAccountByNumber(data.sourceAccountNumber, tx);
      const destination = await this.getAccountByNumber(data.destinationAccountNumber, tx);

      if (Number(source.balance) < data.amount) {
        throw new BadRequestException("La cuenta origen no tiene saldo suficiente.");
      }

      await tx.account.update({
        where: { id: source.id },
        data: {
          balance: toMoney(Number(source.balance) - data.amount)
        }
      });

      await tx.account.update({
        where: { id: destination.id },
        data: {
          balance: toMoney(Number(destination.balance) + data.amount)
        }
      });

      const outgoing = await tx.transaction.create({
        data: {
          type: TransactionType.TRANSFER_OUT,
          amount: toMoney(data.amount),
          description: data.description,
          reference: data.reference,
          accountId: source.id,
          counterpartyAccountId: destination.id
        }
      });

      await tx.transaction.create({
        data: {
          type: TransactionType.TRANSFER_IN,
          amount: toMoney(data.amount),
          description: data.description,
          reference: data.reference,
          accountId: destination.id,
          counterpartyAccountId: source.id
        }
      });

      return serializeTransaction(outgoing);
    });
  }
}
