import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from "typeorm";
import { User } from "../../users/entities/user.entity";
import { OrderItem } from "../../order_items/entities/order_item.entity";
@Entity("orders")
export class Order {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "customer_id" })
  customerId: number;

  @Column({ name: "employee_id", nullable: true })
  employeeId: number;

  @Column({ type: "datetime" })
  order_date: Date;

  @Column({ type: "decimal", precision: 10, scale: 2, default: 0.0 })
  total: number;

  @Column({
    type: "enum",
    enum: ["pending", "processing", "shipped", "delivered", "cancelled"],
    default: "pending",
  })
  status: string;

  // ... boshqa maydonlar (shipping_address, payment_method) ...

  @CreateDateColumn()
  created_at: Date;

  // --- Aloqalar ---

  @ManyToOne(() => User, (user) => user.customer_orders)
  @JoinColumn({ name: "customer_id" })
  customer: User;

  @ManyToOne(() => User, (user) => user.processed_orders)
  @JoinColumn({ name: "employee_id" })
  employee: User;

  @OneToMany(() => OrderItem, (item) => item.order)
  order_items: OrderItem[];
}
