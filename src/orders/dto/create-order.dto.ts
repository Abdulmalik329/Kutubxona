import { ApiProperty } from "@nestjs/swagger";
import { IsNumber, IsNotEmpty, IsEnum, IsOptional } from "class-validator";

export class CreateOrderDto {
  @ApiProperty({ example: 1, description: "Buyurtma qilgan mijoz IDsi" })
  @IsNumber()
  @IsNotEmpty()
  customerId: number;

  @ApiProperty({
    enum: ["pending", "processing", "shipped", "delivered", "cancelled"],
    example: "pending",
  })
  @IsEnum(["pending", "processing", "shipped", "delivered", "cancelled"])
  status: string;

  // Total (summa) DTO orqali olinmaydi, u Service da hisoblanishi kerak.
  // order_date ham service'da `new Date()` qilib olinadi.
}
