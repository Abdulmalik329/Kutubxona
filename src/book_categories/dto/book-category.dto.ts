import { ApiProperty } from "@nestjs/swagger";
import { IsString, IsOptional, IsNumber, IsNotEmpty } from "class-validator";

export class CreateBookCategoryDto {
  @ApiProperty({ example: "Science Fiction" })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: "Science fiction books and novels", required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 1, required: false })
  @IsNumber()
  @IsOptional()
  category_id?: number;

  @ApiProperty({ example: 1, required: false })
  @IsNumber()
  @IsOptional()
  book_id?: number;
}

export class UpdateBookCategoryDto {
  @ApiProperty({ example: "Science Fiction", required: false })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ example: "Science fiction books and novels", required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 1, required: false, nullable: true })
  @IsNumber()
  @IsOptional()
  category_id?: number | null;

  @ApiProperty({ example: 1, required: false, nullable: true })
  @IsNumber()
  @IsOptional()
  book_id?: number | null;
}
