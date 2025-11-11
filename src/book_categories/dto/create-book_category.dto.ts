import { ApiProperty, PartialType } from "@nestjs/swagger";
import {
  IsString,
  IsOptional,
  MinLength,
  MaxLength,
  IsInt,
  IsNotEmpty,
  ValidateIf,
  IsNumber,
} from "class-validator";

export class CreateBookCategoryDto {
  @ApiProperty({
    example: "Fiction",
    description: "Category name",
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(2, { message: "Name must be at least 2 characters long" })
  @MaxLength(100, { message: "Name cannot be longer than 100 characters" })
  name: string;

  @ApiProperty({
    example: "Fictional books and novels",
    required: false,
  })
  @IsString()
  @IsOptional()
  @MaxLength(1000, {
    message: "Description cannot be longer than 1000 characters",
  })
  description?: string;

  @ApiProperty({
    example: 1,
    description: "Parent category ID",
    required: false,
  })
  @IsInt()
  @IsOptional()
  @ValidateIf((o) => o.category_id !== null && o.category_id !== undefined)
  category_id?: number;

  @ApiProperty({
    example: 1,
    description: "Book ID",
    required: false,
  })
  @IsInt()
  @IsOptional()
  @ValidateIf((o) => o.book_id !== null && o.book_id !== undefined)
  book_id?: number;
}

export class UpdateBookCategoryDto extends PartialType(CreateBookCategoryDto) {}

export class BookCategoryResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: "Fiction" })
  name: string;

  @ApiProperty({ example: "Fictional books and novels", nullable: true })
  description: string | null;

  @ApiProperty({ example: 1, nullable: true })
  category_id: number | null;

  @ApiProperty({ example: 1, nullable: true })
  book_id: number | null;

  @ApiProperty({ example: "2024-01-01T00:00:00.000Z" })
  created_at: Date;

  @ApiProperty({ example: "2024-01-01T00:00:00.000Z" })
  updated_at: Date;

  @ApiProperty({ type: () => BookCategoryResponseDto, nullable: true })
  category?: BookCategoryResponseDto;

  @ApiProperty({ type: () => [BookCategoryResponseDto] })
  children?: BookCategoryResponseDto[];

  @ApiProperty({ type: () => BookCategoryResponseDto, nullable: true })
  book?: BookCategoryResponseDto;

  @ApiProperty({ type: () => [BookCategoryResponseDto] })
  books?: BookCategoryResponseDto[];
}
