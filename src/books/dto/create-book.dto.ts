import { ApiProperty } from "@nestjs/swagger";
import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  MaxLength,
  IsInt,
  Min,
} from "class-validator";

export class CreateBookDto {
  @ApiProperty({ example: "Xamsa" })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title: string;

  @ApiProperty({ example: 1 })
  @IsNumber()
  @IsNotEmpty()
  publisherId: number;

  @ApiProperty({ example: "Dostonlar to'plami...", required: false })
  @IsOptional()
  @IsString()
  summary?: string;

  @ApiProperty({ example: "O'zbek", required: false })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  language?: string;

  @ApiProperty({ example: 1483, required: false })
  @IsOptional()
  @IsInt()
  @Min(1000)
  publication_year?: number;
}
