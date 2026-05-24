import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
} from 'typeorm';

import { Order } from './order.entity';
import { Cart } from './cart.entity';

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  name!: string;

  @Column({ unique: true })
  email!: string;

  @Column()
  password!: string;

  // ADD THESE
  @Column()
  phone!: string;

  @Column()
  address!: string;

  @Column({
    default: 'customer',
  })
  role!: string;

  @OneToMany(() => Order, (order) => order.customer)
  orders!: Order[];

  @OneToMany(() => Cart, (cart) => cart.customer)
  carts!: Cart[];
}