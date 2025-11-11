import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  OneToMany,
  ManyToMany,
  JoinColumn,
} from "typeorm";
import { Publisher } from "../../publishers/entities/publisher.entity";
import { Edition } from "../../editions/entities/edition.entity";
import { BookCategory } from "../../book_categories/entities/book_category.entity";
import { BookAuthor } from "../../book_authors/entities/book_author.entity";

@Entity("books")
export class Book {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "publisher_id" })
  publisherId: number;

  @Column({ length: 255 })
  title: string;

  @Column({ type: "text", nullable: true })
  summary: string;

  @Column({ length: 50, nullable: true })
  language: string;

  @Column({ nullable: true })
  publication_year: number;

  @CreateDateColumn()
  created_at: Date;

  // --- Aloqalar ---

  @ManyToOne(() => Publisher, (publisher) => publisher.books)
  @JoinColumn({ name: "publisher_id" })
  publisher: Publisher;

  @OneToMany(() => Edition, (edition) => edition.book)
  editions: Edition[];

  // Category associations through junction table
  @OneToMany(() => BookCategory, (category) => category.book)
  bookCategories: BookCategory[];

  // Authors relationship through junction table
  @OneToMany(() => BookAuthor, (bookAuthor) => bookAuthor.book)
  bookAuthors: BookAuthor[];

}
