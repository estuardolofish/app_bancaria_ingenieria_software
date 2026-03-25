import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { HealthController } from "./health.controller";
import { AccountsModule } from "./accounts/accounts.module";
import { DashboardModule } from "./dashboard/dashboard.module";
import { PartnerModule } from "./partner/partner.module";
import { PrismaModule } from "./prisma/prisma.module";
import { TransactionsModule } from "./transactions/transactions.module";
import { UsersModule } from "./users/users.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    UsersModule,
    AccountsModule,
    TransactionsModule,
    PartnerModule,
    DashboardModule
  ],
  controllers: [HealthController]
})
export class AppModule {}
