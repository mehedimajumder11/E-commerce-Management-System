import { IsIn } from 'class-validator';

export const deliveryStatuses = [
  'Picked Up',
  'In Transit',
  'Delivered',
  'Failed',
] as const;

export class UpdateDeliveryStatusDto {
  @IsIn(deliveryStatuses)
  status!: (typeof deliveryStatuses)[number];
}
