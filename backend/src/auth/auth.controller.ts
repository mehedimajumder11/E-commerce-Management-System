import {
  Controller,
  Post,
  Body,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';

import { AuthService } from './auth.service';

import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
  ) {}

  // REGISTER
  @Post('register')
  @UsePipes(new ValidationPipe())
  register(@Body() data: RegisterDto) {
    return this.authService.register(data);
  }

  // LOGIN
  @Post('login')
  @UsePipes(new ValidationPipe())
  login(@Body() data: LoginDto) {
    return this.authService.login(data);
  }
}