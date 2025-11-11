import { ApiProperty } from "@nestjs/swagger";
import { IsNumber, IsNotEmpty, IsInt, Min } from "class-validator";

export class CreateInventoryDto {
  @ApiProperty({ example: 1 })
  @IsNumber()
  @IsNotEmpty()
  editionId: number;

  @ApiProperty({ example: 1 })
  @IsNumber()
  @IsNotEmpty()
  warehouseId: number;

  @ApiProperty({ example: 100 })
  @IsInt()
  @Min(0)
  quantity: number;
}
