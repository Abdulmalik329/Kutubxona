import { ApiProperty, PartialType } from "@nestjs/swagger";
import {
  IsEmail,
  IsPhoneNumber,
  IsString,
  IsEnum,
  IsBoolean,
  IsOptional,
  MinLength,
  IsNotEmpty,
} from "class-validator";

// user.dto.ts yoki user-roles.enum.ts
export enum UserRole {
  ADMIN = "admin",
  EMPLOYEE = "employee", 
  CUSTOMER = "customer",
  AUTHOR = "author" // "author" emas, "author" bo'lishi kerak
}

export class CreateUserDto {
  @ApiProperty({ example: "John Doe", description: "User full name" })
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  full_name: string;

  @ApiProperty({ example: "john@example.com", description: "User email" })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: "+1234567890", description: "User phone number" })
  @IsPhoneNumber()
  @IsNotEmpty()
  phone: string;

  @ApiProperty({
    example: "password123",
    description: "User password",
    minLength: 6,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  password: string;

  @ApiProperty({ enum: UserRole, example: UserRole.CUSTOMER })
  @IsEnum(UserRole)
  @IsNotEmpty()
  role: UserRole;

  @ApiProperty({
    example: false,
    description: "Is user verified",
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  is_verified?: boolean;
}

export class UpdateUserDto extends PartialType(CreateUserDto) {
  @ApiProperty({ example: "newpassword123", required: false })
  @IsString()
  @MinLength(6)
  @IsOptional()
  password?: string;
}
