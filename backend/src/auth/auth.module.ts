import { Global, Module } from "@nestjs/common";
import { PrismaModule } from "../prisma/prisma.module";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { RolesGuard } from "./roles.guard";
import { SessionGuard } from "./session.guard";
import { SessionStore } from "./session.store";

@Global()
@Module({
  imports: [PrismaModule],
  controllers: [AuthController],
  providers: [AuthService, SessionStore, SessionGuard, RolesGuard],
  exports: [SessionGuard, SessionStore, RolesGuard]
})
export class AuthModule {}
