import { Transaction } from "@prisma/client";
import { decimalToNumber } from "../utils/money";

export function serializeTransaction(transaction: Transaction) {
  return {
    id: transaction.id,
    type: transaction.type,
    amount: decimalToNumber(transaction.amount),
    description: transaction.description,
    reference: transaction.reference,
    externalReference: transaction.externalReference,
    accountId: transaction.accountId,
    counterpartyAccountId: transaction.counterpartyAccountId,
    createdAt: transaction.createdAt
  };
}
