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
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
} from "@nestjs/swagger";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { Roles } from "../common/decorators/roles.decorator";
import { BookAuthorsService } from "./book_authors.service";
import { BookAuthor } from "./entities/book_author.entity";
import { CreateBookAuthorDto, UpdateBookAuthorDto } from "./dto/create-book_author.dto";

@ApiTags("Book Authors")
@Controller("book-authors")
// @UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth("JWT-Auth")
export class BookAuthorsController {
  constructor(private readonly bookAuthorsService: BookAuthorsService) {}

  @Post()
  @Roles("admin", "employee")
  @ApiOperation({ summary: "Create new book-author relationship" })
  @ApiResponse({
    status: 201,
    description: "Relationship created successfully",
    type: BookAuthor,
  })
  @ApiResponse({ status: 404, description: "Author not found" })
  @ApiResponse({
    status: 409,
    description: "Author already associated with this book",
  })
  create(@Body() createBookAuthorDto: CreateBookAuthorDto) {
    return this.bookAuthorsService.create(createBookAuthorDto);   
  }

  @Get()
  @Roles("admin", "employee")
  @ApiOperation({ summary: "Get all book-author relationships" })
  @ApiResponse({ status: 200, type: [BookAuthor] })
  findAll() {
    return this.bookAuthorsService.findAll();
  }

  @Get(":id")
  @Roles("admin", "employee")
  @ApiOperation({ summary: "Get relationship by ID" })
  @ApiResponse({ status: 200, type: BookAuthor })
  @ApiResponse({ status: 404, description: "Relationship not found" })
  findOne(@Param("id", ParseIntPipe) id: number) {
    return this.bookAuthorsService.findOne(id);
  }

  @Put(":id")
  @Roles("admin", "employee")
  @ApiOperation({ summary: "Update relationship" })
  @ApiResponse({ status: 200, type: BookAuthor })
  @ApiResponse({ status: 404, description: "Relationship not found" })
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() updateBookAuthorDto: UpdateBookAuthorDto
  ) {
    return this.bookAuthorsService.update(id, updateBookAuthorDto);
  }

  @Delete(":id")
  @Roles("admin")
  @ApiOperation({ summary: "Delete relationship by ID" })
  @ApiResponse({
    status: 200,
    description: "Relationship deleted successfully",
  })
  @ApiResponse({ status: 404, description: "Relationship not found" })
  async remove(@Param("id", ParseIntPipe) id: number) {
    await this.bookAuthorsService.remove(id);
    return { message: `Relationship with ID ${id} deleted successfully.` };
  }

  @Get("book/:bookId")
  @Roles("admin", "employee", "customer")
  @ApiOperation({ summary: "Get authors by book ID" })
  @ApiResponse({ status: 200, type: [BookAuthor] })
  findByBook(@Param("bookId", ParseIntPipe) bookId: number) {
    return this.bookAuthorsService.findByBook(bookId);
  }

  // @Get("author/:authorId")
  // @Roles("admin", "employee", "customer")
  // @ApiOperation({ summary: "Get books by author ID" })
  // @ApiResponse({ status: 200, type: [BookAuthor] })
  // findByAuthor(@Param("authorId", ParseIntPipe) authorId: number) {
  //   return this.bookAuthorsService.findByAuthor(authorId);
  // }

  // @Get("book/:bookId/primary")
  // @Roles("admin", "employee", "customer")
  // @ApiOperation({ summary: "Get primary author for book" })
  // @ApiResponse({ status: 200, type: BookAuthor })
  // getPrimaryAuthor(@Param("bookId", ParseIntPipe) bookId: number) {
  //   return this.bookAuthorsService.getPrimaryAuthor(bookId);
  // }
}
