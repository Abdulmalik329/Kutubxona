import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ConfigModule } from "@nestjs/config";

import { UsersModule } from "./users/users.module";
import { PublishersModule } from "./publishers/publishers.module";
import { AuthModule } from "./auth/auth.module";
import { BooksModule } from "./books/books.module";
import { AuthorsModule } from "./authors/authors.module";
import { CategoriesModule } from "./categories/categories.module";
import { BookAuthorsModule } from "./book_authors/book_authors.module";
import { InventoryModule } from "./inventory/inventory.module";
import { WarehousesModule } from "./warehouses/warehouses.module";
import { BookCategoriesModule } from "./book_categories/book_categories.module";
import { EditionsModule } from "./editions/editions.module";
import { OrdersModule } from "./orders/orders.module";
import { OrderItemsModule } from "./order_items/order_items.module";
import { APP_GUARD } from "@nestjs/core";
import { JwtAuthGuard } from "./common/guards/jwt-auth.guard";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: "mysql",
      host: process.env.DB_HOST || "localhost",
      port: parseInt(process.env.DB_PORT || "3306"),
      username: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "root",
      database: process.env.DB_NAME || "kutubxona_db",
      autoLoadEntities: true,
      synchronize: false, // Changed to false - use migrations in production
      logging: false,
    }),
    UsersModule,
    PublishersModule,
    AuthModule,
    BooksModule,
    AuthorsModule,
    CategoriesModule,
    BookAuthorsModule,
    InventoryModule,
    WarehousesModule,
    BookCategoriesModule,
    EditionsModule,
    OrdersModule,
    OrderItemsModule,
  ],
})
export class AppModule {}
