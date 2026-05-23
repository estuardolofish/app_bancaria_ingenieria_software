import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { PrismaService } from "../prisma/prisma.service";
import { ROLES_KEY } from "./roles.decorator";

type RequestWithUser = {
  userId?: string;
  userRole?: string;
};

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService
  ) {}

  async canActivate(context: ExecutionContext) {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass()
    ]);

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest<RequestWithUser>();
    if (!request.userId) {
      throw new UnauthorizedException("No autenticado.");
    }

    const user = await this.prisma.user.findUnique({
      where: { id: request.userId },
      select: { role: true }
    } as any);

    if (!user) {
      throw new UnauthorizedException("No autenticado.");
    }

    request.userRole = (user as any).role;

    if (!requiredRoles.includes((user as any).role)) {
      throw new ForbiddenException("No tienes permisos para esta acción.");
    }

    return true;
  }
}
