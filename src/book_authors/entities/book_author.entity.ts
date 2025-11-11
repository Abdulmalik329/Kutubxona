import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { User } from "../../users/entities/user.entity";
import { Book } from "../../books/entities/book.entity";
import { AuthorRole } from "../dto/create-book_author.dto";

@Entity("book_authors")
export class BookAuthor {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "book_id" })
  book_id: number;

  @Column({ name: "author_id" })
  author_id: number;

  @Column({
    type: "enum",
    enum: AuthorRole,
    default: AuthorRole.PRIMARY,
  })
  role: AuthorRole;

  @Column({
    name: "royalty_percentage",
    type: "decimal",
    precision: 5,
    scale: 2,
    nullable: true,
  })
  royalty_percentage: number;

  @Column({ name: "contract_start_date", type: "date", nullable: true })
  contract_start_date: Date;

  @Column({ name: "contract_end_date", type: "date", nullable: true })
  contract_end_date: Date;

  @CreateDateColumn({ name: "created_at" })
  created_at: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updated_at: Date;

  // Relations
  @ManyToOne(() => Book, (book) => book.bookAuthors, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "book_id" })
  book: Book;

  @ManyToOne(() => User, (user) => user.authoredBooks, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "author_id" })
  author: User;
}
