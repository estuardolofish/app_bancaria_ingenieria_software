import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards
} from "@nestjs/common";
import { AuthService } from "./auth.service";
import { getCookieValue, SESSION_COOKIE_NAME } from "./cookie.util";
import { ChangePasswordDto } from "./dto/change-password.dto";
import { LoginDto } from "./dto/login.dto";
import { RecoverPasswordDto } from "./dto/recover-password.dto";
import { SessionGuard } from "./session.guard";

type RequestWithUser = {
  headers: { cookie?: string };
  userId?: string;
  sessionId?: string;
};

type ResponseWithCookies = {
  cookie: (name: string, value: string, options: Record<string, unknown>) => void;
  clearCookie: (name: string, options: Record<string, unknown>) => void;
};

function getSessionCookieOptions() {
  const isProduction = process.env.NODE_ENV === "production";

  return {
    httpOnly: true,
    // Vercel frontend + Render backend requires cross-site cookies in browsers.
    sameSite: isProduction ? "none" : "lax",
    secure: isProduction,
    maxAge: 1000 * 60 * 60 * 8
  } as const;
}

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("login")
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) response: ResponseWithCookies) {
    const identifier = dto.identifier ?? dto.email;
    if (!identifier) {
      throw new BadRequestException("Debes enviar correo o alias.");
    }
    const { sessionId, user } = await this.authService.login(identifier, dto.password);

    response.cookie(SESSION_COOKIE_NAME, sessionId, getSessionCookieOptions());

    return { user };
  }

  @Post("recover-password")
  recoverPassword(@Body() dto: RecoverPasswordDto) {
    return this.authService.recoverPassword(dto.email, dto.newPassword);
  }

  @UseGuards(SessionGuard)
  @Get("me")
  async me(@Req() request: RequestWithUser) {
    if (!request.userId) {
      throw new UnauthorizedException("No autenticado.");
    }

    return this.authService.getMe(request.userId);
  }

  @UseGuards(SessionGuard)
  @Post("logout")
  logout(
    @Req() request: RequestWithUser,
    @Res({ passthrough: true }) response: ResponseWithCookies
  ) {
    if (request.sessionId) {
      this.authService.logout(request.sessionId);
    } else {
      const sessionId = getCookieValue(request.headers.cookie, SESSION_COOKIE_NAME);
      if (sessionId) {
        this.authService.logout(sessionId);
      }
    }

    response.clearCookie(SESSION_COOKIE_NAME, {
      httpOnly: true,
      sameSite: getSessionCookieOptions().sameSite,
      secure: getSessionCookieOptions().secure
    });

    return { success: true };
  }

  @UseGuards(SessionGuard)
  @Post("change-password")
  async changePassword(@Req() request: RequestWithUser, @Body() dto: ChangePasswordDto) {
    if (!request.userId) {
      throw new UnauthorizedException("No autenticado.");
    }

    return this.authService.changePassword(
      request.userId,
      dto.currentPassword,
      dto.newPassword
    );
  }
}
