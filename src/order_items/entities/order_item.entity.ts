import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { Order } from "../../orders/entities/order.entity";
import { Edition } from "../../editions/entities/edition.entity";
@Entity("order_items")
export class OrderItem {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "order_id" })
  orderId: number;

  @Column({ name: "edition_id" })
  editionId: number;

  @Column()
  quantity: number;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  unit_price: number; // Kitob nashrining o'sha paytdagi narxi

  @ManyToOne(() => Order, (order) => order.order_items)
  @JoinColumn({ name: "order_id" })
  order: Order;

  @ManyToOne(() => Edition, (edition) => edition.order_items)
  @JoinColumn({ name: "edition_id" })
  edition: Edition;
}
