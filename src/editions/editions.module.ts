import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { EditionsService } from "./editions.service";
import { EditionsController } from "./editions.controller";
import { Edition } from "./entities/edition.entity";

@Module({
  imports: [TypeOrmModule.forFeature([Edition])],
  providers: [EditionsService],
  controllers: [EditionsController],
})
export class EditionsModule {}
