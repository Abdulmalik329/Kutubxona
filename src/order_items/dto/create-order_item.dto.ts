import { ApiProperty } from "@nestjs/swagger";
import { IsNumber, IsNotEmpty, IsInt, Min } from "class-validator";

export class CreateOrderItemDto {
  @ApiProperty({ example: 1 })
  @IsNumber()
  @IsNotEmpty()
  orderId: number;

  @ApiProperty({ example: 1 })
  @IsNumber()
  @IsNotEmpty()
  editionId: number;

  @ApiProperty({ example: 2 })
  @IsInt()
  @Min(1)
  quantity: number;

  // unit_price DTO dan olinmaydi. U Service'da EditionId bo'yicha bazadan olinishi kerak.
}
