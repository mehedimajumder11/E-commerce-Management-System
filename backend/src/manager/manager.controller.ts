import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  UploadedFile,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  Req,
  UseGuards,
  UsePipes,
  ValidationPipe,
  UseInterceptors,
} from '@nestjs/common';
import type { Request } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';
import { existsSync, mkdirSync } from 'fs';
import { extname, join } from 'path';
import { diskStorage } from 'multer';
import type { FileCallback, FileFilterCallback } from 'multer';

import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt_auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CreateProductDto } from './dto/create_product.dto';
import { AssignRiderDto } from './dto/assign_rider.dto';
import { UpdateOrderStatusDto } from './dto/update_order_status.dto';
import { UpdateProductDto } from './dto/update_product.dto';
import { UpdateStockDto } from './dto/update_stock.dto';
import { ManagerService } from './manager.service';

interface ManagerRequest extends Request {
  user: {
    userId: number;
    role: string;
  };
}

const uploadDir = join(process.cwd(), 'uploads');

if (!existsSync(uploadDir)) {
  mkdirSync(uploadDir, { recursive: true });
}

@Controller('manager')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('manager', 'admin')
export class ManagerController {
  constructor(private readonly managerService: ManagerService) {}

  @Get('dashboard')
  getDashboard(@Req() req: ManagerRequest) {
    return this.managerService.getDashboard(
      req.user.role === 'manager' ? req.user.userId : undefined,
    );
  }

  @Post('product')
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  addProduct(@Req() req: ManagerRequest, @Body() data: CreateProductDto) {
    return this.managerService.addProduct(
      data,
      req.user.role === 'manager' ? req.user.userId : undefined,
    );
  }

  @Post('product/image')
  @UseInterceptors(
    FileInterceptor('image', {
      storage: diskStorage({
        destination: uploadDir,
        filename: (_req, file: Express.Multer.File, cb: FileCallback) => {
          const safeName = file.originalname
            .replace(extname(file.originalname), '')
            .replace(/[^a-zA-Z0-9]/g, '-')
            .toLowerCase();
          const fileName = `${Date.now()}-${safeName}${extname(file.originalname)}`;

          cb(null, fileName);
        },
      }),
      fileFilter: (_req, file: Express.Multer.File, cb: FileFilterCallback) => {
        if (!file.mimetype.startsWith('image/')) {
          cb(new BadRequestException('Only image files are allowed'), false);
          return;
        }

        cb(null, true);
      },
      limits: {
        fileSize: 10 * 1024 * 1024,
      },
    }),
  )
  uploadProductImage(@UploadedFile() file?: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Image file is required');
    }

    return {
      message: 'Image uploaded successfully',
      filename: file.filename,
      url: `/uploads/${file.filename}`,
    };
  }

  @Get('products')
  getProducts(@Req() req: ManagerRequest) {
    return this.managerService.getProducts(
      req.user.role === 'manager' ? req.user.userId : undefined,
    );
  }

  @Get('product/:id')
  getProduct(@Param('id', ParseIntPipe) id: number) {
    return this.managerService.getProduct(id);
  }

  @Put('product/:id')
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  updateProduct(
    @Param('id', ParseIntPipe) id: number,
    @Body() data: UpdateProductDto,
  ) {
    return this.managerService.updateProduct(id, data);
  }

  @Delete('product/:id')
  deleteProduct(@Param('id', ParseIntPipe) id: number) {
    return this.managerService.deleteProduct(id);
  }

  @Patch('product/stock/:id')
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  updateStock(
    @Param('id', ParseIntPipe) id: number,
    @Body() data: UpdateStockDto,
  ) {
    return this.managerService.updateStock(id, data.stock);
  }

  @Get('orders')
  getOrders() {
    return this.managerService.getOrders();
  }

  @Get('riders')
  getRiders() {
    return this.managerService.getRiders();
  }

  @Patch('order/:id/rider')
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  assignRider(
    @Param('id', ParseIntPipe) id: number,
    @Body() data: AssignRiderDto,
  ) {
    return this.managerService.assignRider(id, data.riderId);
  }

  @Patch('order/:id')
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  updateOrderStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() data: UpdateOrderStatusDto,
  ) {
    return this.managerService.updateOrderStatus(id, data.status);
  }
}
