import { ConflictException, Injectable } from "@nestjs/common";
import { AccountType, UserRole } from "@prisma/client";
import { hashPassword } from "../auth/password.util";
import { serializeAccount } from "../common/serializers/account.serializer";
import { PrismaService } from "../prisma/prisma.service";
import { CreateUserDto } from "./dto/create-user.dto";

function generateAccountNumber() {
  const random = Math.floor(10000000 + Math.random() * 90000000);
  return `AC-${random}`;
}

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateUserDto) {
    const emailExists = await this.prisma.user.findUnique({
      where: { email: data.email }
    });

    if (emailExists) {
      throw new ConflictException("Ya existe un usuario con ese correo.");
    }

    const created = (await this.prisma.user.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        passwordHash: hashPassword(data.password),
        role: data.role ?? UserRole.CUSTOMER,
        accounts: {
          create: {
            alias: data.accountAlias,
            type: data.accountType ?? AccountType.CHECKING,
            number: generateAccountNumber(),
            balance: "0.00"
          }
        }
      },
      include: {
        accounts: true
      }
    } as any)) as any;

    return {
      id: created.id,
      firstName: created.firstName,
      lastName: created.lastName,
      email: created.email,
      role: created.role,
      accounts: created.accounts.map((account: any) => serializeAccount(account))
    };
  }

  async findAll() {
    const users = await this.prisma.user.findMany({
      include: {
        accounts: true
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    return users.map((user) => ({
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      accounts: user.accounts.map((account) => serializeAccount(account))
    }));
  }
}
