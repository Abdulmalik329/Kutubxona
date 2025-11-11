import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { BookAuthorsService } from "./book_authors.service";
import { BookAuthorsController } from "./book_authors.controller";
import { BookAuthor } from "./entities/book_author.entity";
import { User } from "../users/entities/user.entity";

@Module({
  imports: [TypeOrmModule.forFeature([BookAuthor, User])],
  controllers: [BookAuthorsController],
  providers: [BookAuthorsService],
  exports: [BookAuthorsService],
})
export class BookAuthorsModule {}
