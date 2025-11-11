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
import { InventoryService } from "./inventory.service";
import { CreateInventoryDto } from "./dto/create-inventory.dto";
import { UpdateInventoryDto } from "./dto/update-inventory.dto";
import { ApiTags, ApiOperation, ApiBearerAuth } from "@nestjs/swagger";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { Roles } from "../common/decorators/roles.decorator";

@ApiTags("Inventory")
@Controller("inventory")
// @UseGuards(JwtAuthGuard, RolesGuard) // Barcha endpointlar himoyalangan
@ApiBearerAuth("JWT-Auth")
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Post()
  @Roles("admin", "employee")
  @ApiOperation({ summary: "Add inventory item (Admin/Employee)" })
  create(@Body() createInventoryDto: CreateInventoryDto) {
    return this.inventoryService.create(createInventoryDto);
  }

  @Get()
  @Roles("admin", "employee")
  @ApiOperation({ summary: "Get all inventory items (Admin/Employee)" })
  findAll() {
    return this.inventoryService.findAll();
  }

  @Get(":id")
  @Roles("admin", "employee")
  @ApiOperation({ summary: "Get inventory item by ID (Admin/Employee)" })
  findOne(@Param("id", ParseIntPipe) id: number) {
    return this.inventoryService.findOne(id);
  }

  @Put(":id")
  @Roles("admin", "employee")
  @ApiOperation({ summary: "Update inventory item by ID (Admin/Employee)" })
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() updateInventoryDto: UpdateInventoryDto
  ) {
    return this.inventoryService.update(id, updateInventoryDto);
  }

  @Delete(":id")
  @Roles("admin")
  @ApiOperation({ summary: "Delete inventory item by ID (Admin only)" })
  async remove(@Param("id", ParseIntPipe) id: number) {
    await this.inventoryService.remove(id);
    return { message: `Inventory item with ID ${id} deleted successfully.` };
  }
}
