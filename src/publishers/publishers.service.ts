import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Publisher } from "./entities/publisher.entity";
import { CreatePublisherDto } from "./dto/create-publisher.dto";
import { UpdatePublisherDto } from "./dto/update-publisher.dto";

@Injectable()
export class PublishersService {
  constructor(
    @InjectRepository(Publisher)
    private repo: Repository<Publisher>
  ) {}

  create(dto: CreatePublisherDto) {
    const publisher = this.repo.create(dto);
    return this.repo.save(publisher);
  }

  findAll() {
    return this.repo.find();
  }

  async findOne(id: number) {
    const publisher = await this.repo.findOneBy({ id });
    if (!publisher) throw new NotFoundException("Publisher not found");
    return publisher;
  }

  async update(id: number, dto: UpdatePublisherDto) {
    await this.repo.update(id, dto);
    return this.findOne(id);
  }

  async remove(id: number) {
    const publisher = await this.findOne(id);
    return this.repo.remove(publisher);
  }
}
