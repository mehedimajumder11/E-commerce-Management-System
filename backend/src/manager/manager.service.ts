import {
  ConflictException,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Order } from '../customer/entity/order.entity';
import { Product } from '../customer/entity/product.entity';
import { CreateProductDto } from './dto/create_product.dto';
import { UpdateProductDto } from './dto/update_product.dto';

@Injectable()
export class ManagerService {
  constructor(
    @InjectRepository(Product)
    private productRepo: Repository<Product>,

    @InjectRepository(Order)
    private orderRepo: Repository<Order>,
  ) {}

  async getDashboard() {
    const [totalProducts, totalOrders, lowStockProducts, pendingOrders] =
      await Promise.all([
        this.productRepo.count(),
        this.orderRepo.count(),
        this.productRepo.count({
          where: {
            stock: 0,
          },
        }),
        this.orderRepo.count({
          where: {
            status: 'Pending',
          },
        }),
      ]);

    return {
      totalProducts,
      totalOrders,
      outOfStockProducts: lowStockProducts,
      pendingOrders,
    };
  }

  async addProduct(data: CreateProductDto) {
    const product = this.productRepo.create(data);
    const savedProduct = await this.productRepo.save(product);

    return {
      message: 'Product added successfully',
      product: savedProduct,
    };
  }

  async getProducts() {
    return this.productRepo.find({
      order: {
        id: 'DESC',
      },
    });
  }

  async getProduct(id: number) {
    const product = await this.productRepo.findOne({
      where: { id },
    });

    if (!product) {
      throw new HttpException('Product not found', HttpStatus.NOT_FOUND);
    }

    return product;
  }

  async updateProduct(id: number, data: UpdateProductDto) {
    const product = await this.getProduct(id);

    Object.assign(product, data);

    const savedProduct = await this.productRepo.save(product);

    return {
      message: 'Product updated successfully',
      product: savedProduct,
    };
  }

  async deleteProduct(id: number) {
    const product = await this.getProduct(id);

    try {
      await this.productRepo.remove(product);
    } catch {
      throw new ConflictException(
        'Product is linked with cart or order records and cannot be deleted',
      );
    }

    return {
      message: 'Product deleted successfully',
    };
  }

  async updateStock(id: number, stock: number) {
    const product = await this.getProduct(id);

    product.stock = stock;

    const savedProduct = await this.productRepo.save(product);

    return {
      message: 'Stock updated successfully',
      product: savedProduct,
    };
  }

  async getOrders() {
    return this.orderRepo.find({
      relations: ['customer', 'items', 'items.product'],
      order: {
        id: 'DESC',
      },
    });
  }

  async updateOrderStatus(id: number, status: string) {
    const order = await this.orderRepo.findOne({
      where: { id },
      relations: ['customer', 'items', 'items.product'],
    });

    if (!order) {
      throw new HttpException('Order not found', HttpStatus.NOT_FOUND);
    }

    order.status = status;

    const savedOrder = await this.orderRepo.save(order);

    return {
      message: 'Order status updated successfully',
      order: savedOrder,
    };
  }
}
