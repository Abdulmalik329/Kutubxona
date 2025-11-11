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
import { CategoriesService } from "./categories.service";
import { CreateCategoryDto } from "./dto/create-category.dto";
import { UpdateCategoryDto } from "./dto/update-category.dto";
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
} from "@nestjs/swagger";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { Roles } from "../common/decorators/roles.decorator";

@ApiTags("Categories")
@Controller("categories")
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}
   
  @Post()
  // @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin", "employee")
  @ApiBearerAuth("JWT-Auth")
  @ApiOperation({ summary: "Create new category (Admin/Employee)" })
  @ApiResponse({ status: 201, description: "Category created." })
  @ApiResponse({ status: 403, description: "Forbidden." })
  create(@Body() createCategoryDto: CreateCategoryDto) {
    return this.categoriesService.create(createCategoryDto);
  }

  @Get()
  @ApiOperation({ summary: "Get all categories" })
  findAll() {
    return this.categoriesService.findAll();
  }

  @Get(":id")
  @ApiOperation({ summary: "Get category by ID" })
  @ApiResponse({ status: 404, description: "Not found." })
  findOne(@Param("id", ParseIntPipe) id: number) {
    return this.categoriesService.findOne(id);
  }

  // TO'LIQ PUT ENDPOINT
  @Put(":id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin", "employee")
  @ApiBearerAuth("JWT-Auth")
  @ApiOperation({ summary: "Update category by ID (Admin/Employee)" })
  @ApiResponse({ status: 404, description: "Not found." })
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() updateCategoryDto: UpdateCategoryDto
  ) {
    return this.categoriesService.update(id, updateCategoryDto);
  }

  // TO'LIQ DELETE ENDPOINT
  @Delete(":id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin")
  @ApiBearerAuth("JWT-Auth")
  @ApiOperation({ summary: "Delete category by ID (Admin only)" })
  @ApiResponse({ status: 200, description: "Category deleted." })
  @ApiResponse({ status: 404, description: "Not found." })
  async remove(@Param("id", ParseIntPipe) id: number) {
    await this.categoriesService.remove(id);
    return { message: `Category with ID ${id} deleted successfully.` };
  }
}
