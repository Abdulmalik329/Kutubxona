import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, EntityManager } from "typeorm";
import { CreateOrderItemDto } from "./dto/create-order_item.dto";
import { OrderItem } from "./entities/order_item.entity";
import { Edition } from "../editions/entities/edition.entity";
import { Order } from "../orders/entities/order.entity";



@Injectable()
export class OrderItemsService {
  constructor(
    @InjectRepository(OrderItem)
    private orderItemRepository: Repository<OrderItem>,
    private entityManager: EntityManager // Tranzaksiya uchun
  ) {}

  // Bu metod tranzaksiya ichida ishlashi kerak
  async create(createDto: CreateOrderItemDto): Promise<OrderItem> {
    const edition = await this.entityManager.findOneBy(Edition, {
      id: createDto.editionId,
    });
    if (!edition) {
      throw new NotFoundException(
        `Edition with ID ${createDto.editionId} not found.`
      );
    }

    const newItem = this.orderItemRepository.create({
      ...createDto,
      unit_price: edition.retail_price, 
    });

    const savedItem = await this.orderItemRepository.save(newItem);

    await this.updateOrderTotal(createDto.orderId);

    return savedItem;
  }

  async update(id: number, quantity: number): Promise<OrderItem> {
    const item = await this.findOne(id);
    item.quantity = quantity;
    const savedItem = await this.orderItemRepository.save(item);

    await this.updateOrderTotal(item.orderId);

    return savedItem;
  }

  async remove(id: number): Promise<void> {
    const item = await this.findOne(id);
    const orderId = item.orderId;

    await this.orderItemRepository.delete(id);

    await this.updateOrderTotal(orderId);
  }


  async findOne(id: number): Promise<OrderItem> {
    const item = await this.orderItemRepository.findOneBy({ id });
    if (!item) {
      throw new NotFoundException(`OrderItem with ID ${id} not found.`);
    }
    return item;
  }

  // Buyurtma summasini qayta hisoblash
  private async updateOrderTotal(orderId: number): Promise<void> {
    const order = await this.entityManager.findOne(Order, {
      where: { id: orderId },
      relations: ["order_items"],
    });

    if (order) {
      const total = order.order_items.reduce((sum, item) => {
        return sum + item.quantity * Number(item.unit_price);
      }, 0);

      await this.entityManager.update(Order, orderId, { total });
    }
  }
}
