import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from "typeorm";
import { Order } from "../../orders/entities/order.entity";
import { BookAuthor } from "../../book_authors/entities/book_author.entity";

@Entity("users")
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "full_name", length: 255 })
  full_name: string;

  @Column({ length: 255, unique: true })
  email: string;

  @Column({ length: 20, unique: true })
  phone: string;

  @Column({ name: "password_hash", length: 255 })
  password_hash: string;

  @Column({
    type: "enum",
    enum: ["admin", "employee", "customer", "author"],
    default: "customer",
  })
  role: string;

  @Column({ name: "is_verified", default: false })
  is_verified: boolean;

  @Column({ name: "is_creator", default: false })
  is_creator: boolean;

  @Column({
    name: "verification_token",
    type: "varchar",
    length: 255,
    nullable: true,
  })
  verification_token: string | null;

  @CreateDateColumn({ name: "created_at" })
  created_at: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updated_at: Date;

  // Relations
  @OneToMany(() => Order, (order) => order.customer)
  customer_orders: Order[];

  @OneToMany(() => Order, (order) => order.employee)
  processed_orders: Order[];

  @OneToMany(() => BookAuthor, (bookAuthor) => bookAuthor.author)
  authoredBooks: BookAuthor[];
}
