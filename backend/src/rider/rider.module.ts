import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from '../customer/entity/order.entity';
import { User } from '../customer/entity/user.entity';
import { RiderController } from './rider.controller';
import { RiderService } from './rider.service';

@Module({
  imports: [TypeOrmModule.forFeature([Order, User])],
  controllers: [RiderController],
  providers: [RiderService],
})
export class RiderModule {}
