import {
  ConflictException,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';

import { Order } from '../customer/entity/order.entity';
import { OrderItem } from '../customer/entity/order_item.entity';
import { Product } from '../customer/entity/product.entity';
import { User } from '../customer/entity/user.entity';
import { CreateProductDto } from './dto/create_product.dto';
import { UpdateProductDto } from './dto/update_product.dto';

@Injectable()
export class ManagerService {
  constructor(
    @InjectRepository(Product)
    private productRepo: Repository<Product>,

    @InjectRepository(Order)
    private orderRepo: Repository<Order>,

    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  private async getManagerRating(managerId?: number) {
    const query = this.orderRepo.manager
      .getRepository(OrderItem)
      .createQueryBuilder('item')
      .innerJoin('item.product', 'product')
      .where('item.productRating IS NOT NULL');

    if (managerId) {
      query.andWhere('product.managerId = :managerId', { managerId });
    }

    const row = await query
      .select('AVG(item.productRating)', 'averageRating')
      .addSelect('COUNT(item.productRating)', 'ratingCount')
      .getRawOne<{ averageRating: string | null; ratingCount: string }>();

    return {
      managerRating: row?.averageRating
        ? Number(Number(row.averageRating).toFixed(1))
        : null,
      managerRatingCount: row?.ratingCount ? Number(row.ratingCount) : 0,
    };
  }

  private async withProductRatings(products: Product[]) {
    if (products.length === 0) {
      return [];
    }

    const productIds = products.map((product) => product.id);
    const ratingRows = await this.orderRepo.manager
      .getRepository(OrderItem)
      .createQueryBuilder('item')
      .innerJoin('item.product', 'product')
      .select('product.id', 'productId')
      .addSelect('AVG(item.productRating)', 'averageRating')
      .addSelect('COUNT(item.productRating)', 'ratingCount')
      .where('product.id IN (:...productIds)', { productIds })
      .andWhere('item.productRating IS NOT NULL')
      .groupBy('product.id')
      .getRawMany<{
        productId: string;
        averageRating: string | null;
        ratingCount: string;
      }>();

    const ratings = new Map(
      ratingRows.map((row) => [
        Number(row.productId),
        {
          averageRating: row.averageRating
            ? Number(Number(row.averageRating).toFixed(1))
            : null,
          ratingCount: Number(row.ratingCount),
        },
      ]),
    );

    return products.map((product) => ({
      ...product,
      averageRating: ratings.get(product.id)?.averageRating ?? null,
      ratingCount: ratings.get(product.id)?.ratingCount ?? 0,
    }));
  }

  async getDashboard(managerId?: number) {
    const productWhere = managerId
      ? [{ manager: { id: managerId } }, { manager: IsNull() }]
      : undefined;
    const [totalProducts, totalOrders, lowStockProducts, pendingOrders, rating] =
      await Promise.all([
        this.productRepo.count({
          where: productWhere,
        }),
        this.orderRepo.count(),
        this.productRepo.count({
          where: managerId
            ? [
                { stock: 0, manager: { id: managerId } },
                { stock: 0, manager: IsNull() },
              ]
            : { stock: 0 },
        }),
        this.orderRepo.count({
          where: {
            status: 'Pending',
          },
        }),
        this.getManagerRating(managerId),
      ]);

    return {
      totalProducts,
      totalOrders,
      outOfStockProducts: lowStockProducts,
      pendingOrders,
      ...rating,
    };
  }

  async addProduct(data: CreateProductDto, managerId?: number) {
    const manager = managerId
      ? await this.userRepo.findOne({ where: { id: managerId, role: 'manager' } })
      : null;
    const product = this.productRepo.create({ ...data, manager });
    const savedProduct = await this.productRepo.save(product);

    return {
      message: 'Product added successfully',
      product: savedProduct,
    };
  }

  async getProducts(managerId?: number) {
    const products = await this.productRepo.find({
      where: managerId
        ? [{ manager: { id: managerId } }, { manager: IsNull() }]
        : undefined,
      relations: ['manager'],
      order: {
        id: 'DESC',
      },
    });

    return this.withProductRatings(products);
  }

  async getProduct(id: number) {
    const product = await this.productRepo.findOne({
      where: { id },
      relations: ['manager'],
    });

    if (!product) {
      throw new HttpException('Product not found', HttpStatus.NOT_FOUND);
    }

    const [ratedProduct] = await this.withProductRatings([product]);

    return ratedProduct;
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
      relations: ['customer', 'rider', 'items', 'items.product'],
      order: {
        id: 'DESC',
      },
    });
  }

  async getRiders() {
    return this.userRepo.find({
      where: { role: 'rider' },
      order: { name: 'ASC' },
    });
  }

  async assignRider(orderId: number, riderId: number) {
    const [order, rider] = await Promise.all([
      this.orderRepo.findOne({ where: { id: orderId } }),
      this.userRepo.findOne({ where: { id: riderId, role: 'rider' } }),
    ]);

    if (!order) {
      throw new HttpException('Order not found', HttpStatus.NOT_FOUND);
    }

    if (!rider) {
      throw new HttpException('Rider not found', HttpStatus.NOT_FOUND);
    }

    order.rider = rider;
    if (order.status === 'Pending') order.status = 'Assigned';
    await this.orderRepo.save(order);

    return { message: 'Rider assigned successfully' };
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
    if (status === 'Delivered' && order.paymentMethod === 'cash_on_delivery') {
      order.paymentStatus = 'Paid';
      order.paymentReference = `COD-${order.id}-${Date.now()}`;
    }

    const savedOrder = await this.orderRepo.save(order);

    return {
      message: 'Order status updated successfully',
      order: savedOrder,
    };
  }
}
