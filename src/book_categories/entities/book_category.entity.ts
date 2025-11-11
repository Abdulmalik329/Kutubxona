import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  ManyToMany,
  JoinTable,
} from "typeorm";
import { Book } from "../../books/entities/book.entity";

@Entity("book_categories")
export class BookCategory {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  name: string;

  @Column({ type: "text", nullable: true })
  description: string;

  @Column({ name: "category_id", nullable: true })
  category_id: number;

  @Column({ name: "book_id", nullable: true })
  book_id: number;

  @CreateDateColumn({ name: "created_at" })
  created_at: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updated_at: Date;

  // Parent category relation
  @ManyToOne(() => BookCategory, (category) => category.children, {
    nullable: true,
    onDelete: "SET NULL",
  })
  @JoinColumn({ name: "category_id" })
  category: BookCategory;

  // Child categories relation
  @OneToMany(() => BookCategory, (category) => category.category)
  children: BookCategory[];

  // Book relation
  @ManyToOne(() => Book, (book) => book.bookCategories, {
    nullable: true,
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "book_id" })
  book: Book;
}
