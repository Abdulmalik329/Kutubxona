import { ApiProperty } from "@nestjs/swagger";
import {
  IsString,
  IsNotEmpty,
  IsEmail,
  IsOptional,
  MaxLength,
} from "class-validator";

export class CreatePublisherDto {
  @ApiProperty({ example: "Sharq Nashriyoti" })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @ApiProperty({ example: "info@sharq.uz", required: false })
  @IsOptional()
  @IsEmail()
  @MaxLength(100)
  email?: string;

  @ApiProperty({
    example: "Toshkent sh., Matbuotchilar ko'chasi",
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  address?: string;

  @ApiProperty({ example: "+998712345678", required: false })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  phone?: string;
}
