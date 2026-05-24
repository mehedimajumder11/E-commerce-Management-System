import {
  Controller,
  Get,
  Put,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  UsePipes,
  ValidationPipe,
  UseGuards,
  Request,
  UnauthorizedException,
} from '@nestjs/common';

import { CustomerService } from './customer.service';

import { AddCartDto } from './dto/add_cart.dto';
import { UpdateCartDto } from './dto/update_cart.dto';
import { UpdateProfileDto } from './dto/update_profile.dto';
import { CreateOrderDto } from './dto/create_order.dto';

import { JwtAuthGuard } from 'src/auth/guards/jwt_auth.guard';

@Controller('customer')
export class CustomerController {
  constructor(
    private readonly customerService: CustomerService,
  ) {}

  // 1. GET PROFILE
  @UseGuards(JwtAuthGuard)
  @Get('profile/:id')
  getProfile(
    @Request() req,

    @Param('id', ParseIntPipe)
    id: number,
  ) {
    if (req.user.userId !== id) {
      throw new UnauthorizedException(
        'Invalid User',
      );
    }

    return this.customerService.getProfile(id);
  }

  // 2. UPDATE PROFILE
  @UseGuards(JwtAuthGuard)
  @Put('profile/:id')
  @UsePipes(new ValidationPipe())
  updateProfile(
    @Request() req,

    @Param('id', ParseIntPipe)
    id: number,

    @Body()
    data: UpdateProfileDto,
  ) {
    if (req.user.userId !== id) {
      throw new UnauthorizedException(
        'Invalid User',
      );
    }

    return this.customerService.updateProfile(
      id,
      data,
    );
  }

  // 3. GET ALL PRODUCTS
  @Get('products')
  getProducts() {
    return this.customerService.getProducts();
  }

  // 4. GET SINGLE PRODUCT
  @Get('products/:id')
  getProduct(
    @Param('id', ParseIntPipe)
    id: number,
  ) {
    return this.customerService.getProduct(id);
  }

  // 5. GET CUSTOMER CART
  @UseGuards(JwtAuthGuard)
  @Get('cart/:userId')
  getCart(
    @Request() req,

    @Param('userId', ParseIntPipe)
    userId: number,
  ) {
    if (req.user.userId !== userId) {
      throw new UnauthorizedException(
        'Invalid User',
      );
    }

    return this.customerService.getCart(
      userId,
    );
  }

  // 6. ADD TO CART
  @UseGuards(JwtAuthGuard)
  @Post('cart/:userId')
  @UsePipes(new ValidationPipe())
  addToCart(
    @Request() req,

    @Param('userId', ParseIntPipe)
    userId: number,

    @Body()
    data: AddCartDto,
  ) {
    if (req.user.userId !== userId) {
      throw new UnauthorizedException(
        'Invalid User',
      );
    }

    return this.customerService.addToCart(
      userId,
      data,
    );
  }

  // 7. UPDATE CART
  @UseGuards(JwtAuthGuard)
  @Patch('cart/:id')
  @UsePipes(new ValidationPipe())
  updateCart(
    @Param('id', ParseIntPipe)
    id: number,

    @Body()
    data: UpdateCartDto,
  ) {
    return this.customerService.updateCart(
      id,
      data.quantity,
    );
  }

  // 8. DELETE CART ITEM
  @UseGuards(JwtAuthGuard)
  @Delete('cart/:id')
  deleteCart(
    @Param('id', ParseIntPipe)
    id: number,
  ) {
    return this.customerService.deleteCart(id);
  }

  // 9. PLACE ORDER
  @UseGuards(JwtAuthGuard)
  @Post('order/:userId')
  @UsePipes(new ValidationPipe())
  placeOrder(
    @Request() req,

    @Param('userId', ParseIntPipe)
    userId: number,

    @Body()
    data: CreateOrderDto,
  ) {
    if (req.user.userId !== userId) {
      throw new UnauthorizedException(
        'Invalid User',
      );
    }

    return this.customerService.placeOrder(
      userId,
      data,
    );
  }

  // 10. GET ORDER HISTORY
  @UseGuards(JwtAuthGuard)
  @Get('orders/:userId')
  getOrders(
    @Request() req,

    @Param('userId', ParseIntPipe)
    userId: number,
  ) {
    if (req.user.userId !== userId) {
      throw new UnauthorizedException(
        'Invalid User',
      );
    }

    return this.customerService.getOrders(
      userId,
    );
  }

  // 11. GET SINGLE ORDER
  @UseGuards(JwtAuthGuard)
  @Get('order/:id')
  getSingleOrder(
    @Param('id', ParseIntPipe)
    id: number,
  ) {
    return this.customerService.getSingleOrder(
      id,
    );
  }
}