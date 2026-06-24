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
  UseGuards,
  UsePipes,
  ValidationPipe,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { existsSync, mkdirSync } from 'fs';
import { extname, join } from 'path';
import { diskStorage } from 'multer';

import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt_auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CreateProductDto } from './dto/create_product.dto';
import { UpdateOrderStatusDto } from './dto/update_order_status.dto';
import { UpdateProductDto } from './dto/update_product.dto';
import { UpdateStockDto } from './dto/update_stock.dto';
import { ManagerService } from './manager.service';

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
  getDashboard() {
    return this.managerService.getDashboard();
  }

  @Post('product')
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  addProduct(@Body() data: CreateProductDto) {
    return this.managerService.addProduct(data);
  }

  @Post('product/image')
  @UseInterceptors(
    FileInterceptor('image', {
      storage: diskStorage({
        destination: uploadDir,
        filename: (_req, file: Express.Multer.File, cb) => {
          const safeName = file.originalname
            .replace(extname(file.originalname), '')
            .replace(/[^a-zA-Z0-9]/g, '-')
            .toLowerCase();
          const fileName = `${Date.now()}-${safeName}${extname(file.originalname)}`;

          cb(null, fileName);
        },
      }),
      fileFilter: (_req, file: Express.Multer.File, cb) => {
        if (!file.mimetype.startsWith('image/')) {
          cb(new BadRequestException('Only image files are allowed'), false);
          return;
        }

        cb(null, true);
      },
      limits: {
        fileSize: 2 * 1024 * 1024,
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
  getProducts() {
    return this.managerService.getProducts();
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

  @Patch('order/:id')
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  updateOrderStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() data: UpdateOrderStatusDto,
  ) {
    return this.managerService.updateOrderStatus(id, data.status);
  }
}
