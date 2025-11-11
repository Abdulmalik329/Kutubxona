import { ApiProperty } from "@nestjs/swagger";
import { IsString, IsNotEmpty, IsOptional, MaxLength } from "class-validator";

export class CreateWarehouseDto {
  @ApiProperty({ example: "Asosiy Ombor" })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @ApiProperty({ example: "Toshkent sh., Sirg'ali tumani", required: false })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  address?: string;

  @ApiProperty({ example: "+998901234567", required: false })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  phone?: string;
}
