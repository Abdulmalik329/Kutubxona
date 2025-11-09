import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from "typeorm";
import { ApiProperty } from "@nestjs/swagger";

@Entity("publishers")
export class Publisher {
  @ApiProperty()
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty()
  @Column({ type: "varchar", length: 200 })
  name: string;

  @ApiProperty({ required: false })
  @Column({ type: "text", nullable: true })
  address?: string;

  @ApiProperty({ required: false })
  @Column({ type: "varchar", length: 50, nullable: true })
  phone?: string;

  @ApiProperty({ required: false })
  @Column({ type: "varchar", length: 200, nullable: true })
  email?: string;

  @ApiProperty({ required: false })
  @Column({ type: "varchar", length: 200, nullable: true })
  website?: string;

  @ApiProperty({ required: false })
  @Column({ type: "int", nullable: true })
  owner_id?: number;

  @ApiProperty()
  @CreateDateColumn({ type: "datetime", nullable: true })
  created_at: Date;
}
