import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from '../customer/entity/order.entity';
import { Product } from '../customer/entity/product.entity';
import { User } from '../customer/entity/user.entity';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';

@Module({
  imports: [TypeOrmModule.forFeature([User, Order, Product])],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
