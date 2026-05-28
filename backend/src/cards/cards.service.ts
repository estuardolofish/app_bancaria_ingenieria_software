import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { CardStatus, TransactionType } from "@prisma/client";
import { createHash } from "crypto";
import { serializeTransaction } from "../common/serializers/transaction.serializer";
import { toMoney } from "../common/utils/money";
import { PrismaService } from "../prisma/prisma.service";
import { ConfirmCardTransferDto } from "./dto/confirm-card-transfer.dto";
import { EnableCardDto } from "./dto/enable-card.dto";

@Injectable()
export class CardsService {
  constructor(private readonly prisma: PrismaService) {}

  private hashValue(value: string) {
    return createHash("sha256").update(value).digest("hex");
  }

  private sanitizeText(value: string) {
    return value.trim().replace(/\s+/g, " ");
  }

  private sanitizeCardNumber(value: string) {
    return value.replace(/[\s-]+/g, "");
  }

  private maskCardNumber(cardNumber: string) {
    const last4 = cardNumber.slice(-4);
    return `**** **** **** ${last4}`;
  }

  private generateTransferReference() {
    const timestamp = Date.now().toString().slice(-8);
    const random = Math.floor(1000 + Math.random() * 9000);
    return `TRF-${timestamp}-${random}`;
  }

  async listCards(userId: string, isAdmin = false) {
    const cards = await this.prisma.card.findMany({
      where: isAdmin ? undefined : { userId },
      include: {
        account: {
          select: {
            id: true,
            number: true,
            alias: true
          }
        },
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    return cards.map((card) => ({
      id: card.id,
      holderName: card.holderName,
      maskedNumber: card.maskedNumber,
      expiryMonth: card.expiryMonth,
      expiryYear: card.expiryYear,
      status: card.status,
      enabledAt: card.enabledAt,
      disabledAt: card.disabledAt,
      account: card.account,
      user: card.user
    }));
  }

  private isExpired(expiryMonth: number, expiryYear: number) {
    const now = new Date();
    const expiryDate = new Date(expiryYear, expiryMonth - 1, 1);
    const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    return expiryDate < currentMonth;
  }

  async enableCard(userId: string, data: EnableCardDto, isAdmin = false) {
    return this.prisma.$transaction(async (tx) => {
      const account = await tx.account.findUnique({
        where: { number: data.accountNumber }
      });

      if (!account) {
        throw new NotFoundException(`La cuenta ${data.accountNumber} no existe.`);
      }

      if (!isAdmin && account.userId !== userId) {
        throw new BadRequestException("No puedes habilitar tarjetas para cuentas de otro usuario.");
      }

      const cardNumber = this.sanitizeCardNumber(data.cardNumber);
      if (!/^\d{12,19}$/.test(cardNumber)) {
        throw new BadRequestException("El número de tarjeta es inválido.");
      }

      const holderName = this.sanitizeText(data.holderName);
      const now = new Date();
      if (this.isExpired(data.expiryMonth, data.expiryYear)) {
        throw new BadRequestException("La tarjeta está expirada.");
      }

      const cvc = data.cvc.trim();
      if (!/^\d{3,4}$/.test(cvc)) {
        throw new BadRequestException("El CVC es inválido.");
      }

      const numberHash = this.hashValue(cardNumber);
      const cvcHash = this.hashValue(cvc);
      const existing = await tx.card.findFirst({
        where: {
          accountId: account.id,
          numberHash
        }
      });

      const card = existing
        ? await tx.card.update({
            where: { id: existing.id },
            data: {
              holderName,
              maskedNumber: this.maskCardNumber(cardNumber),
              expiryMonth: data.expiryMonth,
              expiryYear: data.expiryYear,
              cvcHash,
              status: CardStatus.ENABLED,
              enabledAt: now,
              disabledAt: null
            }
          })
        : await tx.card.create({
            data: {
              holderName,
              maskedNumber: this.maskCardNumber(cardNumber),
              numberHash,
              expiryMonth: data.expiryMonth,
              expiryYear: data.expiryYear,
              cvcHash,
              status: CardStatus.ENABLED,
              enabledAt: now,
              userId: account.userId,
              accountId: account.id
            }
          });

      return {
        id: card.id,
        holderName: card.holderName,
        maskedNumber: card.maskedNumber,
        expiryMonth: card.expiryMonth,
        expiryYear: card.expiryYear,
        status: card.status,
        accountId: card.accountId,
        enabledAt: card.enabledAt
      };
    });
  }

  async confirmCardTransfer(userId: string, data: ConfirmCardTransferDto, isAdmin = false) {
    if (data.amount <= 0) {
      throw new BadRequestException("El monto debe ser mayor a cero.");
    }

    return this.prisma.$transaction(async (tx) => {
      const holderName = this.sanitizeText(data.holderName);
      const cardNumber = this.sanitizeCardNumber(data.cardNumber);
      if (!/^\d{12,19}$/.test(cardNumber)) {
        throw new BadRequestException("El número de tarjeta es inválido.");
      }
      const cvc = data.cvc.trim();
      if (!/^\d{3,4}$/.test(cvc)) {
        throw new BadRequestException("El CVC es inválido.");
      }
      const numberHash = this.hashValue(cardNumber);
      const cvcHash = this.hashValue(cvc);

      const card = await tx.card.findFirst({
        where: {
          numberHash,
          holderName,
          expiryMonth: data.expiryMonth,
          expiryYear: data.expiryYear,
          status: CardStatus.ENABLED
        }
      });

      if (!card) {
        throw new BadRequestException("No se encontró una tarjeta habilitada con los datos proporcionados.");
      }

      if (card.cvcHash !== cvcHash) {
        throw new BadRequestException("Datos de tarjeta inválidos.");
      }
      if (this.isExpired(card.expiryMonth, card.expiryYear)) {
        throw new BadRequestException("La tarjeta está expirada.");
      }

      if (!isAdmin && card.userId !== userId) {
        throw new BadRequestException("No puedes usar tarjetas de otro usuario.");
      }

      const sourceAccount = await tx.account.findUnique({
        where: { id: card.accountId }
      });
      if (!sourceAccount) {
        throw new NotFoundException("La cuenta origen de la tarjeta no existe.");
      }

      const destinationAccount = await tx.account.findUnique({
        where: { number: data.destinationAccountNumber }
      });
      if (!destinationAccount) {
        throw new NotFoundException(`La cuenta ${data.destinationAccountNumber} no existe.`);
      }

      if (sourceAccount.id === destinationAccount.id) {
        throw new BadRequestException("La cuenta origen y destino no pueden ser iguales.");
      }

      if (Number(sourceAccount.balance) < data.amount) {
        throw new BadRequestException("La cuenta origen no tiene saldo suficiente.");
      }

      const internalReference = this.generateTransferReference();
      const externalReference = data.externalReference ?? data.reference ?? undefined;

      await tx.account.update({
        where: { id: sourceAccount.id },
        data: {
          balance: toMoney(Number(sourceAccount.balance) - data.amount)
        }
      });

      await tx.account.update({
        where: { id: destinationAccount.id },
        data: {
          balance: toMoney(Number(destinationAccount.balance) + data.amount)
        }
      });

      const outgoing = await tx.transaction.create({
        data: {
          type: TransactionType.TRANSFER_OUT,
          amount: toMoney(data.amount),
          description: data.description,
          reference: internalReference,
          externalReference,
          accountId: sourceAccount.id,
          counterpartyAccountId: destinationAccount.id,
          cardId: card.id
        }
      });

      await tx.transaction.create({
        data: {
          type: TransactionType.TRANSFER_IN,
          amount: toMoney(data.amount),
          description: data.description,
          reference: internalReference,
          externalReference,
          accountId: destinationAccount.id,
          counterpartyAccountId: sourceAccount.id,
          cardId: card.id
        }
      });

      return serializeTransaction(outgoing);
    });
  }
}
