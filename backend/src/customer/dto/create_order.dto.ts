import { Type } from 'class-transformer';
import {
  IsIn,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

export const paymentMethods = [
  'cash_on_delivery',
  'demo_card',
  'demo_mobile',
] as const;

export class DemoPaymentDetailsDto {
  @IsOptional()
  @IsString()
  cardNumber?: string;

  @IsOptional()
  @IsString()
  expiry?: string;

  @IsOptional()
  @IsString()
  cvc?: string;

  @IsOptional()
  @IsString()
  mobileNumber?: string;

  @IsOptional()
  @IsString()
  pin?: string;
}

export class CreateOrderDto {
  @IsNotEmpty()
  @IsString()
  shippingAddress!: string;

  @IsIn(paymentMethods)
  paymentMethod!: (typeof paymentMethods)[number];

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => DemoPaymentDetailsDto)
  paymentDetails?: DemoPaymentDetailsDto;
}
