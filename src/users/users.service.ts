import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";
import { ApiProperty } from "@nestjs/swagger";

@Entity("users")
export class UsersService {
  @ApiProperty()
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty()
  @Column({ type: "varchar", length: 255, unique: true })
  username: string;

  @ApiProperty()
  @Column({ type: "varchar", length: 255, unique: true })
  email: string;

  @Column({ type: "varchar", length: 255 })
  password_hash: string;

  @ApiProperty({ enum: ["admin", "user"], default: "user" })
  @Column({ type: "enum", enum: ["admin", "user"], default: "user" })
  role: "admin" | "user";

  @ApiProperty({ required: false })
  @Column({ type: "varchar", length: 255, nullable: true })
  full_name?: string;

  @ApiProperty({ required: false })
  @Column({ type: "text", nullable: true })
  address?: string;

  @ApiProperty({ enum: ["active", "blocked"], default: "active" })
  @Column({ type: "enum", enum: ["active", "blocked"], default: "active" })
  status: "active" | "blocked";

  @Column({ type: "varchar", length: 255, nullable: true })
  refresh_token_hash?: string;

  @Column({ type: "boolean", default: false })
  is_email_confirmed: boolean;

  @Column({ type: "varchar", length: 100, nullable: true })
  email_otp?: string;

  @CreateDateColumn({ type: "datetime" })
  created_at: Date;

  @UpdateDateColumn({ type: "datetime" })
  updated_at: Date;
}
