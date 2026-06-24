import {
  Controller,
  Post,
  Body,
  UsePipes,
  ValidationPipe,
  Res,
} from '@nestjs/common';

import type { Response } from 'express';

import { AuthService } from './auth.service';

import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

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
      secure: false,
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000,
    });

    return {
      message: 'Login successful',
      access_token: result.access_token,
      user: result.user,
    };
  }

  // LOGOUT
  @Post('logout')
  logout(
    @Res({ passthrough: true })
    res: Response,
  ) {
    res.clearCookie('token');

    return {
      message: 'Logout successful',
    };
  }
}
