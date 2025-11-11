import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { CreatePublisherDto } from "./dto/create-publisher.dto";
import { UpdatePublisherDto } from "./dto/update-publisher.dto";
import { Publisher } from "./entities/publisher.entity";

@Injectable()
export class PublishersService {
  constructor(
    @InjectRepository(Publisher)
    private publisherRepository: Repository<Publisher>
  ) {}

  create(createDto: CreatePublisherDto): Promise<Publisher> {
    const publisher = this.publisherRepository.create(createDto);
    return this.publisherRepository.save(publisher);
  }

  findAll(): Promise<Publisher[]> {
    return this.publisherRepository.find();
  }

  async findOne(id: number): Promise<Publisher> {
    const publisher = await this.publisherRepository.findOneBy({ id });
    if (!publisher) {
      throw new NotFoundException(`Publisher with ID ${id} not found.`);
    }
    return publisher;
  }

  async update(id: number, updateDto: UpdatePublisherDto): Promise<Publisher> {
    await this.findOne(id); // 404 xatolikni tekshirish
    await this.publisherRepository.update(id, updateDto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const result = await this.publisherRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Publisher with ID ${id} not found.`);
    }
  }
}
