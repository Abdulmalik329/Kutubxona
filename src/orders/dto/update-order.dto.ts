import { ApiProperty, PartialType } from "@nestjs/swagger";
import { CreateOrderDto } from "./create-order.dto";
import { IsNumber, IsOptional } from "class-validator";

// UpdateOrderDto statusni o'zgartirish yoki xodim biriktirish uchun
export class UpdateOrderDto extends PartialType(CreateOrderDto) {
  @ApiProperty({
    example: 2,
    description: "Buyurtmani qayta ishlayotgan xodim IDsi",
    required: false,
  })
  @IsNumber()
  @IsOptional()
  employeeId?: number;
}
