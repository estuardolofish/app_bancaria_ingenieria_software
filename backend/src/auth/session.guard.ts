import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { getCookieValue, SESSION_COOKIE_NAME } from "./cookie.util";
import { SessionStore } from "./session.store";

type RequestWithUser = {
  headers: { cookie?: string };
  userId?: string;
  sessionId?: string;
};

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(private readonly sessionStore: SessionStore) {}

  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const cookieHeader = request.headers.cookie;
    const sessionId = getCookieValue(cookieHeader, SESSION_COOKIE_NAME);

    if (!sessionId) {
      throw new UnauthorizedException("No autenticado.");
    }

    const userId = this.sessionStore.getUserId(sessionId);
    if (!userId) {
      throw new UnauthorizedException("No autenticado.");
    }

    request.userId = userId;
    request.sessionId = sessionId;
    return true;
  }
}
