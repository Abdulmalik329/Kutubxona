import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
} from "typeorm";
import { BookAuthor } from "../../book_authors/entities/book_author.entity";


@Entity("authors")
export class Author {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  first_name: string;

  @Column({ length: 100, nullable: true })
  last_name: string;

  @Column({ type: "text", nullable: true })
  bio: string;

  @CreateDateColumn()
  created_at: Date;

  @OneToMany(() => BookAuthor, (ba) => ba.author)
  book_authors: BookAuthor[];

}
