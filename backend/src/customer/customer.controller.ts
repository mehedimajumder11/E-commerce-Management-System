import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  Req,
  UnauthorizedException,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import type { Request } from 'express';

import { JwtAuthGuard } from 'src/auth/guards/jwt_auth.guard';
import { UserRole } from 'src/auth/user-role';
import { AddCartDto } from './dto/add_cart.dto';
import { CreateOrderDto } from './dto/create_order.dto';
import { RateOrderDto } from './dto/rate_order.dto';
import { UpdateCartDto } from './dto/update_cart.dto';
import { UpdateProfileDto } from './dto/update_profile.dto';
import { CustomerService } from './customer.service';

interface AuthenticatedRequest extends Request {
  user: {
    userId: number;
    email: string;
    role: UserRole;
  };
}

@Controller('customer')
export class CustomerController {
  constructor(private readonly customerService: CustomerService) {}

  private assertSameUser(req: AuthenticatedRequest, id: number) {
    if (req.user.userId !== id) {
      throw new UnauthorizedException('Invalid User');
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile/:id')
  getProfile(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    this.assertSameUser(req, id);

    return this.customerService.getProfile(id);
  }

  @UseGuards(JwtAuthGuard)
  @Put('profile/:id')
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  updateProfile(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() data: UpdateProfileDto,
  ) {
    this.assertSameUser(req, id);

    return this.customerService.updateProfile(id, data);
  }

  @Get('products')
  getProducts() {
    return this.customerService.getProducts();
  }

  @Get('products/:id')
  getProduct(@Param('id', ParseIntPipe) id: number) {
    return this.customerService.getProduct(id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('cart/:userId')
  getCart(
    @Req() req: AuthenticatedRequest,
    @Param('userId', ParseIntPipe) userId: number,
  ) {
    this.assertSameUser(req, userId);

    return this.customerService.getCart(userId);
  }

  @UseGuards(JwtAuthGuard)
  @Post('cart/:userId')
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  addToCart(
    @Req() req: AuthenticatedRequest,
    @Param('userId', ParseIntPipe) userId: number,
    @Body() data: AddCartDto,
  ) {
    this.assertSameUser(req, userId);

    return this.customerService.addToCart(userId, data);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('cart/:id')
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  updateCart(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() data: UpdateCartDto,
  ) {
    return this.customerService.updateCart(id, req.user.userId, data.quantity);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('cart/:id')
  deleteCart(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.customerService.deleteCart(id, req.user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Post('order/:userId')
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  placeOrder(
    @Req() req: AuthenticatedRequest,
    @Param('userId', ParseIntPipe) userId: number,
    @Body() data: CreateOrderDto,
  ) {
    this.assertSameUser(req, userId);

    return this.customerService.placeOrder(userId, data);
  }

  @UseGuards(JwtAuthGuard)
  @Get('orders/:userId')
  getOrders(
    @Req() req: AuthenticatedRequest,
    @Param('userId', ParseIntPipe) userId: number,
  ) {
    this.assertSameUser(req, userId);

    return this.customerService.getOrders(userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('order/:id')
  getSingleOrder(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.customerService.getSingleOrder(id, req.user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('order/:id/ratings')
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  rateOrder(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() data: RateOrderDto,
  ) {
    return this.customerService.rateOrder(id, req.user.userId, data);
  }
}
