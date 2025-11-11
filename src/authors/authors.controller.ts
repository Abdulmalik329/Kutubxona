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
import { AuthorsService } from "./authors.service";
import { CreateAuthorDto } from "./dto/create-author.dto";
import { UpdateAuthorDto } from "./dto/update-author.dto";
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
} from "@nestjs/swagger";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { Roles } from "../common/decorators/roles.decorator";

@ApiTags("Authors")
@Controller("authors")
export class AuthorsController {
  constructor(private readonly authorsService: AuthorsService) {}

  @Post()
  // @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin", "employee")
  @ApiBearerAuth("JWT-Auth")
  @ApiOperation({ summary: "Create new author (Admin/Employee)" })
  create(@Body() createAuthorDto: CreateAuthorDto) {
    return this.authorsService.create(createAuthorDto);
  }

  @Get()
  @ApiOperation({ summary: "Get all authors" })
  findAll() {
    return this.authorsService.findAll();
  }

  @Get(":id")
  @ApiOperation({ summary: "Get author by ID" })
  findOne(@Param("id", ParseIntPipe) id: number) {
    return this.authorsService.findOne(id);
  }

  // TO'LIQ PUT ENDPOINT
  @Put(":id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin", "employee")
  @ApiBearerAuth("JWT-Auth")
  @ApiOperation({ summary: "Update author by ID (Admin/Employee)" })
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() updateAuthorDto: UpdateAuthorDto
  ) {
    return this.authorsService.update(id, updateAuthorDto);
  }

  // TO'LIQ DELETE ENDPOINT
  @Delete(":id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin")
  @ApiBearerAuth("JWT-Auth")
  @ApiOperation({ summary: "Delete author by ID (Admin only)" })
  async remove(@Param("id", ParseIntPipe) id: number) {
    await this.authorsService.remove(id);
    return { message: `Author with ID ${id} deleted successfully.` };
  }
}
