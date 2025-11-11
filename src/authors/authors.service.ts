import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Author } from "./entities/author.entity";
import { CreateAuthorDto } from "./dto/create-author.dto";
import { UpdateAuthorDto } from "./dto/update-author.dto";

@Injectable()
export class AuthorsService {
  constructor(
    @InjectRepository(Author)
    private authorRepository: Repository<Author>
  ) {}

  create(createDto: CreateAuthorDto): Promise<Author> {
    const author = this.authorRepository.create(createDto);
    return this.authorRepository.save(author);
  }

  findAll(): Promise<Author[]> {
    return this.authorRepository.find();
  }

  async findOne(id: number): Promise<Author> {
    const author = await this.authorRepository.findOneBy({ id });
    if (!author) {
      throw new NotFoundException(`Author with ID ${id} not found.`);
    }
    return author;
  }

  // TO'LIQ UPDATE
  async update(id: number, updateDto: UpdateAuthorDto): Promise<Author> {
    await this.findOne(id); // 404 uchun tekshirish
    await this.authorRepository.update(id, updateDto);
    return this.findOne(id);
  }

  // TO'LIQ REMOVE
  async remove(id: number): Promise<void> {
    const result = await this.authorRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Author with ID ${id} not found.`);
    }
  }
}
