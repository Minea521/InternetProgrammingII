import { Type } from 'class-transformer';
import {
  IsArray,
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';

export class CreateReceiptDto {
  @IsString()
  @IsNotEmpty({ message: 'Name must not be empty' })
  name: string;

  @IsNumber()
  @Min(0, { message: 'Price must be a positive number' })
  price: number;

  @IsDateString({}, { message: 'IssuedAt must be a valid date string' })
  issuedAt: string;
}

export class CreateManyReceiptsDto {
  @IsArray({ message: 'Receipts must be an array' })
  @ValidateNested({ each: true })
  @Type(() => CreateReceiptDto)
  receipts: CreateReceiptDto[];
}
