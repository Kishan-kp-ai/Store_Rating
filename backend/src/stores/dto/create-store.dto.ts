import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MinLength,
  MaxLength,
  IsUUID,
} from 'class-validator';

export class CreateStoreDto {
  @IsString()
  @IsNotEmpty({ message: 'Store name is required' })
  @MinLength(20, { message: 'Store name must be at least 20 characters' })
  @MaxLength(60, { message: 'Store name must not exceed 60 characters' })
  name: string;

  @IsEmail({}, { message: 'Please provide a valid email address' })
  @IsNotEmpty({ message: 'Email is required' })
  email: string;

  @IsString()
  @IsNotEmpty({ message: 'Address is required' })
  @MaxLength(400, { message: 'Address must not exceed 400 characters' })
  address: string;

  @IsUUID('4', { message: 'Owner ID must be a valid UUID' })
  @IsNotEmpty({ message: 'Owner ID is required' })
  ownerId: string;
}
