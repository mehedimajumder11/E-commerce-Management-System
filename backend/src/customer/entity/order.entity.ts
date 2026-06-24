import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
} from 'typeorm';

import { User } from './user.entity';
import { OrderItem } from './order_item.entity';

@Entity()
export class Order {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  totalPrice!: number;

  @Column({ default: 'Pending' })
  status!: string;

  @Column()
  shippingAddress!: string;

  @ManyToOne(() => User, (user) => user.orders)
  customer!: User;

  @OneToMany(() => OrderItem, (item) => item.order, {
    cascade: true,
  })
  items!: OrderItem[];
}
