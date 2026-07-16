import {
  Controller,
  Get,
  Post,
  Body,
  UsePipes,
  ValidationPipe,
  Res,
  Req,
  UseGuards,
} from '@nestjs/common';

import type { Request, Response } from 'express';

import { AuthService } from './auth.service';

import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './guards/jwt_auth.guard';

interface AuthenticatedRequest extends Request {
  user: { userId: number };
}

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // REGISTER
  @Post('register')
  @UsePipes(new ValidationPipe())
  register(@Body() data: RegisterDto) {
    return this.authService.register(data, 'customer');
  }

  @Post('register/customer')
  @UsePipes(new ValidationPipe())
  registerCustomer(@Body() data: RegisterDto) {
    return this.authService.register(data, 'customer');
  }

  @Post('register/manager')
  @UsePipes(new ValidationPipe())
  registerManager(@Body() data: RegisterDto) {
    return this.authService.register(data, 'manager');
  }

  @Post('register/rider')
  @UsePipes(new ValidationPipe())
  registerRider(@Body() data: RegisterDto) {
    return this.authService.register(data, 'rider');
  }

  @Post('register/admin')
  @UsePipes(new ValidationPipe())
  registerAdmin(@Body() data: RegisterDto) {
    return this.authService.register(data, 'admin');
  }

  // LOGIN
  @Post('login')
  @UsePipes(new ValidationPipe())
  async login(
    @Body() data: LoginDto,

    @Res({ passthrough: true })
    res: Response,
  ) {
    const result = await this.authService.login(data);

    res.cookie('token', result.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 24 * 60 * 60 * 1000,
    });

    return {
      message: 'Login successful',
      user: result.user,
    };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  me(@Req() req: AuthenticatedRequest) {
    return this.authService.getCurrentUser(req.user.userId);
  }

  // LOGOUT
  @Post('logout')
  logout(
    @Res({ passthrough: true })
    res: Response,
  ) {
    res.clearCookie('token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });

    return {
      message: 'Logout successful',
    };
  }
}
