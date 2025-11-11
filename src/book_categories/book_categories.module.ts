import { Module } from '@nestjs/common';
import { BookCategoriesService } from './book_categories.service';
import { BookCategoriesController } from './book_categories.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BookCategory } from './entities/book_category.entity';

@Module({
  imports: [TypeOrmModule.forFeature([BookCategory])],
  controllers: [BookCategoriesController],
  providers: [BookCategoriesService],
})
export class BookCategoriesModule {}
