import { ApiProperty } from "@nestjs/swagger";
import { IsString, IsNotEmpty, IsOptional } from "class-validator";

export class CreateAuthorDto {
  @ApiProperty({ example: "Alisher" })
  @IsString()
  @IsNotEmpty()
  first_name: string;

  @ApiProperty({ example: "Navoiy", required: false })
  @IsOptional()
  @IsString()
  last_name?: string;

  @ApiProperty({ example: "Buyuk o'zbek shoiri...", required: false })
  @IsOptional()
  @IsString()
  bio?: string;
}
