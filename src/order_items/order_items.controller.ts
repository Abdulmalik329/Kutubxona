import {
  Controller,
  Post,
  Body,
  Put,
  Param,
  Delete,
  UseGuards,
  ParseIntPipe,
} from "@nestjs/common";
import { OrderItemsService } from "./order_items.service";
import { CreateOrderItemDto } from "./dto/create-order_item.dto";
import { UpdateOrderItemDto } from "./dto/update-order_item.dto";
import { ApiTags, ApiOperation, ApiBearerAuth } from "@nestjs/swagger";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { Roles } from "../common/decorators/roles.decorator";

@ApiTags("Order Items")
@Controller("order-items")
// @UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth("JWT-Auth")
export class OrderItemsController {
  constructor(private readonly orderItemsService: OrderItemsService) {}

  @Post()
  @Roles("admin", "employee", "customer")
  @ApiOperation({ summary: "Add item to order" })
  create(@Body() createDto: CreateOrderItemDto) {
    return this.orderItemsService.create(createDto);
  }

  @Put(":id")
  @Roles("admin", "employee", "customer")
  @ApiOperation({ summary: "Update item quantity in order" })
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() updateDto: UpdateOrderItemDto
  ) {
    return this.orderItemsService.update(id, updateDto.quantity);
  }

  @Delete(":id")
  @Roles("admin", "employee", "customer")
  @ApiOperation({ summary: "Remove item from order" })
  async remove(@Param("id", ParseIntPipe) id: number) {
    await this.orderItemsService.remove(id);
    return { message: `OrderItem with ID ${id} deleted successfully.` };
  }
}
