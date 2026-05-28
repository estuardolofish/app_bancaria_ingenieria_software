import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { AccountType, UserRole } from "@prisma/client";
import { hashPassword } from "../auth/password.util";
import { serializeAccount } from "../common/serializers/account.serializer";
import { PrismaService } from "../prisma/prisma.service";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";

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

  async findById(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { accounts: true }
    });

    if (!user) {
      throw new NotFoundException("Usuario no encontrado.");
    }

    return {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      accounts: user.accounts.map((account) => serializeAccount(account))
    };
  }

  async update(userId: string, data: UpdateUserDto) {
    const existing = await this.prisma.user.findUnique({
      where: { id: userId }
    });

    if (!existing) {
      throw new NotFoundException("Usuario no encontrado.");
    }

    if (data.email && data.email !== existing.email) {
      const emailExists = await this.prisma.user.findUnique({
        where: { email: data.email }
      });
      if (emailExists) {
        throw new ConflictException("Ya existe un usuario con ese correo.");
      }
    }

    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        role: data.role
      },
      include: { accounts: true }
    });

    return {
      id: updated.id,
      firstName: updated.firstName,
      lastName: updated.lastName,
      email: updated.email,
      role: updated.role,
      createdAt: updated.createdAt,
      updatedAt: updated.updatedAt,
      accounts: updated.accounts.map((account) => serializeAccount(account))
    };
  }
}
