import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
} from "typeorm";
import { Book } from "../../books/entities/book.entity";
@Entity("publishers")
export class Publisher {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  name: string;

  @Column({ length: 255, nullable: true })
  address: string;

  @Column({ length: 50, nullable: true })
  phone: string;

  @Column({ length: 100, nullable: true, unique: true })
  email: string;

  @Column({ length: 255, nullable: true })
  website: string;

  @CreateDateColumn()
  created_at: Date;

  @OneToMany(() => Book, (book) => book.publisher)
  books: Book[];
}
