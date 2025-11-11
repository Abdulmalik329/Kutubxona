import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { CreateInventoryDto } from "./dto/create-inventory.dto";
import { UpdateInventoryDto } from "./dto/update-inventory.dto";
import { Inventory } from "./entities/inventory.entity";

@Injectable()
export class InventoryService {
  constructor(
    @InjectRepository(Inventory)
    private inventoryRepository: Repository<Inventory>
  ) {}

  create(createDto: CreateInventoryDto): Promise<Inventory> {
    const item = this.inventoryRepository.create(createDto);
    return this.inventoryRepository.save(item);
  }

  findAll(): Promise<Inventory[]> {
    return this.inventoryRepository.find({
      relations: ["edition", "warehouse"],
    });
  }

  async findOne(id: number): Promise<Inventory> {
    const item = await this.inventoryRepository.findOne({
      where: { id },
      relations: ["edition", "warehouse"],
    });
    if (!item) {
      throw new NotFoundException(`Inventory item with ID ${id} not found.`);
    }
    return item;
  }

  async update(id: number, updateDto: UpdateInventoryDto): Promise<Inventory> {
    await this.findOne(id); // 404
    await this.inventoryRepository.update(id, updateDto);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const result = await this.inventoryRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Inventory item with ID ${id} not found.`);
    }
  }
}
