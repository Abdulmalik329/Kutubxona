import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, Like, Between, In, FindOptionsWhere } from "typeorm";
import { CreateBookDto } from "./dto/create-book.dto";
import { UpdateBookDto } from "./dto/update-book.dto";
import { Book } from "./entities/book.entity";

export interface BookQuery {
  page?: number;
  limit?: number;
  search?: string;
  publisherId?: number;
  categoryId?: number;
  authorId?: number;
  language?: string;
  publicationYear?: number;
  minPublicationYear?: number;
  maxPublicationYear?: number;
  sortBy?: string;
  sortOrder?: "ASC" | "DESC";
}

@Injectable()
export class BooksService {
  constructor(
    @InjectRepository(Book)
    private bookRepository: Repository<Book>
  ) {}

  create(createDto: CreateBookDto): Promise<Book> {
    const book = this.bookRepository.create(createDto);
    return this.bookRepository.save(book);
  }

  // ✅ Entity ga mos aqlli so'rovlar
  async findAll(query: BookQuery = {}): Promise<{
    data: Book[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const {
      page = 1,
      limit = 10,
      search,
      publisherId,
      categoryId,
      authorId,
      language,
      publicationYear,
      minPublicationYear,
      maxPublicationYear,
      sortBy = "created_at",
      sortOrder = "DESC",
    } = query;

    const skip = (page - 1) * limit;

    // ✅ WHERE shartlari - entity field lariga mos
    const where: FindOptionsWhere<Book> = {};

    // Title va summary bo'yicha qidirish
    if (search) {
      where.title = Like(`%${search}%`);
    }

    // Publisher filter
    if (publisherId) {
      where.publisherId = publisherId;
    }

    // Language filter
    if (language) {
      where.language = language;
    }

    // Publication year filter
    if (publicationYear) {
      where.publication_year = publicationYear;
    }

    // Publication year range
    if (minPublicationYear !== undefined || maxPublicationYear !== undefined) {
      where.publication_year = Between(
        minPublicationYear || 1900,
        maxPublicationYear || new Date().getFullYear()
      );
    }

    // ✅ Relations - entity dagi barcha bog'liqliklar
    const relations = [
      "publisher",
      "bookCategories",
      "bookAuthors",
      "editions",
    ];

    // ✅ Sort - entity field lariga mos
    const order = {};
    if (sortBy === "title") order["title"] = sortOrder;
    else if (sortBy === "publication_year")
      order["publication_year"] = sortOrder;
    else if (sortBy === "language") order["language"] = sortOrder;
    else order["created_at"] = sortOrder;

    // ✅ Pagination va relations
    const [data, total] = await this.bookRepository.findAndCount({
      where,
      relations,
      order,
      skip,
      take: limit,
    });

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // ✅ ID bo'yicha qidirish - barcha relations lar bilan
  async findOne(id: number): Promise<Book> {
    const book = await this.bookRepository.findOne({
      where: { id },
      relations: [
        "publisher",
        "editions",
        "bookCategories",
        "bookCategories.category",
        "bookAuthors",
        "bookAuthors.author",
      ],
    });

    if (!book) {
      throw new NotFoundException(`Book with ID ${id} not found.`);
    }
    return book;
  }

  // ✅ Yangi: Title bo'yicha aniq qidirish
  async findByTitle(title: string): Promise<Book[]> {
    return this.bookRepository.find({
      where: { title: Like(`%${title}%`) },
      relations: ["publisher", "bookCategories", "bookAuthors"],
    });
  }

  // ✅ Yangi: Publisher bo'yicha qidirish
  async findByPublisher(publisherId: number): Promise<Book[]> {
    return this.bookRepository.find({
      where: { publisherId },
      relations: ["publisher", "bookCategories", "bookAuthors"],
      order: { title: "ASC" },
    });
  }

  // ✅ Yangi: Language bo'yicha qidirish
  async findByLanguage(language: string): Promise<Book[]> {
    return this.bookRepository.find({
      where: { language },
      relations: ["publisher", "bookCategories", "bookAuthors"],
      order: { title: "ASC" },
    });
  }

  // ✅ Yangi: Publication year bo'yicha qidirish
  async findByPublicationYear(year: number): Promise<Book[]> {
    return this.bookRepository.find({
      where: { publication_year: year },
      relations: ["publisher", "bookCategories", "bookAuthors"],
      order: { title: "ASC" },
    });
  }

  // ✅ Yangi: Category bo'yicha qidirish (QueryBuilder orqali)
  async findByCategory(categoryId: number): Promise<Book[]> {
    return this.bookRepository
      .createQueryBuilder("book")
      .leftJoinAndSelect("book.bookCategories", "bookCategory")
      .leftJoinAndSelect("book.publisher", "publisher")
      .leftJoinAndSelect("book.bookAuthors", "bookAuthor")
      .where("bookCategory.id = :categoryId", { categoryId })
      .orderBy("book.title", "ASC")
      .getMany();
  }



  // ✅ Yangi: Summary bo'yicha qidirish
  async findBySummary(keyword: string): Promise<Book[]> {
    return this.bookRepository.find({
      where: { summary: Like(`%${keyword}%`) },
      relations: ["publisher", "bookCategories", "bookAuthors"],
    });
  }

  async update(id: number, updateDto: UpdateBookDto): Promise<Book> {
    await this.findOne(id); // 404 tekshirish
    await this.bookRepository.update(id, updateDto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const result = await this.bookRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Book with ID ${id} not found.`);
    }
  }

  // 1. Publisher + Language filter
  async findByPublisherAndLanguage(
    publisherId: number,
    language: string
  ): Promise<Book[]> {
    return this.bookRepository.find({
      where: { publisherId, language },
      relations: ["publisher", "bookCategories", "bookAuthors"],
      order: { created_at: "DESC" },
    });
  }

  // 2. Category + Author filter (QueryBuilder orqali)
  async findByCategoryAndAuthor(
    categoryId: number,
    authorId: number
  ): Promise<Book[]> {
    return this.bookRepository
      .createQueryBuilder("book")
      .leftJoinAndSelect("book.bookCategories", "bookCategory")
      .leftJoinAndSelect("book.bookAuthors", "bookAuthor")
      .leftJoinAndSelect("book.publisher", "publisher")
      .where("bookCategory.id = :categoryId", { categoryId })
      .andWhere("bookAuthor.author_id = :authorId", { authorId })
      .orderBy("book.created_at", "DESC")
      .getMany();
  }

  // 3. Publication year range + optional language
  async findByYearRangeAndLanguage(
    minYear: number,
    maxYear: number,
    language?: string
  ): Promise<Book[]> {
    const where: any = { publication_year: Between(minYear, maxYear) };
    if (language) where.language = language;

    return this.bookRepository.find({
      where,
      relations: ["publisher", "bookCategories", "bookAuthors"],
      order: { publication_year: "DESC", created_at: "DESC" },
    });
  }

  // 4. Recent books filtered by category (QueryBuilder orqali)
  async findRecentByCategory(
    categoryId: number,
    limit: number = 10
  ): Promise<Book[]> {
    return this.bookRepository
      .createQueryBuilder("book")
      .leftJoinAndSelect("book.bookCategories", "bookCategory")
      .leftJoinAndSelect("book.publisher", "publisher")
      .leftJoinAndSelect("book.bookAuthors", "bookAuthor")
      .where("bookCategory.id = :categoryId", { categoryId })
      .orderBy("book.created_at", "DESC")
      .take(limit)
      .getMany();
  }
}
