import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Cart } from '../customer/entity/cart.entity';
import { OrderItem } from '../customer/entity/order_item.entity';
import { Order } from '../customer/entity/order.entity';
import { Product } from '../customer/entity/product.entity';
import { User } from '../customer/entity/user.entity';
import { ManagerController } from './manager.controller';
import { ManagerService } from './manager.service';

@Module({
  imports: [TypeOrmModule.forFeature([User, Product, Cart, Order, OrderItem])],
  controllers: [ManagerController],
  providers: [ManagerService],
})
export class ManagerModule {}
