import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { CustomerController } from './customer.controller';
import { CustomerService } from './customer.service';

import { User } from './entity/user.entity';
import { Product } from './entity/product.entity';
import { Cart } from './entity/cart.entity';
import { Order } from './entity/order.entity';
import { OrderItem } from './entity/order_item.entity';
@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Product,
      Cart,
      Order,
      OrderItem,
    ]),
  ],
  controllers: [CustomerController],
  providers: [CustomerService],
})
export class CustomerModule {}