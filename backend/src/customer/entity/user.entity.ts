import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  Index,
} from 'typeorm';

import { Order } from './order.entity';
import { Cart } from './cart.entity';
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

  @Column({
    default: 'customer',
  })
  role!: UserRole;

  @OneToMany(() => Order, (order) => order.customer)
  orders!: Order[];

  @OneToMany(() => Cart, (cart) => cart.customer)
  carts!: Cart[];
}
