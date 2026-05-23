import { Injectable } from "@nestjs/common";
import { serializeAccount } from "../common/serializers/account.serializer";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class AccountsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId: string, isAdmin = false) {
    const accounts = await this.prisma.account.findMany({
      where: isAdmin
        ? undefined
        : {
            userId
          },
      include: {
        user: true
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    return accounts.map((account) => serializeAccount(account));
  }
}
