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
import { EditionsService } from "./editions.service";
import { CreateEditionDto } from "./dto/create-edition.dto";
import { UpdateEditionDto } from "./dto/update-edition.dto";
import { ApiTags, ApiOperation, ApiBearerAuth } from "@nestjs/swagger";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { Roles } from "../common/decorators/roles.decorator";

@ApiTags("Editions")
@Controller("editions")
// @UseGuards(JwtAuthGuard, RolesGuard) // Barcha endpointlar himoyalangan
@ApiBearerAuth("JWT-Auth")
export class EditionsController {
  constructor(private readonly editionsService: EditionsService) {}

  @Post()
  @Roles("admin", "employee")
  @ApiOperation({ summary: "Create new edition (Admin/Employee)" })
  create(@Body() createEditionDto: CreateEditionDto) {
    return this.editionsService.create(createEditionDto);
  }

  @Get()
  @Roles("admin", "employee")
  @ApiOperation({ summary: "Get all editions (Admin/Employee)" })
  findAll() {
    return this.editionsService.findAll();
  }

  @Get(":id")
  @Roles("admin", "employee")
  @ApiOperation({ summary: "Get edition by ID (Admin/Employee)" })
  findOne(@Param("id", ParseIntPipe) id: number) {
    return this.editionsService.findOne(id);
  }

  @Put(":id")
  @Roles("admin", "employee")
  @ApiOperation({ summary: "Update edition by ID (Admin/Employee)" })
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() updateEditionDto: UpdateEditionDto
  ) {
    return this.editionsService.update(id, updateEditionDto);
  }

  @Delete(":id")
  @Roles("admin")
  @ApiOperation({ summary: "Delete edition by ID (Admin only)" })
  async remove(@Param("id", ParseIntPipe) id: number) {
    await this.editionsService.remove(id);
    return { message: `Edition with ID ${id} deleted successfully.` };
  }
}
