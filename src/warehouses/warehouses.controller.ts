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
import { WarehousesService } from "./warehouses.service";
import { CreateWarehouseDto } from "./dto/create-warehouse.dto";
import { UpdateWarehouseDto } from "./dto/update-warehouse.dto";
import { ApiTags, ApiOperation, ApiBearerAuth } from "@nestjs/swagger";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { Roles } from "../common/decorators/roles.decorator";

@ApiTags("Warehouses")
@Controller("warehouses")
// @UseGuards(JwtAuthGuard, RolesGuard) // Barcha endpointlar himoyalangan
@ApiBearerAuth("JWT-Auth")
export class WarehousesController {
  constructor(private readonly warehousesService: WarehousesService) {}

  @Post()
  @Roles("admin", "employee")
  @ApiOperation({ summary: "Create new warehouse (Admin/Employee)" })
  create(@Body() createWarehouseDto: CreateWarehouseDto) {
    return this.warehousesService.create(createWarehouseDto);
  }

  @Get()
  @Roles("admin", "employee")
  @ApiOperation({ summary: "Get all warehouses (Admin/Employee)" })
  findAll() {
    return this.warehousesService.findAll();
  }

  @Get(":id")
  @Roles("admin", "employee")
  @ApiOperation({ summary: "Get warehouse by ID (Admin/Employee)" })
  findOne(@Param("id", ParseIntPipe) id: number) {
    return this.warehousesService.findOne(id);
  }

  @Put(":id")
  @Roles("admin", "employee")
  @ApiOperation({ summary: "Update warehouse by ID (Admin/Employee)" })
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() updateWarehouseDto: UpdateWarehouseDto
  ) {
    return this.warehousesService.update(id, updateWarehouseDto);
  }

  @Delete(":id")
  @Roles("admin")
  @ApiOperation({ summary: "Delete warehouse by ID (Admin only)" })
  async remove(@Param("id", ParseIntPipe) id: number) {
    await this.warehousesService.remove(id);
    return { message: `Warehouse with ID ${id} deleted successfully.` };
  }
}
