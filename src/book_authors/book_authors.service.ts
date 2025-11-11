import {
  Injectable,
  NotFoundException,
  ConflictException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { User } from "../users/entities/user.entity";
import { BookAuthor } from "./entities/book_author.entity";
import { AuthorRole, CreateBookAuthorDto, UpdateBookAuthorDto } from "./dto/create-book_author.dto";


@Injectable()
export class BookAuthorsService {
  constructor(
    @InjectRepository(BookAuthor)
    private bookAuthorRepository: Repository<BookAuthor>,
    @InjectRepository(User)
    private userRepository: Repository<User>
  ) {}

  async create(createDto: CreateBookAuthorDto): Promise<BookAuthor> {
    // Check if author exists and is an author
    const author = await this.userRepository.findOne({
      where: { id: createDto.author_id, role: "author" },
    });
    if (!author) {
      throw new NotFoundException(
        `Author with ID ${createDto.author_id} not found`
      );
    }
   
    // Check if relationship already exists
    const existingRelation = await this.bookAuthorRepository.findOne({
      where: {
        book_id: createDto.book_id,
        author_id: createDto.author_id,
      },
    });
    if (existingRelation) {
      throw new ConflictException(
        "This author is already associated with this book"
      );
    }

    const bookAuthor = this.bookAuthorRepository.create(createDto);
    return this.bookAuthorRepository.save(bookAuthor);
  }

  async findAll(): Promise<BookAuthor[]> {
    return this.bookAuthorRepository.find({
      relations: ["author"],
      order: { created_at: "DESC" },
    });
  }

  async findOne(id: number): Promise<BookAuthor> {
    const bookAuthor = await this.bookAuthorRepository.findOne({
      where: { id },
      relations: ["author"],
    });

    if (!bookAuthor) {
      throw new NotFoundException(
        `Book-author relationship with ID ${id} not found`
      );
    }

    return bookAuthor;
  }

  async update(
    id: number,
    updateDto: UpdateBookAuthorDto
  ): Promise<BookAuthor> {
    const bookAuthor = await this.findOne(id);

    const updatedBookAuthor = await this.bookAuthorRepository.save({
      ...bookAuthor,
      ...updateDto,
      updated_at: new Date(),
    });

    return updatedBookAuthor;
  }

  async remove(id: number): Promise<void> {
    const bookAuthor = await this.findOne(id);
    await this.bookAuthorRepository.remove(bookAuthor);
  }

  async findByBook(bookId: number): Promise<BookAuthor[]> {
    return this.bookAuthorRepository.find({
      where: { book_id: bookId },
      relations: ["author"],
      order: { role: "ASC" },
    });
  }

  async findByAuthor(authorId: number): Promise<BookAuthor[]> {
    return this.bookAuthorRepository.find({
      where: { author_id: authorId },
      relations: ["author"],
      order: { created_at: "DESC" },
    });
  }

  async getPrimaryAuthor(bookId: number): Promise<BookAuthor> {
    const primaryAuthor = await this.bookAuthorRepository.findOne({
      where: {
        book_id: bookId,
        role: AuthorRole.PRIMARY,
      },
      relations: ["author"],
    });

    if (!primaryAuthor) {
      throw new NotFoundException(
        `Primary author not found for book with ID ${bookId}`
      );
    }

    return primaryAuthor;
  }
}
