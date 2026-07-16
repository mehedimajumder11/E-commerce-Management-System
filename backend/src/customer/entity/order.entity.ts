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

  @Column({ default: 'cash_on_delivery' })
  paymentMethod!: string;

  @Column({ default: 'Pending' })
  paymentStatus!: string;

  @Column({ type: 'varchar', nullable: true })
  paymentReference!: string | null;

  @Column({ type: 'int', nullable: true })
  riderRating!: number | null;

  @ManyToOne(() => User, (user) => user.orders)
  customer!: User;

  @ManyToOne(() => User, (user) => user.deliveries, { nullable: true })
  rider!: User | null;

  @OneToMany(() => OrderItem, (item) => item.order, {
    cascade: true,
  })
  items!: OrderItem[];
}
