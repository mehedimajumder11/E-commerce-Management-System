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
import { RateOrderDto } from './dto/rate_order.dto';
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
  profileImage: string | null;
  role: UserRole;
  isActive: boolean;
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

    @InjectRepository(OrderItem)
    private orderItemRepo: Repository<OrderItem>,

    private dataSource: DataSource,
  ) {}

  private toSafeUser(user: User): SafeUser {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      address: user.address,
      profileImage: user.profileImage,
      role: user.role,
      isActive: user.isActive,
    };
  }

  private processDemoPayment(data: CreateOrderDto) {
    if (data.paymentMethod === 'cash_on_delivery') {
      return {
        paymentStatus: 'Pending',
        paymentReference: null,
      };
    }

    const details = data.paymentDetails;

    if (data.paymentMethod === 'demo_card') {
      const cardNumber = details?.cardNumber?.replace(/\s/g, '') ?? '';
      const expiry = details?.expiry ?? '';
      const cvc = details?.cvc ?? '';

      if (!/^\d{16}$/.test(cardNumber)) {
        throw new HttpException(
          'Enter a valid 16-digit demo card number',
          HttpStatus.BAD_REQUEST,
        );
      }

      if (!/^\d{2}\/\d{2}$/.test(expiry)) {
        throw new HttpException(
          'Enter demo card expiry as MM/YY',
          HttpStatus.BAD_REQUEST,
        );
      }

      if (!/^\d{3}$/.test(cvc)) {
        throw new HttpException(
          'Enter a valid 3-digit demo CVC',
          HttpStatus.BAD_REQUEST,
        );
      }

      return {
        paymentStatus: 'Paid',
        paymentReference: `DEMO-CARD-${cardNumber.slice(-4)}-${Date.now()}`,
      };
    }

    const mobileNumber = details?.mobileNumber ?? '';
    const pin = details?.pin ?? '';

    if (!/^01\d{9}$/.test(mobileNumber)) {
      throw new HttpException(
        'Enter a valid 11-digit demo mobile number',
        HttpStatus.BAD_REQUEST,
      );
    }

    if (!/^\d{4}$/.test(pin)) {
      throw new HttpException(
        'Enter a valid 4-digit demo PIN',
        HttpStatus.BAD_REQUEST,
      );
    }

    return {
      paymentStatus: 'Paid',
      paymentReference: `DEMO-MOBILE-${mobileNumber.slice(-4)}-${Date.now()}`,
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
        where: { email: data.email, role: user.role },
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

  private async withProductRatings(products: Product[]) {
    if (products.length === 0) {
      return [];
    }

    const productIds = products.map((product) => product.id);
    const ratingRows = await this.orderItemRepo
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

  async getProducts() {
    const products = await this.productRepo.find({
      relations: ['manager'],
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

      const payment = this.processDemoPayment(data);

      const savedOrder = await orderRepo.save(
        orderRepo.create({
          shippingAddress: data.shippingAddress,
          totalPrice,
          status: 'Pending',
          paymentMethod: data.paymentMethod,
          paymentStatus: payment.paymentStatus,
          paymentReference: payment.paymentReference,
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
        paymentStatus: savedOrder.paymentStatus,
        paymentReference: savedOrder.paymentReference,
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
      relations: ['rider', 'items', 'items.product'],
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
      relations: ['rider', 'items', 'items.product'],
    });

    if (!order) {
      throw new HttpException('Order not found', HttpStatus.NOT_FOUND);
    }

    return order;
  }

  async rateOrder(id: number, userId: number, data: RateOrderDto) {
    const order = await this.orderRepo.findOne({
      where: {
        id,
        customer: {
          id: userId,
        },
      },
      relations: ['rider', 'items', 'items.product'],
    });

    if (!order) {
      throw new HttpException('Order not found', HttpStatus.NOT_FOUND);
    }

    if (order.status !== 'Delivered') {
      throw new HttpException(
        'Only delivered orders can be rated',
        HttpStatus.BAD_REQUEST,
      );
    }

    if (data.riderRating !== undefined) {
      if (!order.rider && data.riderRating !== null) {
        throw new HttpException(
          'This order has no assigned rider to rate',
          HttpStatus.BAD_REQUEST,
        );
      }

      order.riderRating = data.riderRating;
      await this.orderRepo.save(order);
    }

    if (data.productRatings?.length) {
      const itemsById = new Map(order.items.map((item) => [item.id, item]));

      for (const productRating of data.productRatings) {
        const orderItem = itemsById.get(productRating.orderItemId);

        if (!orderItem) {
          throw new HttpException(
            'Rated product does not belong to this order',
            HttpStatus.BAD_REQUEST,
          );
        }

        orderItem.productRating = productRating.rating;
        await this.orderItemRepo.save(orderItem);
      }
    }

    return {
      message: 'Ratings saved successfully',
      order: await this.getSingleOrder(id, userId),
    };
  }
}
