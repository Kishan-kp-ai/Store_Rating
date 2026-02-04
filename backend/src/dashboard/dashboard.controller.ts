import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard, RolesGuard } from '../common/guards';
import { Roles } from '../common/decorators';
import { UserRole } from '../entities/user.entity';
import { UsersService } from '../users/users.service';
import { StoresService } from '../stores/stores.service';
import { RatingsService } from '../ratings/ratings.service';

@Controller('dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
  constructor(
    private readonly usersService: UsersService,
    private readonly storesService: StoresService,
    private readonly ratingsService: RatingsService,
  ) {}

  @Get('admin')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  async getAdminDashboard() {
    const [usersStats, storesStats, ratingsStats] = await Promise.all([
      this.usersService.getDashboardStats(),
      this.storesService.getDashboardStats(),
      this.ratingsService.getDashboardStats(),
    ]);

    return {
      totalUsers: usersStats.totalUsers,
      totalStores: storesStats.totalStores,
      totalRatings: ratingsStats.totalRatings,
    };
  }
}
