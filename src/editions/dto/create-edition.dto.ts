import { ApiProperty } from "@nestjs/swagger";
import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  Min,
  IsPositive,
} from "class-validator";

export class CreateEditionDto {
  @ApiProperty({ example: 1 })
  @IsNumber()
  @IsNotEmpty()
  bookId: number;

  @ApiProperty({ example: "978-0-321-76572-3" })
  @IsString()
  @IsNotEmpty()
  isbn: string;

  @ApiProperty({ example: 55000.0 })
  @IsNumber()
  @IsPositive()
  retail_price: number;

  @ApiProperty({ example: "Qattiq muqova", required: false })
  @IsOptional()
  @IsString()
  format?: string;

  @ApiProperty({ example: 450, required: false })
  @IsOptional()
  @Min(1)
  page_count?: number;
}
