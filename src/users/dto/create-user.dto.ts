import { ApiProperty } from "@nestjs/swagger";
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  Length,
} from "class-validator";

export class CreateUserDto {
  @ApiProperty()
  @IsNotEmpty()
  @Length(3, 50)
  username: string;

  @ApiProperty()
  @IsEmail()
  email: string;

  @ApiProperty()
  @IsNotEmpty()
  @Length(6, 100)
  password: string;

  @ApiProperty({ required: false })
  @IsOptional()
  full_name?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  address?: string;

  @ApiProperty({ enum: ["admin", "user"], required: false })
  @IsOptional()
  @IsEnum(["admin", "user"])
  role?: "admin" | "user";

  @ApiProperty({ enum: ["active", "blocked"], required: false })
  @IsOptional()
  @IsEnum(["active", "blocked"])
  status?: "active" | "blocked";
}
