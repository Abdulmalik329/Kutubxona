import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString, MaxLength, IsOptional } from "class-validator";

export class CreateCategoryDto {
  @ApiProperty({ example: "Badiiy Adabiyot" })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @ApiProperty({
    example: "Dunyo va o'zbek adabiyoti durdonalari",
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;
}
