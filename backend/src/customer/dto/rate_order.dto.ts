import { Type } from 'class-transformer';
import {
  IsArray,
  IsInt,
  IsOptional,
  Max,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';

export class ProductRatingDto {
  @Type(() => Number)
  @IsInt()
  orderItemId!: number;

  @ValidateIf((item: ProductRatingDto) => item.rating !== null)
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  rating!: number | null;
}

export class RateOrderDto {
  @IsOptional()
  @ValidateIf((order: RateOrderDto) => order.riderRating !== null)
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  riderRating?: number | null;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductRatingDto)
  productRatings?: ProductRatingDto[];
}
