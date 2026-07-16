import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  Index,
} from 'typeorm';

import { Order } from './order.entity';
import { Cart } from './cart.entity';
import { Product } from './product.entity';
import type { UserRole } from '../../auth/user-role';

@Entity()
@Index(['email', 'role'], { unique: true })
export class User {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  name!: string;

  @Column()
  email!: string;

  @Column({ select: false })
  password!: string;

  // ADD THESE
  @Column()
  phone!: string;

  @Column()
  address!: string;

  @Column({ nullable: true })
  profileImage!: string | null;

  @Column({
    default: 'customer',
  })
  role!: UserRole;

  @Column({ default: true })
  isActive!: boolean;

  @OneToMany(() => Order, (order) => order.customer)
  orders!: Order[];

  @OneToMany(() => Order, (order) => order.rider)
  deliveries!: Order[];

  @OneToMany(() => Cart, (cart) => cart.customer)
  carts!: Cart[];

  @OneToMany(() => Product, (product) => product.manager)
  products!: Product[];
}
