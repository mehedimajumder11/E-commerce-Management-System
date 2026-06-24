import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, Min } from 'class-validator';

export class AddCartDto {
  @IsNotEmpty()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  productId!: number;

  @IsNotEmpty()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  quantity!: number;
}
