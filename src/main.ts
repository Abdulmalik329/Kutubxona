import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { AppModule } from "./app.module";
import cookieParser from "cookie-parser";
import { AllExceptionsFilter } from "./common/filters/http-exception.filter";
import { WinstonModule } from "nest-winston";
import { transports, format } from "winston";

async function start() {
  try {
    const PORT = process.env.PORT ?? 3000;

    const app = await NestFactory.create(AppModule, {
      logger: WinstonModule.createLogger({
        transports: [
          new transports.Console({
            format: format.combine(
              format.timestamp(),
              format.colorize(),
              format.simple()
            ),
          }),
          new transports.File({
            filename: "logs/error.log",
            level: "error",
            format: format.combine(format.timestamp(), format.json()),
          }),
          new transports.File({
            filename: "logs/combined.log",
            format: format.combine(format.timestamp(), format.json()),
          }),
        ],
      }),
    });

    app.use(cookieParser());
    app.setGlobalPrefix("api");
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true })
    );
    app.useGlobalFilters(new AllExceptionsFilter());

 
    const config = new DocumentBuilder()
      .setTitle("Bookstore API")
      .setDescription("Bookstore Management System")
      .setVersion("1.0")
      .addBearerAuth()  
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup("api/docs", app, document);

    await app.listen(PORT, () => {
      console.log(`Server start at: http://localhost:${PORT}/api`);
      console.log(`Server start at: http://localhost:${PORT}/api/docs`);
    });
  } catch (error) {
    console.error("Error starting server:", error);
  }
}

start();
