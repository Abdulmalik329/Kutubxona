import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { Edition } from "../../editions/entities/edition.entity";
import { Warehouse } from "../../warehouses/entities/warehouse.entity";
@Entity("inventory")
export class Inventory {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "edition_id" })
  editionId: number;

  @Column({ name: "warehouse_id" })
  warehouseId: number;

  @Column()
  quantity: number;

  @Column({ nullable: true })
  min_quantity: number;

  @Column({ type: "datetime", nullable: true })
  last_checked: Date;

  @ManyToOne(() => Edition, (edition) => edition.inventory_items)
  @JoinColumn({ name: "edition_id" })
  edition: Edition;

  @ManyToOne(() => Warehouse, (warehouse) => warehouse.inventory_items)
  @JoinColumn({ name: "warehouse_id" })
  warehouse: Warehouse;
}
