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
import { PublishersService } from "./publishers.service";
import { CreatePublisherDto } from "./dto/create-publisher.dto";
import { UpdatePublisherDto } from "./dto/update-publisher.dto";
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
} from "@nestjs/swagger";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { Roles } from "../common/decorators/roles.decorator";

@ApiTags("Publishers")
@Controller("publishers")
export class PublishersController {
  constructor(private readonly publishersService: PublishersService) {}

  @Post()
  // @UseGuards(JwtAuthGuard, RolesGuard)
  // @Roles("admin", "employee")
  @ApiBearerAuth("JWT-Auth")
  @ApiOperation({ summary: "Create new publisher (Admin/Employee)" })
  create(@Body() createPublisherDto: CreatePublisherDto) {
    return this.publishersService.create(createPublisherDto);
  }

  @Get()
  @ApiOperation({ summary: "Get all publishers" })
  findAll() {
    return this.publishersService.findAll();
  }

  @Get(":id")
  @ApiOperation({ summary: "Get publisher by ID" })
  findOne(@Param("id", ParseIntPipe) id: number) {
    return this.publishersService.findOne(id);
  }

  @Put(":id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin", "employee")
  @ApiBearerAuth("JWT-Auth")
  @ApiOperation({ summary: "Update publisher by ID (Admin/Employee)" })
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() updatePublisherDto: UpdatePublisherDto
  ) {
    return this.publishersService.update(id, updatePublisherDto);
  }

  @Delete(":id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin")
  @ApiBearerAuth("JWT-Auth")
  @ApiOperation({ summary: "Delete publisher by ID (Admin only)" })
  async remove(@Param("id", ParseIntPipe) id: number) {
    await this.publishersService.remove(id);
    return { message: `Publisher with ID ${id} deleted successfully.` };
  }
}
