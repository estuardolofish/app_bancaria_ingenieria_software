import { Injectable } from "@nestjs/common";
import { serializeTransaction } from "../common/serializers/transaction.serializer";
import { decimalToNumber } from "../common/utils/money";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getSummary(userId: string) {
    const [accountsCount, transactionsCount, balanceAggregate, accounts, transactions] = await Promise.all([
      this.prisma.account.count({
        where: { userId }
      }),
      this.prisma.transaction.count({
        where: {
          OR: [{ account: { userId } }, { counterpartyAccount: { userId } }]
        }
      }),
      this.prisma.account.aggregate({
        where: { userId },
        _sum: { balance: true }
      }),
      this.prisma.account.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 5
      }),
      this.prisma.transaction.findMany({
        where: {
          OR: [{ account: { userId } }, { counterpartyAccount: { userId } }]
        },
        orderBy: { createdAt: "desc" },
        take: 8
      })
    ]);

    return {
      stats: {
        usersCount: 1,
        accountsCount,
        transactionsCount,
        totalBalance: decimalToNumber(balanceAggregate._sum.balance ?? 0)
      },
      latestAccounts: accounts.map((account) => ({
        id: account.id,
        alias: account.alias,
        number: account.number,
        currency: account.currency,
        balance: decimalToNumber(account.balance)
      })),
      latestTransactions: transactions.map((transaction) => serializeTransaction(transaction))
    };
  }
}
