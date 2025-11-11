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
  Query,
  DefaultValuePipe,
} from "@nestjs/common";
import { BooksService } from "./books.service";
import { CreateBookDto } from "./dto/create-book.dto";
import { UpdateBookDto } from "./dto/update-book.dto";
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
  ApiQuery,
} from "@nestjs/swagger";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { Roles } from "../common/decorators/roles.decorator";

@ApiTags("Books")
@Controller("books")
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  @Post()
  // @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin", "employee")
  @ApiBearerAuth("JWT-Auth")
  @ApiOperation({ summary: "Create new book (Admin/Employee)" })
  @ApiResponse({ status: 201, description: "Book successfully created" })
  @ApiResponse({ status: 400, description: "Bad request" })
  @ApiResponse({ status: 401, description: "Unauthorized" })
  @ApiResponse({ status: 403, description: "Forbidden" })
  async create(@Body() createBookDto: CreateBookDto) {
    const book = await this.booksService.create(createBookDto);
    return {
      success: true,
      message: "Book created successfully",
      data: book,
    };
  }
  @Get()
  @ApiOperation({ summary: "Get all books with pagination and filters" })
  @ApiQuery({
    name: "page",
    required: false,
    type: Number,
    description: "Page number (default: 1)",
  })
  @ApiQuery({
    name: "limit",
    required: false,
    type: Number,
    description: "Items per page (default: 10)",
  })
  @ApiQuery({
    name: "search",
    required: false,
    type: String,
    description: "Search by book title",
  })
  @ApiQuery({
    name: "publisherId",
    required: false,
    type: Number,
    description: "Filter by publisher ID",
  })
  @ApiQuery({
    name: "language",
    required: false,
    type: String,
    description: "Filter by language",
  })
  @ApiResponse({
    status: 200,
    description: "Books retrieved successfully with pagination",
    schema: {
      example: {
        success: true,
        data: [
          {
            id: 1,
            title: "Xamsa",
            summary: "Epic poem",
            language: "Uzbek",
            publication_year: 1411,
            publisherId: 1,
            created_at: "2025-11-11T10:30:00Z",
          },
        ],
        total: 100,
        page: 1,
        limit: 10,
        totalPages: 10,
      },
    },
  })
  async findAll(
    @Query("page", new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query("limit", new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query("search") search?: string,
    @Query("publisherId", new DefaultValuePipe(null)) publisherId?: number,
    @Query("language") language?: string
  ) {
    const query = {
      page,
      limit,
      search,
      publisherId,
      language,
    };
    const books = await this.booksService.findAll(query);
    return {
      success: true,
      data: books.data,
      total: books.total,
      page: books.page,
      limit: books.limit,
      totalPages: books.totalPages,
    };
  }

  @Get(":id")
  @ApiOperation({ summary: "Get book by ID (with publisher and editions)" })
  @ApiResponse({ status: 404, description: "Book not found" })
  async findOne(@Param("id", ParseIntPipe) id: number) {
    const book = await this.booksService.findOne(id);
    return {
      success: true,
      data: book,
    };
  }

  @Put(":id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin", "employee")
  @ApiBearerAuth("JWT-Auth")
  @ApiOperation({ summary: "Update book by ID (Admin/Employee)" })
  @ApiResponse({ status: 404, description: "Book not found" })
  async update(
    @Param("id", ParseIntPipe) id: number,
    @Body() updateBookDto: UpdateBookDto
  ) {
    const book = await this.booksService.update(id, updateBookDto);
    return {
      success: true,
      message: "Book updated successfully",
      data: book,
    };
  }

  @Delete(":id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin")
  @ApiBearerAuth("JWT-Auth")
  @ApiOperation({ summary: "Delete book by ID (Admin only)" })
  @ApiResponse({ status: 404, description: "Book not found" })
  async remove(@Param("id", ParseIntPipe) id: number) {
    await this.booksService.remove(id);
    return {
      success: true,
      message: `Book with ID ${id} deleted successfully`,
    };
  }

  // Aqlli so'rovlar uchun yangi endpointlar qo'shildi
  // 1. Publisher va language bo'yicha qidirish
  @Get("filter/publisher-language")
  @ApiOperation({ summary: "Get books by publisher and language" })
  @ApiQuery({ name: "publisherId", required: true, type: Number })
  @ApiQuery({ name: "language", required: true, type: String })
  async findByPublisherAndLanguage(
    @Query("publisherId", ParseIntPipe) publisherId: number,
    @Query("language") language: string
  ) {
    const books = await this.booksService.findByPublisherAndLanguage(
      publisherId,
      language
    );
    return { success: true, data: books };
  }

  // 2. Category va author bo'yicha qidirish
  @Get("filter/category-author")
  @ApiOperation({ summary: "Get books by category and author" })
  @ApiQuery({ name: "categoryId", required: true, type: Number })
  @ApiQuery({ name: "authorId", required: true, type: Number })
  async findByCategoryAndAuthor(
    @Query("categoryId", ParseIntPipe) categoryId: number,
    @Query("authorId", ParseIntPipe) authorId: number
  ) {
    const books = await this.booksService.findByCategoryAndAuthor(
      categoryId,
      authorId
    );
    return { success: true, data: books };
  }

  // 3. Publication year range + language filter
  @Get("filter/year-range-language")
  @ApiOperation({ summary: "Get books by publication year range and language" })
  @ApiQuery({ name: "minYear", required: true, type: Number })
  @ApiQuery({ name: "maxYear", required: true, type: Number })
  @ApiQuery({ name: "language", required: false, type: String })
  async findByYearRangeAndLanguage(
    @Query("minYear", ParseIntPipe) minYear: number,
    @Query("maxYear", ParseIntPipe) maxYear: number,
    @Query("language") language?: string
  ) {
    const books = await this.booksService.findByYearRangeAndLanguage(
      minYear,
      maxYear,
      language
    );
    return { success: true, data: books };
  }

  // // 4. Recent books filtered by category
  // @Get("recent/category/:categoryId")
  // @ApiOperation({ summary: "Get recent books by category" })
  // async findRecentByCategory(
  //   @Param("categoryId", ParseIntPipe) categoryId: number,
  //   @Query("limit", new DefaultValuePipe(10), ParseIntPipe) limit: number
  // ) {
  //   const books = await this.booksService.findRecentByCategory(
  //     categoryId,
  //     limit
  //   );
  //   return { success: true, data: books };
  // }
}
