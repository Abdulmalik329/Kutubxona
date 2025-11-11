import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { BooksService } from "./books.service";
import { BooksController } from "./books.controller";
import { Book } from "./entities/book.entity";
import { Publisher } from "../publishers/entities/publisher.entity";

@Module({
  imports: [TypeOrmModule.forFeature([Book, Publisher])],
  providers: [BooksService],
  controllers: [BooksController],
  exports: [BooksService],
})
export class BooksModule {}
