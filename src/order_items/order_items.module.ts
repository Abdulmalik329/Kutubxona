import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { OrderItemsService } from "./order_items.service";
import { OrderItemsController } from "./order_items.controller";
import { OrderItem } from "./entities/order_item.entity";
import { Order } from "../orders/entities/order.entity";
import { Edition } from "../editions/entities/edition.entity";
// EntityManger uchun Order va Edition larni ham import qilish kerak bo'lishi mumkin

@Module({
  imports: [TypeOrmModule.forFeature([OrderItem, Order, Edition])],
  providers: [OrderItemsService],
  controllers: [OrderItemsController],
})
export class OrderItemsModule {}
