import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, IsNull, Not } from "typeorm";
import { BookCategory } from "./entities/book_category.entity";
import {
  CreateBookCategoryDto,
  UpdateBookCategoryDto,
} from "./dto/create-book_category.dto";

@Injectable()
export class BookCategoriesService {
  constructor(
    @InjectRepository(BookCategory)
    private bookCategoryRepository: Repository<BookCategory>
  ) {}

  async create(createDto: CreateBookCategoryDto): Promise<BookCategory> {
    // Check if category name already exists
    const existingCategory = await this.bookCategoryRepository.findOne({
      where: { name: createDto.name },
    });
    if (existingCategory) {
      throw new ConflictException("Category with this name already exists");
    }

    // Validate category_id if provided
    if (createDto.category_id) {
      const parentCategory = await this.bookCategoryRepository.findOne({
        where: { id: createDto.category_id },
      });
      if (!parentCategory) {
        throw new NotFoundException(
          `Parent category with ID ${createDto.category_id} not found`
        );
      }

      // Prevent self-reference
      if (createDto.category_id === createDto.book_id) {
        throw new BadRequestException("Category cannot reference itself");
      }
    }

    // Validate book_id if provided
    if (createDto.book_id) {
      const bookCategory = await this.bookCategoryRepository.findOne({
        where: { id: createDto.book_id },
      });
      if (!bookCategory) {
        throw new NotFoundException(
          `Book category with ID ${createDto.book_id} not found`
        );
      }
    }

    const newCategory = this.bookCategoryRepository.create(createDto);
    const savedCategory = (await this.bookCategoryRepository.save(
      newCategory
    )) as unknown as BookCategory;
    return this.findOne(savedCategory.id);
  }

  async findAll(): Promise<BookCategory[]> {
    return this.bookCategoryRepository.find({
      relations: ["category", "children", "book", "books"],
      order: { name: "ASC" },
    });
  }

  async findOne(id: number): Promise<BookCategory> {
    const category = await this.bookCategoryRepository.findOne({
      where: { id },
      relations: ["category", "children", "book", "books"],
    });

    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }

    return category;
  }

  async update(
    id: number,
    updateDto: UpdateBookCategoryDto
  ): Promise<BookCategory> {
    const category = await this.findOne(id);

    // Check category name uniqueness if updating
    if (updateDto.name && updateDto.name !== category.name) {
      const existingCategory = await this.bookCategoryRepository.findOne({
        where: { name: updateDto.name },
      });
      if (existingCategory && existingCategory.id !== id) {
        throw new ConflictException("Category with this name already exists");
      }
    }

    // Validate category_id if provided
    if (updateDto.category_id !== undefined) {
      if (updateDto.category_id === null) {
        // Allow setting to null - use type assertion
        (category as any).category_id = null;
      } else if (updateDto.category_id !== category.category_id) {
        const parentCategory = await this.bookCategoryRepository.findOne({
          where: { id: updateDto.category_id },
        });
        if (!parentCategory) {
          throw new NotFoundException(
            `Parent category with ID ${updateDto.category_id} not found`
          );
        }

        // Prevent self-reference
        if (updateDto.category_id === id) {
          throw new BadRequestException("Category cannot be parent of itself");
        }

        // Check for circular reference
        const isCircular = await this.checkCircularReference(
          id,
          updateDto.category_id
        );
        if (isCircular) {
          throw new BadRequestException(
            "Circular reference detected in category hierarchy"
          );
        }

        category.category_id = updateDto.category_id;
      }
    }

    // Validate book_id if provided
    if (updateDto.book_id !== undefined) {
      if (updateDto.book_id === null) {
        // Allow setting to null - use type assertion
        (category as any).book_id = null;
      } else if (updateDto.book_id !== category.book_id) {
        const bookCategory = await this.bookCategoryRepository.findOne({
          where: { id: updateDto.book_id },
        });
        if (!bookCategory) {
          throw new NotFoundException(
            `Book category with ID ${updateDto.book_id} not found`
          );
        }
        category.book_id = updateDto.book_id;
      }
    }

    // Update fields
    if (updateDto.name) category.name = updateDto.name;
    if (updateDto.description !== undefined)
      category.description = updateDto.description;

    category.updated_at = new Date();

    const updatedCategory = await this.bookCategoryRepository.save(category);
    return this.findOne(updatedCategory.id);
  }

  async remove(id: number): Promise<void> {
    const category = await this.findOne(id);

    // Check if category has children
    const children = await this.bookCategoryRepository.find({
      where: { category_id: id },
    });

    if (children.length > 0) {
      throw new ConflictException(
        "Cannot delete category that has subcategories"
      );
    }

    const bookRelations = await this.bookCategoryRepository.find({
      where: { book_id: id },
    });

    if (bookRelations.length > 0) {
      throw new ConflictException(
        "Cannot delete category that is referenced by books"
      );
    }

    await this.bookCategoryRepository.remove(category);
  }

  async getTopLevelCategories(): Promise<BookCategory[]> {
    return this.bookCategoryRepository.find({
      where: { category_id: IsNull() }, // Use IsNull() instead of null
      relations: ["children", "books"],
      order: { name: "ASC" },
    });
  }

  async getSubcategories(parentId: number): Promise<BookCategory[]> {
    // Check if parent exists
    await this.findOne(parentId);

    return this.bookCategoryRepository.find({
      where: { category_id: parentId },
      relations: ["category", "children", "book", "books"],
      order: { name: "ASC" },
    });
  }

  async getCategoriesByBook(bookId: number): Promise<BookCategory[]> {
    return this.bookCategoryRepository.find({
      where: { book_id: bookId },
      relations: ["category", "children", "book"],
      order: { name: "ASC" },
    });
  }

  async addBookToCategory(
    categoryId: number,
    bookId: number
  ): Promise<BookCategory> {
    const category = await this.findOne(categoryId);

    // Check if book category exists
    const bookCategory = await this.bookCategoryRepository.findOne({
      where: { id: bookId },
    });
    if (!bookCategory) {
      throw new NotFoundException(`Book category with ID ${bookId} not found`);
    }

    // Check if relation already exists
    const existingRelation = await this.bookCategoryRepository.findOne({
      where: {
        category_id: categoryId,
        book_id: bookId,
      },
    });

    if (existingRelation) {
      throw new ConflictException(
        "This book is already associated with this category"
      );
    }

    // Create new relation
    const newRelation = this.bookCategoryRepository.create({
      name: `${category.name} - Book Relation`,
      category_id: categoryId,
      book_id: bookId,
    });

    return this.bookCategoryRepository.save(newRelation);
  }

  private async checkCircularReference(
    categoryId: number,
    potentialParentId: number
  ): Promise<boolean> {
    let currentId = potentialParentId;
    const visited = new Set<number>([categoryId]);

    while (currentId) {
      if (visited.has(currentId)) {
        return true; // Circular reference detected
      }

      visited.add(currentId);

      const parent = await this.bookCategoryRepository.findOne({
        where: { id: currentId },
        select: ["id", "category_id"],
      });

      if (!parent || !parent.category_id) {
        break;
      }

      currentId = parent.category_id;
    }

    return false;
  }

  async getCategoryTree(): Promise<any[]> {
    const allCategories = await this.bookCategoryRepository.find({
      relations: ["children", "books"],
      order: { name: "ASC" },
    });

    const buildTree = (parentId: number | null) => {
      return allCategories
        .filter((category) => category.category_id === parentId)
        .map((category) => ({
          id: category.id,
          name: category.name,
          description: category.description,
          category_id: category.category_id,
          book_id: category.book_id,
          created_at: category.created_at,
          updated_at: category.updated_at,
          children: buildTree(category.id),
        }));
    };

    return buildTree(null);
  }

  // Yangi metod: Category orqali booklarni olish
  async getBooksByCategory(categoryId: number): Promise<BookCategory[]> {
    await this.findOne(categoryId); // Check if category exists

    return this.bookCategoryRepository.find({
      where: {
        category_id: categoryId,
        book_id: Not(IsNull()), // Use Not(IsNull()) instead of function
      },
      relations: ["book"],
      order: { name: "ASC" },
    });
  }
}
