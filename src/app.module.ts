import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ConfigModule } from "@nestjs/config";

import { UsersModule } from "./users/users.module";
import { PublishersModule } from "./publishers/publishers.module";
import { AuthModule } from "./auth/auth.module";
import { PublishersModule } from './publishers/publishers.module';
import { BooksModule } from './books/books.module';
import { AuthorsModule } from './authors/authors.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: "mysql",
      host: process.env.DB_HOST || "localhost",
      port: parseInt(process.env.DB_PORT) || 3306,
      username: process.env.DB_USER || "root",
      password: process.env.DB_PASS || "",
      database: process.env.DB_NAME || "bookstore",
      autoLoadEntities: true,
      synchronize: true, 
    }),
    UsersModule,
    PublishersModule,
    AuthModule,
    BooksModule,
    AuthorsModule,
  ],
})
export class AppModule {}
