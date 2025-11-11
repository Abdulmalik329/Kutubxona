import {
  Controller,
  Get,
  Post,
  Body,
  Put,
  Param,
  Delete,
  UseGuards,
  ParseIntPipe,
} from "@nestjs/common";
import { OrdersService } from "./orders.service";
import { CreateOrderDto } from "./dto/create-order.dto";
import { UpdateOrderDto } from "./dto/update-order.dto";
import { ApiTags, ApiOperation, ApiBearerAuth } from "@nestjs/swagger";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { Roles } from "../common/decorators/roles.decorator";

@ApiTags("Orders")
@Controller("orders")
// @UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth("JWT-Auth")
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @Roles("customer", "admin", "employee") // Mijoz yoki Admin buyurtma yaratishi mumkin
  @ApiOperation({ summary: "Create new order" })
  create(@Body() createOrderDto: CreateOrderDto) {
    return this.ordersService.create(createOrderDto);
  }

  @Get()
  @Roles("admin", "employee")
  @ApiOperation({ summary: "Get all orders (Admin/Employee)" })
  findAll() {
    return this.ordersService.findAll();
  }

  @Get(":id")
  @Roles("admin", "employee", "customer") // Mijoz o'z buyurtmasini ko'rishi mumkin (qo'shimcha tekshiruv kerak)
  @ApiOperation({ summary: "Get order by ID" })
  findOne(@Param("id", ParseIntPipe) id: number) {
    return this.ordersService.findOne(id);
  }

  @Put(":id")
  @Roles("admin", "employee")
  @ApiOperation({
    summary: "Update order status or assign employee (Admin/Employee)",
  })
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() updateOrderDto: UpdateOrderDto
  ) {
    return this.ordersService.update(id, updateOrderDto);
  }

  @Delete(":id")
  @Roles("admin")
  @ApiOperation({ summary: "Delete order by ID (Admin only)" })
  async remove(@Param("id", ParseIntPipe) id: number) {
    await this.ordersService.remove(id);
    return { message: `Order with ID ${id} deleted successfully.` };
  }
}
