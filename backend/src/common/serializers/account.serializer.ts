import { Account, User } from "@prisma/client";
import { decimalToNumber } from "../utils/money";

type AccountWithUser = Account & { user?: User };

export function serializeAccount(account: AccountWithUser) {
  return {
    id: account.id,
    number: account.number,
    alias: account.alias,
    type: account.type,
    currency: account.currency,
    balance: decimalToNumber(account.balance),
    user: account.user
      ? {
          id: account.user.id,
          firstName: account.user.firstName,
          lastName: account.user.lastName,
          email: account.user.email
        }
      : undefined
  };
}
