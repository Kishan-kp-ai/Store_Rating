import { IsInt, IsNotEmpty, IsUUID, Min, Max } from 'class-validator';

export class CreateRatingDto {
  @IsUUID('4', { message: 'Store ID must be a valid UUID' })
  @IsNotEmpty({ message: 'Store ID is required' })
  storeId: string;

  @IsInt({ message: 'Rating must be an integer' })
  @Min(1, { message: 'Rating must be at least 1' })
  @Max(5, { message: 'Rating must not exceed 5' })
  rating: number;
}
