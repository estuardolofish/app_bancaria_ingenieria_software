import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { Account, Prisma, Transaction, TransactionType, User } from "@prisma/client";
import { serializeTransaction } from "../common/serializers/transaction.serializer";
import { toMoney } from "../common/utils/money";
import { PrismaService } from "../prisma/prisma.service";
import { DepositDto } from "./dto/deposit.dto";
import { TransferDto } from "./dto/transfer.dto";
import { WithdrawDto } from "./dto/withdraw.dto";

type AccountWithUser = Account & { user: User };
type TransactionWithRelations = Transaction & {
  account: AccountWithUser;
  counterpartyAccount: AccountWithUser | null;
};

type ReferenceInput = {
  reference?: string;
  externalReference?: string;
};

@Injectable()
export class TransactionsService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly transactionDetailInclude = {
    account: {
      include: {
        user: true
      }
    },
    counterpartyAccount: {
      include: {
        user: true
      }
    }
  } satisfies Prisma.TransactionInclude;

  private async getAccountByNumber(accountNumber: string, tx: Prisma.TransactionClient = this.prisma) {
    const account = await tx.account.findUnique({
      where: { number: accountNumber }
    });

    if (!account) {
      throw new NotFoundException(`La cuenta ${accountNumber} no existe.`);
    }

    return account;
  }

  private generateInternalReference(type: TransactionType) {
    const prefixMap: Record<TransactionType, string> = {
      DEPOSIT: "DEP",
      WITHDRAWAL: "RET",
      TRANSFER_IN: "TRI",
      TRANSFER_OUT: "TRF",
      API_DEPOSIT: "API"
    };
    const prefix = prefixMap[type];
    const timestamp = Date.now().toString().slice(-8);
    const random = Math.floor(1000 + Math.random() * 9000);
    return `${prefix}-${timestamp}-${random}`;
  }

  private resolveReferences(
    data: ReferenceInput,
    type: TransactionType,
    externalReferenceFromCaller?: string
  ) {
    return {
      internalReference: this.generateInternalReference(type),
      externalReference:
        data.externalReference ?? externalReferenceFromCaller ?? data.reference ?? undefined
    };
  }

  async listRecent(userId: string, isAdmin = false) {
    const transactions = await this.prisma.transaction.findMany({
      where: isAdmin
        ? undefined
        : {
            OR: [{ account: { userId } }, { counterpartyAccount: { userId } }]
          },
      orderBy: {
        createdAt: "desc"
      },
      take: 20
    });

    return transactions.map((transaction) => serializeTransaction(transaction));
  }

  private buildTransactionStatus(transaction: TransactionWithRelations) {
    const isTransfer = transaction.type === TransactionType.TRANSFER_OUT || transaction.type === TransactionType.TRANSFER_IN;
    const isOutgoingTransfer = transaction.type === TransactionType.TRANSFER_OUT;
    const sourceAccount = transaction.type === TransactionType.DEPOSIT || transaction.type === TransactionType.API_DEPOSIT
      ? null
      : isOutgoingTransfer
        ? transaction.account
        : isTransfer
          ? transaction.counterpartyAccount
          : transaction.account;
    const destinationAccount = transaction.type === TransactionType.WITHDRAWAL
      ? null
      : isOutgoingTransfer
        ? transaction.counterpartyAccount
        : isTransfer
          ? transaction.account
          : transaction.account;

    return {
      transactionId: transaction.id,
      reference: transaction.reference,
      externalReference: transaction.externalReference,
      type: isTransfer ? "TRANSFER" : transaction.type,
      amount: Number(transaction.amount),
      sourceAccount: sourceAccount
        ? {
            id: sourceAccount.id,
            number: sourceAccount.number,
            alias: sourceAccount.alias,
            owner: `${sourceAccount.user.firstName} ${sourceAccount.user.lastName}`.trim()
          }
        : null,
      destinationAccount: destinationAccount
        ? {
            id: destinationAccount.id,
            number: destinationAccount.number,
            alias: destinationAccount.alias,
            owner: `${destinationAccount.user.firstName} ${destinationAccount.user.lastName}`.trim()
          }
        : null,
      status: "APPLIED",
      applied: true,
      createdAt: transaction.createdAt,
      description: transaction.description,
      message: "La transacción fue aplicada con éxito."
    };
  }

  private normalizeMatchedTransactions(transactions: TransactionWithRelations[]) {
    if (transactions.length === 0) {
      throw new NotFoundException("No se encontró ninguna transacción con los datos proporcionados.");
    }

    const transferOut = transactions.find(
      (transaction) => transaction.type === TransactionType.TRANSFER_OUT
    );

    return transferOut ?? transactions[0];
  }

  async findStatusById(userId: string, transactionId: string, isAdmin = false) {
    const directMatch = await this.prisma.transaction.findUnique({
      where: { id: transactionId },
      include: this.transactionDetailInclude
    });

    if (!directMatch) {
      throw new NotFoundException(`No existe la transacción ${transactionId}.`);
    }

    if (
      !isAdmin &&
      directMatch.account.userId !== userId &&
      directMatch.counterpartyAccount?.userId !== userId
    ) {
      throw new NotFoundException(`No existe la transacción ${transactionId}.`);
    }

    const normalized = directMatch.type === TransactionType.TRANSFER_IN && directMatch.reference
      ? await this.prisma.transaction.findFirst({
          where: {
            reference: directMatch.reference,
            type: TransactionType.TRANSFER_OUT
          },
          include: this.transactionDetailInclude
        })
      : null;

    return this.buildTransactionStatus(normalized ?? directMatch);
  }

  async findStatusByReference(userId: string, reference: string, isAdmin = false) {
    const matches = await this.prisma.transaction.findMany({
      where: isAdmin
        ? {
            OR: [{ reference }, { externalReference: reference }]
          }
        : {
            AND: [
              {
                OR: [{ reference }, { externalReference: reference }]
              },
              {
                OR: [{ account: { userId } }, { counterpartyAccount: { userId } }]
              }
            ]
          },
      include: this.transactionDetailInclude,
      orderBy: {
        createdAt: "desc"
      }
    });

    return this.buildTransactionStatus(this.normalizeMatchedTransactions(matches));
  }

  async getReceiptData(userId: string, transactionId: string, isAdmin = false) {
    const transaction = await this.prisma.transaction.findUnique({
      where: { id: transactionId },
      include: this.transactionDetailInclude
    });

    if (!transaction) {
      throw new NotFoundException(`No existe la transacción ${transactionId}.`);
    }

    if (
      !isAdmin &&
      transaction.account.userId !== userId &&
      transaction.counterpartyAccount?.userId !== userId
    ) {
      throw new NotFoundException(`No existe la transacción ${transactionId}.`);
    }

    const normalized = transaction.type === TransactionType.TRANSFER_IN && transaction.reference
      ? await this.prisma.transaction.findFirst({
          where: {
            reference: transaction.reference,
            type: TransactionType.TRANSFER_OUT
          },
          include: this.transactionDetailInclude
        })
      : null;

    return this.buildTransactionStatus(normalized ?? transaction);
  }

  async deposit(
    userId: string,
    data: DepositDto,
    isAdmin = false,
    type: TransactionType = TransactionType.DEPOSIT,
    externalReference?: string
  ) {
    return this.prisma.$transaction(async (tx) => {
      const account = await this.getAccountByNumber(data.accountNumber, tx);
      if (!isAdmin && account.userId !== userId) {
        throw new BadRequestException("No puedes operar cuentas de otro usuario.");
      }
      const nextBalance = Number(account.balance) + data.amount;
      const { internalReference, externalReference: resolvedExternalReference } =
        this.resolveReferences(data, type, externalReference);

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
          reference: internalReference,
          externalReference: resolvedExternalReference,
          accountId: account.id
        }
      });

      return serializeTransaction(transaction);
    });
  }

  async withdraw(userId: string, data: WithdrawDto, isAdmin = false) {
    return this.prisma.$transaction(async (tx) => {
      const account = await this.getAccountByNumber(data.accountNumber, tx);
      if (!isAdmin && account.userId !== userId) {
        throw new BadRequestException("No puedes operar cuentas de otro usuario.");
      }
      const currentBalance = Number(account.balance);
      const { internalReference, externalReference } = this.resolveReferences(
        data,
        TransactionType.WITHDRAWAL
      );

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
          reference: internalReference,
          externalReference,
          accountId: account.id
        }
      });

      return serializeTransaction(transaction);
    });
  }

  async transfer(userId: string, data: TransferDto, isAdmin = false) {
    if (data.sourceAccountNumber === data.destinationAccountNumber) {
      throw new BadRequestException("La cuenta origen y destino no pueden ser iguales.");
    }

    return this.prisma.$transaction(async (tx) => {
      const source = await this.getAccountByNumber(data.sourceAccountNumber, tx);
      const destination = await this.getAccountByNumber(data.destinationAccountNumber, tx);
      if (!isAdmin && source.userId !== userId) {
        throw new BadRequestException("La cuenta origen no pertenece al usuario autenticado.");
      }
      const { internalReference, externalReference } = this.resolveReferences(
        data,
        TransactionType.TRANSFER_OUT
      );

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
          reference: internalReference,
          externalReference,
          accountId: source.id,
          counterpartyAccountId: destination.id
        }
      });

      await tx.transaction.create({
        data: {
          type: TransactionType.TRANSFER_IN,
          amount: toMoney(data.amount),
          description: data.description,
          reference: internalReference,
          externalReference,
          accountId: destination.id,
          counterpartyAccountId: source.id
        }
      });

      return serializeTransaction(outgoing);
    });
  }
}
