import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Query,
  Req,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import type { Request } from 'express';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt_auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { userRoles } from '../auth/user-role';
import type { UserRole } from '../auth/user-role';
import { AdminService } from './admin.service';
import { UpdateUserRoleDto } from './dto/update_user_role.dto';
import { UpdateUserStatusDto } from './dto/update_user_status.dto';

interface AdminRequest extends Request {
  user: { userId: number };
}

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('dashboard')
  getDashboard() {
    return this.adminService.getDashboard();
  }

  @Get('users')
  getUsers(@Query('role') role?: UserRole) {
    return this.adminService.getUsers(
      role && userRoles.includes(role) ? role : undefined,
    );
  }

  @Get('customers')
  getCustomers() {
    return this.adminService.getUsers('customer');
  }

  @Get('managers')
  getManagers() {
    return this.adminService.getUsers('manager');
  }

  @Get('riders')
  getRiders() {
    return this.adminService.getUsers('rider');
  }

  @Get('orders')
  getOrders() {
    return this.adminService.getOrders();
  }

  @Patch('user/status/:id')
  @UsePipes(new ValidationPipe({ whitelist: true }))
  updateStatus(
    @Req() req: AdminRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() data: UpdateUserStatusDto,
  ) {
    return this.adminService.updateStatus(id, data.isActive, req.user.userId);
  }

  @Patch('user/role/:id')
  @UsePipes(new ValidationPipe({ whitelist: true }))
  updateRole(
    @Req() req: AdminRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() data: UpdateUserRoleDto,
  ) {
    return this.adminService.updateRole(id, data.role, req.user.userId);
  }

  @Delete('user/:id')
  deleteUser(@Req() req: AdminRequest, @Param('id', ParseIntPipe) id: number) {
    return this.adminService.deleteUser(id, req.user.userId);
  }
}
