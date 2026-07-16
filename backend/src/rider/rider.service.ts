import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from '../customer/entity/order.entity';
import { User } from '../customer/entity/user.entity';
import { UpdateProfileDto } from '../customer/dto/update_profile.dto';

@Injectable()
export class RiderService {
  constructor(
    @InjectRepository(Order) private orderRepo: Repository<Order>,
    @InjectRepository(User) private userRepo: Repository<User>,
  ) {}

  async getRating(riderId: number) {
    const row = await this.orderRepo
      .createQueryBuilder('order')
      .innerJoin('order.rider', 'rider')
      .select('AVG(order.riderRating)', 'averageRating')
      .addSelect('COUNT(order.riderRating)', 'ratingCount')
      .where('rider.id = :riderId', { riderId })
      .andWhere('order.riderRating IS NOT NULL')
      .getRawOne<{ averageRating: string | null; ratingCount: string }>();

    return {
      averageRating: row?.averageRating
        ? Number(Number(row.averageRating).toFixed(1))
        : null,
      ratingCount: row?.ratingCount ? Number(row.ratingCount) : 0,
    };
  }

  getOrders(riderId: number) {
    return this.orderRepo.find({
      where: { rider: { id: riderId } },
      relations: ['customer', 'items', 'items.product'],
      order: { id: 'DESC' },
    });
  }

  async getOrder(id: number, riderId: number) {
    const order = await this.orderRepo.findOne({
      where: { id, rider: { id: riderId } },
      relations: ['customer', 'items', 'items.product'],
    });
    if (!order)
      throw new HttpException('Delivery not found', HttpStatus.NOT_FOUND);
    return order;
  }

  async updateStatus(id: number, riderId: number, status: string) {
    const order = await this.getOrder(id, riderId);
    if (['Delivered', 'Cancelled'].includes(order.status)) {
      throw new HttpException(
        'This delivery is already closed',
        HttpStatus.BAD_REQUEST,
      );
    }
    order.status = status;
    if (status === 'Delivered' && order.paymentMethod === 'cash_on_delivery') {
      order.paymentStatus = 'Paid';
      order.paymentReference = `COD-${order.id}-${Date.now()}`;
    }
    await this.orderRepo.save(order);
    return { message: `Delivery marked as ${status}`, order };
  }

  async getProfile(riderId: number) {
    const rider = await this.userRepo.findOne({
      where: { id: riderId, role: 'rider' },
    });
    if (!rider)
      throw new HttpException('Rider not found', HttpStatus.NOT_FOUND);
    return {
      ...rider,
      ...(await this.getRating(riderId)),
    };
  }

  async updateProfile(riderId: number, data: UpdateProfileDto) {
    const rider = await this.userRepo.findOne({
      where: { id: riderId, role: 'rider' },
    });

    if (!rider)
      throw new HttpException('Rider not found', HttpStatus.NOT_FOUND);

    Object.assign(rider, data);
    const savedRider = await this.userRepo.save(rider);

    return {
      message: 'Profile updated successfully',
      user: savedRider,
    };
  }

  async updateProfilePhoto(riderId: number, profileImage: string) {
    const rider = await this.userRepo.findOne({
      where: { id: riderId, role: 'rider' },
    });

    if (!rider)
      throw new HttpException('Rider not found', HttpStatus.NOT_FOUND);

    rider.profileImage = profileImage;
    const savedRider = await this.userRepo.save(rider);

    return {
      message: 'Profile photo uploaded successfully',
      user: savedRider,
      filename: profileImage,
      url: `/uploads/${profileImage}`,
    };
  }
}
