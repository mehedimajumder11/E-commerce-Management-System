import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

import { User } from './user.entity';

@Entity()
export class Product {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  name!: string;

  @Column('text')
  description!: string;

  @Column()
  price!: number;

  @Column()
  stock!: number;

  @Column({ nullable: true })
  image!: string;

  @ManyToOne(() => User, (user) => user.products, { nullable: true })
  manager!: User | null;
}
