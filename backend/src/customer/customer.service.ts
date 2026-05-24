import {
  Injectable,
  HttpException,
  HttpStatus,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';

import { User } from './entity/user.entity';
import { Product } from './entity/product.entity';
import { Cart } from './entity/cart.entity';
import { Order } from './entity/order.entity';
import { OrderItem } from './entity/order_item.entity';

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

    @InjectRepository(OrderItem)
    private orderItemRepo: Repository<OrderItem>,
  ) {}

  // 1. GET PROFILE
  async getProfile(id: number) {
    const user = await this.userRepo.findOne({
      where: { id },
    });

    if (!user) {
      throw new HttpException(
        'User not found',
        HttpStatus.NOT_FOUND,
      );
    }

    return user;
  }

  // 2. UPDATE PROFILE
  async updateProfile(
    id: number,
    data: any,
  ) {
    const user = await this.userRepo.findOne({
      where: { id },
    });

    if (!user) {
      throw new HttpException(
        'User not found',
        HttpStatus.NOT_FOUND,
      );
    }

    await this.userRepo.update(id, data);

    return {
      message:
        'Profile updated successfully',
    };
  }

  // 3. GET ALL PRODUCTS
  async getProducts() {
    return await this.productRepo.find();
  }

  // 4. GET SINGLE PRODUCT
  async getProduct(id: number) {
    const product =
      await this.productRepo.findOne({
        where: { id },
      });

    if (!product) {
      throw new HttpException(
        'Product not found',
        HttpStatus.NOT_FOUND,
      );
    }

    return product;
  }

  // 5. GET CUSTOMER CART
  async getCart(userId: number) {
    return await this.cartRepo.find({
      where: {
        customer: {
          id: userId,
        },
      },

      relations: [
        'product',
        'customer',
      ],
    });
  }

  // 6. ADD TO CART
  async addToCart(
    userId: number,
    data: any,
  ) {
    const { productId, quantity } = data;

    // FIND USER
    const user =
      await this.userRepo.findOne({
        where: { id: userId },
      });

    if (!user) {
      throw new HttpException(
        'User not found',
        HttpStatus.NOT_FOUND,
      );
    }

    // FIND PRODUCT
    const product =
      await this.productRepo.findOne({
        where: { id: productId },
      });

    if (!product) {
      throw new HttpException(
        'Product not found',
        HttpStatus.NOT_FOUND,
      );
    }

    // CHECK STOCK
    if (quantity > product.stock) {
      throw new HttpException(
        'Quantity exceeds stock',
        HttpStatus.BAD_REQUEST,
      );
    }

    // CHECK EXISTING CART
    const existingCart =
      await this.cartRepo.findOne({
        where: {
          customer: {
            id: userId,
          },

          product: {
            id: productId,
          },
        },

        relations: [
          'customer',
          'product',
        ],
      });

    // UPDATE EXISTING CART
    if (existingCart) {
      const newQuantity =
        existingCart.quantity + quantity;

      if (
        newQuantity > product.stock
      ) {
        throw new HttpException(
          'Total quantity exceeds stock',
          HttpStatus.BAD_REQUEST,
        );
      }

      existingCart.quantity =
        newQuantity;

      return await this.cartRepo.save(
        existingCart,
      );
    }

    // CREATE NEW CART ITEM
    const cart = this.cartRepo.create({
      quantity,

      customer: user,

      product,
    });

    return await this.cartRepo.save(
      cart,
    );
  }

  // 7. UPDATE CART
  async updateCart(
    id: number,
    quantity: number,
  ) {
    const cart =
      await this.cartRepo.findOne({
        where: { id },

        relations: ['product'],
      });

    if (!cart) {
      throw new HttpException(
        'Cart item not found',
        HttpStatus.NOT_FOUND,
      );
    }

    // CHECK STOCK
    if (
      quantity > cart.product.stock
    ) {
      throw new HttpException(
        'Quantity exceeds stock',
        HttpStatus.BAD_REQUEST,
      );
    }

    cart.quantity = quantity;

    await this.cartRepo.save(cart);

    return {
      message:
        'Cart updated successfully',
    };
  }

  // 8. DELETE CART ITEM
  async deleteCart(id: number) {
    const cart =
      await this.cartRepo.findOne({
        where: { id },
      });

    if (!cart) {
      throw new HttpException(
        'Cart item not found',
        HttpStatus.NOT_FOUND,
      );
    }

    await this.cartRepo.delete(id);

    return {
      message:
        'Item removed from cart',
    };
  }

  // 9. PLACE ORDER
  async placeOrder(
    userId: number,
    data: any,
  ) {
    // FIND USER
    const user =
      await this.userRepo.findOne({
        where: { id: userId },
      });

    if (!user) {
      throw new HttpException(
        'User not found',
        HttpStatus.NOT_FOUND,
      );
    }

    // GET CART ITEMS
    const cartItems =
      await this.cartRepo.find({
        where: {
          customer: {
            id: userId,
          },
        },

        relations: [
          'product',
          'customer',
        ],
      });

    if (cartItems.length === 0) {
      throw new HttpException(
        'Cart is empty',
        HttpStatus.BAD_REQUEST,
      );
    }

    // CALCULATE TOTAL
    let totalPrice = 0;

    for (const item of cartItems) {
      totalPrice +=
        item.product.price *
        item.quantity;
    }

    // CREATE ORDER
    const order =
      this.orderRepo.create({
        shippingAddress:
          data.shippingAddress,

        totalPrice,

        status: 'Pending',

        customer: user,
      });

    const savedOrder =
      await this.orderRepo.save(order);

    // CREATE ORDER ITEMS
    for (const item of cartItems) {
      const orderItem =
        this.orderItemRepo.create({
          quantity: item.quantity,

          price:
            item.product.price,

          order: savedOrder,

          product: item.product,
        });

      await this.orderItemRepo.save(
        orderItem,
      );
    }

    // CLEAR CART
    await this.cartRepo.delete({
      customer: {
        id: userId,
      },
    });

    return {
      message:
        'Order placed successfully',

      orderId: savedOrder.id,
    };
  }

  // 10. GET ORDER HISTORY
  async getOrders(userId: number) {
    return await this.orderRepo.find({
      where: {
        customer: {
          id: userId,
        },
      },

      relations: [
        'customer',
        'items',
        'items.product',
      ],
    });
  }

  // 11. GET SINGLE ORDER
  async getSingleOrder(id: number) {
    const order =
      await this.orderRepo.findOne({
        where: { id },

        relations: [
          'customer',
          'items',
          'items.product',
        ],
      });

    if (!order) {
      throw new HttpException(
        'Order not found',
        HttpStatus.NOT_FOUND,
      );
    }

    return order;
  }
}