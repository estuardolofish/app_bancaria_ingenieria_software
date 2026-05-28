import { Injectable, UnauthorizedException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { hashPassword, verifyPassword } from "./password.util";
import { SessionStore } from "./session.store";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly sessionStore: SessionStore
  ) {}

  async login(identifier: string, password: string) {
    const normalized = identifier.trim();
    const user = await this.prisma.user.findFirst({
      where: {
        OR: [{ email: normalized }, { accounts: { some: { alias: normalized } } }]
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        passwordHash: true
      }
    } as any);

    if (!user || !verifyPassword(password, (user as any).passwordHash)) {
      throw new UnauthorizedException("Credenciales inválidas.");
    }

    const sessionId = this.sessionStore.create(user.id);

    return {
      sessionId,
      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: (user as any).role
      }
    };
  }

  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true
      }
    } as any);

    if (!user) {
      throw new UnauthorizedException("Sesión inválida.");
    }

    return user;
  }

  logout(sessionId: string) {
    this.sessionStore.delete(sessionId);
  }

  async recoverPassword(email: string, newPassword: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
      select: { id: true }
    });

    // For demo security, don't reveal if the email exists.
    if (!user) {
      return { success: true };
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash: hashPassword(newPassword)
      }
    } as any);

    return { success: true };
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        passwordHash: true
      }
    } as any);

    if (!user || !verifyPassword(currentPassword, (user as any).passwordHash)) {
      throw new UnauthorizedException("Credenciales inválidas.");
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash: hashPassword(newPassword)
      }
    } as any);

    return { success: true };
  }
}
