import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from "typeorm";
import { Book } from "../../books/entities/book.entity";
import { OrderItem } from "../../order_items/entities/order_item.entity";
import { Inventory } from "../../inventory/entities/inventory.entity";

@Entity("editions")
export class Edition {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "book_id" })
  bookId: number;

  @Column({ length: 50, nullable: true })
  edition_number: string;

  @Column({ length: 20, unique: true })
  isbn: string;

  @Column({ length: 100, nullable: true })
  format: string; // Masalan: "Qattiq muqova", "Yumshoq muqova"

  @Column({ nullable: true })
  page_count: number;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  retail_price: number;

  // ... published_at va boshqa maydonlar ...

  @ManyToOne(() => Book, (book) => book.editions)
  @JoinColumn({ name: "book_id" })
  book: Book;

  @OneToMany(() => OrderItem, (item) => item.edition)
  order_items: OrderItem[];

  @OneToMany(() => Inventory, (inventory) => inventory.edition)
  inventory_items: Inventory[];
}
