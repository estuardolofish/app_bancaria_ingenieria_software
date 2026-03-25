import { Injectable } from "@nestjs/common";
import { serializeTransaction } from "../common/serializers/transaction.serializer";
import { decimalToNumber } from "../common/utils/money";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getSummary() {
    const [usersCount, accountsCount, transactionsCount, balanceAggregate, accounts, transactions] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.account.count(),
      this.prisma.transaction.count(),
      this.prisma.account.aggregate({
        _sum: { balance: true }
      }),
      this.prisma.account.findMany({
        orderBy: { createdAt: "desc" },
        take: 5
      }),
      this.prisma.transaction.findMany({
        orderBy: { createdAt: "desc" },
        take: 8
      })
    ]);

    return {
      stats: {
        usersCount,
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
