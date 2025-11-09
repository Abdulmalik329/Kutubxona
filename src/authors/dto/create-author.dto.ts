import { ApiProperty } from "@nestjs/swagger";
import { IsString, IsOptional, IsNotEmpty, MaxLength } from "class-validator";

export class CreateAuthorDto {
  @ApiProperty({ description: "Author's first name", maxLength: 50 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  first_name: string;

  @ApiProperty({ description: "Author's last name", maxLength: 50 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  last_name: string;


  @ApiProperty({
    description: "Short biography of the author",
    required: false,
  })
  @IsString()
  @IsOptional()
  bio?: string;

  @ApiProperty({
    description: "Author's country",
    maxLength: 50,
    required: false,
  })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  country?: string;
}
