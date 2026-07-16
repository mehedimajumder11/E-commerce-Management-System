import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from '../customer/entity/order.entity';
import { Product } from '../customer/entity/product.entity';
import { User } from '../customer/entity/user.entity';
import { UserRole } from '../auth/user-role';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User) private userRepo: Repository<User>,
    @InjectRepository(Order) private orderRepo: Repository<Order>,
    @InjectRepository(Product) private productRepo: Repository<Product>,
  ) {}

  getUsers(role?: UserRole) {
    return this.userRepo.find({
      where: role ? { role } : {},
      order: { id: 'DESC' },
    });
  }

  async getDashboard() {
    const [users, products, orders, revenueResult, recentOrders] =
      await Promise.all([
        this.userRepo.find(),
        this.productRepo.count(),
        this.orderRepo.count(),
        this.orderRepo
          .createQueryBuilder('order')
          .select('COALESCE(SUM(order.totalPrice), 0)', 'total')
          .where('order.status = :status', { status: 'Delivered' })
          .getRawOne<{ total: string }>(),
        this.orderRepo.find({
          relations: ['customer', 'rider'],
          order: { id: 'DESC' },
          take: 5,
        }),
      ]);

    const usersByRole = users.reduce<Record<string, number>>((counts, user) => {
      counts[user.role] = (counts[user.role] ?? 0) + 1;
      return counts;
    }, {});

    return {
      totalUsers: users.length,
      activeUsers: users.filter((user) => user.isActive).length,
      totalProducts: products,
      totalOrders: orders,
      deliveredRevenue: Number(revenueResult?.total ?? 0),
      usersByRole,
      recentOrders,
    };
  }

  getOrders() {
    return this.orderRepo.find({
      relations: ['customer', 'rider', 'items', 'items.product'],
      order: { id: 'DESC' },
    });
  }

  async updateStatus(id: number, isActive: boolean, adminId: number) {
    if (id === adminId && !isActive)
      throw new BadRequestException('You cannot disable your own account');
    const user = await this.findUser(id);
    user.isActive = isActive;
    await this.userRepo.save(user);
    return { message: `Account ${isActive ? 'activated' : 'disabled'}` };
  }

  async updateRole(id: number, role: UserRole, adminId: number) {
    if (id === adminId && role !== 'admin')
      throw new BadRequestException('You cannot change your own admin role');
    const user = await this.findUser(id);
    const duplicate = await this.userRepo.findOne({
      where: { email: user.email, role },
    });
    if (duplicate && duplicate.id !== id)
      throw new ConflictException(`This email already has a ${role} account`);
    user.role = role;
    await this.userRepo.save(user);
    return { message: 'Role updated successfully' };
  }

  async deleteUser(id: number, adminId: number) {
    if (id === adminId)
      throw new BadRequestException('You cannot delete your own account');
    const user = await this.findUser(id);
    try {
      await this.userRepo.remove(user);
      return { message: 'User deleted successfully' };
    } catch {
      user.isActive = false;
      await this.userRepo.save(user);
      return { message: 'User has linked records and was disabled instead' };
    }
  }

  private async findUser(id: number) {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }
}
