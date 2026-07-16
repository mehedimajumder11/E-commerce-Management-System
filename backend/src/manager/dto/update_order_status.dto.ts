import { IsIn } from 'class-validator';

export class UpdateOrderStatusDto {
  @IsIn([
    'Pending',
    'Processing',
    'Assigned',
    'Picked Up',
    'In Transit',
    'Shipped',
    'Delivered',
    'Failed',
    'Cancelled',
  ])
  status!: string;
}
