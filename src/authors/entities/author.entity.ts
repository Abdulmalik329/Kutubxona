import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";
import { ApiProperty } from "@nestjs/swagger";

@Entity("authors")
export class Author {
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty()
  @Column({ type: "varchar", length: 255 })
  first_name: string;

  @ApiProperty()
  @Column({ type: "varchar", length: 255 })
  last_name: string;

  @ApiProperty({ required: false })
  @Column({ type: "text", nullable: true })
  bio?: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
