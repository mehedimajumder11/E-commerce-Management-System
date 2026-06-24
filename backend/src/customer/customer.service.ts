import {
  ConflictException,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';

import { AddCartDto } from './dto/add_cart.dto';
import { CreateOrderDto } from './dto/create_order.dto';
import { UpdateProfileDto } from './dto/update_profile.dto';
import { Cart } from './entity/cart.entity';
import { OrderItem } from './entity/order_item.entity';
import { Order } from './entity/order.entity';
import { Product } from './entity/product.entity';
import { User } from './entity/user.entity';
import { UserRole } from '../auth/user-role';

export interface SafeUser {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  role: UserRole;
}

@Injectable()
export class CustomerService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,

    @InjectRepository(Product)
    private productRepo: Repository<Product>,

    @InjectRepository(Cart)
    private cartRepo: Repository<Cart>,

    @InjectRepository(Order)
    private orderRepo: Repository<Order>,

    private dataSource: DataSource,
  ) {}

  private toSafeUser(user: User): SafeUser {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      address: user.address,
      role: user.role,
    };
  }

  async getProfile(id: number) {
    const user = await this.userRepo.findOne({
      where: { id },
    });

    if (!user) {
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }

    return this.toSafeUser(user);
  }

  async updateProfile(id: number, data: UpdateProfileDto) {
    const user = await this.userRepo.findOne({
      where: { id },
    });

    if (!user) {
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }

    if (data.email && data.email !== user.email) {
      const existingUser = await this.userRepo.findOne({
        where: { email: data.email },
      });

      if (existingUser) {
        throw new ConflictException('Email already exists');
      }
    }

    Object.assign(user, data);

    const savedUser = await this.userRepo.save(user);

    return {
      message: 'Profile updated successfully',
      user: this.toSafeUser(savedUser),
    };
  }

  async getProducts() {
    return this.productRepo.find();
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

  async getCart(userId: number) {
    return this.cartRepo.find({
      where: {
        customer: {
          id: userId,
        },
      },
      relations: ['product'],
    });
  }

  async addToCart(userId: number, data: AddCartDto) {
    const { productId, quantity } = data;

    const user = await this.userRepo.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }

    const product = await this.productRepo.findOne({
      where: { id: productId },
    });

    if (!product) {
      throw new HttpException('Product not found', HttpStatus.NOT_FOUND);
    }

    if (quantity > product.stock) {
      throw new HttpException('Quantity exceeds stock', HttpStatus.BAD_REQUEST);
    }

    const existingCart = await this.cartRepo.findOne({
      where: {
        customer: {
          id: userId,
        },
        product: {
          id: productId,
        },
      },
      relations: ['customer', 'product'],
    });

    if (existingCart) {
      const newQuantity = existingCart.quantity + quantity;

      if (newQuantity > product.stock) {
        throw new HttpException(
          'Total quantity exceeds stock',
          HttpStatus.BAD_REQUEST,
        );
      }

      existingCart.quantity = newQuantity;

      return this.cartRepo.save(existingCart);
    }

    const cart = this.cartRepo.create({
      quantity,
      customer: user,
      product,
    });

    return this.cartRepo.save(cart);
  }

  async updateCart(id: number, userId: number, quantity: number) {
    const cart = await this.cartRepo.findOne({
      where: { id },
      relations: ['product', 'customer'],
    });

    if (!cart || cart.customer.id !== userId) {
      throw new HttpException('Cart item not found', HttpStatus.NOT_FOUND);
    }

    if (quantity > cart.product.stock) {
      throw new HttpException('Quantity exceeds stock', HttpStatus.BAD_REQUEST);
    }

    cart.quantity = quantity;

    await this.cartRepo.save(cart);

    return {
      message: 'Cart updated successfully',
    };
  }

  async deleteCart(id: number, userId: number) {
    const cart = await this.cartRepo.findOne({
      where: { id },
      relations: ['customer'],
    });

    if (!cart || cart.customer.id !== userId) {
      throw new HttpException('Cart item not found', HttpStatus.NOT_FOUND);
    }

    await this.cartRepo.delete(id);

    return {
      message: 'Item removed from cart',
    };
  }

  async placeOrder(userId: number, data: CreateOrderDto) {
    return this.dataSource.transaction(async (manager) => {
      const userRepo = manager.getRepository(User);
      const cartRepo = manager.getRepository(Cart);
      const orderRepo = manager.getRepository(Order);
      const orderItemRepo = manager.getRepository(OrderItem);
      const productRepo = manager.getRepository(Product);

      const user = await userRepo.findOne({
        where: { id: userId },
      });

      if (!user) {
        throw new HttpException('User not found', HttpStatus.NOT_FOUND);
      }

      const cartItems = await cartRepo.find({
        where: {
          customer: {
            id: userId,
          },
        },
        relations: ['product', 'customer'],
      });

      if (cartItems.length === 0) {
        throw new HttpException('Cart is empty', HttpStatus.BAD_REQUEST);
      }

      let totalPrice = 0;

      for (const item of cartItems) {
        if (item.quantity > item.product.stock) {
          throw new HttpException(
            `${item.product.name} does not have enough stock`,
            HttpStatus.BAD_REQUEST,
          );
        }

        totalPrice += item.product.price * item.quantity;
      }

      const savedOrder = await orderRepo.save(
        orderRepo.create({
          shippingAddress: data.shippingAddress,
          totalPrice,
          status: 'Pending',
          customer: user,
        }),
      );

      for (const item of cartItems) {
        await orderItemRepo.save(
          orderItemRepo.create({
            quantity: item.quantity,
            price: item.product.price,
            order: savedOrder,
            product: item.product,
          }),
        );

        item.product.stock -= item.quantity;
        await productRepo.save(item.product);
      }

      await cartRepo.delete({
        customer: {
          id: userId,
        },
      });

      return {
        message: 'Order placed successfully',
        orderId: savedOrder.id,
      };
    });
  }

  async getOrders(userId: number) {
    return this.orderRepo.find({
      where: {
        customer: {
          id: userId,
        },
      },
      relations: ['items', 'items.product'],
    });
  }

  async getSingleOrder(id: number, userId: number) {
    const order = await this.orderRepo.findOne({
      where: {
        id,
        customer: {
          id: userId,
        },
      },
      relations: ['items', 'items.product'],
    });

    if (!order) {
      throw new HttpException('Order not found', HttpStatus.NOT_FOUND);
    }

    return order;
  }
}
