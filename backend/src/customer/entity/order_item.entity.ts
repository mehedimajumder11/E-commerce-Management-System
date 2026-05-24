import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
} from 'typeorm';

import { Order } from './order.entity';
import { Product } from './product.entity';

@Entity()
export class OrderItem {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  quantity!: number;

  @Column()
  price!: number;

  @ManyToOne(
    () => Order,
    (order) => order.items,
  )
  order!: Order;

  @ManyToOne(() => Product)
  product!: Product;
}