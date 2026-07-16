import { IsInt, Min } from 'class-validator';

export class AssignRiderDto {
  @IsInt()
  @Min(1)
  riderId!: number;
}
