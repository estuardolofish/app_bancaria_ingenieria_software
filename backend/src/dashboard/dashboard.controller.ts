import { Controller, Get, Req, UnauthorizedException, UseGuards } from "@nestjs/common";
import { SessionGuard } from "../auth/session.guard";
import { DashboardService } from "./dashboard.service";

type RequestWithUser = {
  userId?: string;
  userRole?: string;
};

@Controller("dashboard")
@UseGuards(SessionGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get("summary")
  getSummary(@Req() request: RequestWithUser) {
    if (!request.userId) {
      throw new UnauthorizedException("No autenticado.");
    }
    return this.dashboardService.getSummary(request.userId, request.userRole === "ADMIN");
  }
}
