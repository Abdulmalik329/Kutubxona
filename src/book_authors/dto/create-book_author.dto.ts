import { ApiProperty, PartialType } from "@nestjs/swagger";
import {
  IsInt,
  IsEnum,
  IsOptional,
  IsDateString,
  Min,
  Max,
} from "class-validator";

export enum AuthorRole {
  PRIMARY = "primary",
  CO_AUTHOR = "co_author",
  EDITOR = "editor",
  TRANSLATOR = "translator",
}

export class CreateBookAuthorDto {
  @ApiProperty({ example: 1, description: "Book ID" })
  @IsInt()
  book_id: number;

  @ApiProperty({ example: 1, description: "Author ID" })
  @IsInt()
  author_id: number;

  @ApiProperty({ enum: AuthorRole, example: AuthorRole.PRIMARY })
  @IsEnum(AuthorRole)
  role: AuthorRole;

  @ApiProperty({
    example: 30,
    description: "Royalty percentage",
    required: false,
  })
  @IsInt()
  @Min(0)
  @Max(100)
  @IsOptional()
  royalty_percentage?: number;

  @ApiProperty({
    example: "2024-01-01",
    description: "Contract start date",
    required: false,
  })
  @IsDateString()
  @IsOptional()
  contract_start_date?: string;

  @ApiProperty({
    example: "2025-01-01",
    description: "Contract end date",
    required: false,
  })
  @IsDateString()
  @IsOptional()
  contract_end_date?: string;
}

export class UpdateBookAuthorDto extends PartialType(CreateBookAuthorDto) {}
