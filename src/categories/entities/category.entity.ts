import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { BookCategory } from "../../book_categories/entities/book_category.entity";

@Entity("categories")
export class Category {
  @PrimaryGeneratedColumn() id: number;
  @Column({ length: 100, unique: true })
  name: string;
  @Column({ type: "text", nullable: true }) description: string;

  @OneToMany(() => BookCategory, (bc) => bc.category_id)
  book_categories: BookCategory[];
}
