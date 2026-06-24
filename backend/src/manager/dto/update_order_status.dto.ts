import { IsIn } from 'class-validator';

export class UpdateOrderStatusDto {
  @IsIn(['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'])
  status!: string;
}
