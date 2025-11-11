import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { CreateEditionDto } from "./dto/create-edition.dto";
import { UpdateEditionDto } from "./dto/update-edition.dto";
import { Edition } from "./entities/edition.entity";

@Injectable()
export class EditionsService {
  constructor(
    @InjectRepository(Edition)
    private editionRepository: Repository<Edition>
  ) {}

  create(createDto: CreateEditionDto): Promise<Edition> {
    const edition = this.editionRepository.create(createDto);
    return this.editionRepository.save(edition);
  }

  findAll(): Promise<Edition[]> {
    return this.editionRepository.find({ relations: ["book"] });
  }

  async findOne(id: number): Promise<Edition> {
    const edition = await this.editionRepository.findOne({
      where: { id },
      relations: ["book"],
    });
    if (!edition) {
      throw new NotFoundException(`Edition with ID ${id} not found.`);
    }
    return edition;
  }

  async update(id: number, updateDto: UpdateEditionDto): Promise<Edition> {
    await this.findOne(id); // 404
    await this.editionRepository.update(id, updateDto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const result = await this.editionRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Edition with ID ${id} not found.`);
    }
  }
}
