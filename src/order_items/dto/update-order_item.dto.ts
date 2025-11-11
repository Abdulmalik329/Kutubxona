import { ApiProperty } from "@nestjs/swagger";
import { IsInt, Min } from "class-validator";

// Odatda faqat miqdorni (quantity) o'zgartirishga ruxsat beriladi
export class UpdateOrderItemDto {
  @ApiProperty({ example: 3 })
  @IsInt()
  @Min(1)
  quantity: number;
}
