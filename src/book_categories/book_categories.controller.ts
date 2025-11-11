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
  HttpCode,
  HttpStatus,
} from "@nestjs/common";

import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
  ApiParam,
} from "@nestjs/swagger";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { Roles } from "../common/decorators/roles.decorator";
import { BookCategoriesService } from "./book_categories.service";
import { BookCategory } from "./entities/book_category.entity";
import { CreateBookCategoryDto, UpdateBookCategoryDto } from "./dto/create-book_category.dto";

@ApiTags("Book Categories")
@Controller("book-categories")
// @UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth("JWT-Auth")
export class BookCategoriesController {
  constructor(private readonly bookCategoriesService: BookCategoriesService) {}

  @Post()
  @Roles("admin", "employee")
  @ApiOperation({ summary: "Create new book category" })
  @ApiResponse({
    status: 201,
    description: "Category created successfully",
    type: BookCategory,
  })
  @ApiResponse({ status: 400, description: "Bad request - validation failed" })
  @ApiResponse({ status: 409, description: "Category name already exists" })
  @ApiResponse({ status: 404, description: "Parent category not found" })
  create(
    @Body() createBookCategoryDto: CreateBookCategoryDto
  ): Promise<BookCategory> {
    return this.bookCategoriesService.create(createBookCategoryDto);
  }

  @Get()
  @Roles("admin", "employee", "customer")
  @ApiOperation({ summary: "Get all book categories" })
  @ApiResponse({ status: 200, type: [BookCategory] })
  findAll(): Promise<BookCategory[]> {
    return this.bookCategoriesService.findAll();
  }

  // @Get("tree")
  // @Roles("admin", "employee", "customer")
  // @ApiOperation({ summary: "Get category tree structure" })
  // @ApiResponse({ status: 200 })
  // getCategoryTree(): Promise<any[]> {
  //   return this.bookCategoriesService.getCategoryTree();
  // }

  // @Get("top-level")
  // @Roles("admin", "employee", "customer")
  // @ApiOperation({ summary: "Get top level categories (no parent)" })
  // @ApiResponse({ status: 200, type: [BookCategory] })
  // getTopLevelCategories(): Promise<BookCategory[]> {
  //   return this.bookCategoriesService.getTopLevelCategories();
  // }

  // @Get(":id")
  // @Roles("admin", "employee", "customer")
  // @ApiOperation({ summary: "Get category by ID" })
  // @ApiParam({ name: "id", type: Number, example: 1 })
  // @ApiResponse({ status: 200, type: BookCategory })
  // @ApiResponse({ status: 404, description: "Category not found" })
  // findOne(@Param("id", ParseIntPipe) id: number): Promise<BookCategory> {
  //   return this.bookCategoriesService.findOne(id);
  // }

  // @Get(":id/subcategories")
  // @Roles("admin", "employee", "customer")
  // @ApiOperation({ summary: "Get subcategories by parent ID" })
  // @ApiParam({ name: "id", type: Number, example: 1 })
  // @ApiResponse({ status: 200, type: [BookCategory] })
  // @ApiResponse({ status: 404, description: "Parent category not found" })
  // getSubcategories(
  //   @Param("id", ParseIntPipe) id: number
  // ): Promise<BookCategory[]> {
  //   return this.bookCategoriesService.getSubcategories(id);
  // }

  // @Get("book/:bookId")
  // @Roles("admin", "employee", "customer")
  // @ApiOperation({ summary: "Get categories by book ID" })
  // @ApiParam({ name: "bookId", type: Number, example: 1 })
  // @ApiResponse({ status: 200, type: [BookCategory] })
  // getCategoriesByBook(
  //   @Param("bookId", ParseIntPipe) bookId: number
  // ): Promise<BookCategory[]> {
  //   return this.bookCategoriesService.getCategoriesByBook(bookId);
  // }

  @Put(":id")
  @Roles("admin", "employee")
  @ApiOperation({ summary: "Update category" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiResponse({ status: 200, type: BookCategory })
  @ApiResponse({ status: 404, description: "Category not found" })
  @ApiResponse({ status: 400, description: "Circular reference detected" })
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() updateBookCategoryDto: UpdateBookCategoryDto
  ): Promise<BookCategory> {
    return this.bookCategoriesService.update(id, updateBookCategoryDto);
  }

  @Post(":categoryId/book/:bookId")
  @Roles("admin", "employee")
  @ApiOperation({ summary: "Add book to category" })
  @ApiParam({ name: "categoryId", type: Number, example: 1 })
  @ApiParam({ name: "bookId", type: Number, example: 1 })
  @ApiResponse({ status: 201, type: BookCategory })
  @ApiResponse({ status: 404, description: "Category or book not found" })
  addBookToCategory(
    @Param("categoryId", ParseIntPipe) categoryId: number,
    @Param("bookId", ParseIntPipe) bookId: number
  ): Promise<BookCategory> {
    return this.bookCategoriesService.addBookToCategory(categoryId, bookId);
  }

  @Delete(":id")
  @Roles("admin")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: "Delete category by ID" })
  @ApiParam({ name: "id", type: Number, example: 1 })
  @ApiResponse({ status: 204, description: "Category deleted successfully" })
  @ApiResponse({ status: 404, description: "Category not found" })
  @ApiResponse({
    status: 409,
    description: "Cannot delete category with subcategories or book references",
  })
  async remove(@Param("id", ParseIntPipe) id: number): Promise<void> {
    await this.bookCategoriesService.remove(id);
  }
}
