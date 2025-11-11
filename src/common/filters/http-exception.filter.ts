// common/filters/http-exception.filter.ts
import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from "@nestjs/common";
import { Request, Response } from "express";
import { QueryFailedError } from "typeorm";

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    this.logError(exception, request);

    const { status, message, error } = this.getErrorResponse(exception);

    response.status(status).json({
      success: false,
      statusCode: status,
      message,
      error,
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }

  private logError(exception: unknown, request: Request) {
    let errorMessage = "Internal Server Error";
    let stack = "";

    this.logger.error(
      `${request.method} ${request.url} - ${errorMessage}`,
      stack,
      "ExceptionFilter"
    );
  }

  private getErrorResponse(exception: unknown): {
    status: number;
    message: string;
    error?: string;
  } {
    // HTTP Exception lar
    if (exception instanceof HttpException) {
      const response = exception.getResponse();

      if (typeof response === "string") {
        return {
          status: exception.getStatus(),
          message: response,
        };
      } else if (typeof response === "object") {
        return {
          status: exception.getStatus(),
          message: (response as any).message || exception.message,
          error: (response as any).error,
        };
      }
    }

    // Database Error lar
    if (exception instanceof QueryFailedError) {
      return this.handleDatabaseError(exception);
    }

    // Validation Error lar
    if ((exception as any).name === "ValidationError") {
      return {
        status: HttpStatus.BAD_REQUEST,
        message: "Validation failed",
        error: (exception as any).details,
      };
    }

    // JWT Error lar
    if ((exception as any).name === "JsonWebTokenError") {
      return {
        status: HttpStatus.UNAUTHORIZED,
        message: "Invalid token",
      };
    }

    if ((exception as any).name === "TokenExpiredError") {
      return {
        status: HttpStatus.UNAUTHORIZED,
        message: "Token expired",
      };
    }

    // TypeORM Error lar
    if ((exception as any).code) {
      return this.handleTypeORMError(exception);
    }

    // Noma'lum error lar
    return {
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      message: "Internal server error",
    };
  }

  private handleDatabaseError(exception: QueryFailedError): {
    status: number;
    message: string;
    error?: string;
  } {
    const driverError = (exception as any).driverError;

    // Unique constraint violation
    if (driverError?.code === "23505") {
      const detail = driverError.detail || "";
      const fieldMatch = detail.match(/Key \((.*)\)=/);
      const field = fieldMatch ? fieldMatch[1] : "field";

      return {
        status: HttpStatus.CONFLICT,
        message: `${field} already exists`,
      };
    }

    // Foreign key violation
    if (driverError?.code === "23503") {
      return {
        status: HttpStatus.BAD_REQUEST,
        message: "Related record not found",
      };
    }

    // Not null violation
    if (driverError?.code === "23502") {
      return {
        status: HttpStatus.BAD_REQUEST,
        message: "Required field is missing",
      };
    }

    return {
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      message: "Database error occurred",
    };
  }

  private handleTypeORMError(exception: any): {
    status: number;
    message: string;
    error?: string;
  } {
    switch (exception.code) {
      case "23505": // Unique constraint
        return {
          status: HttpStatus.CONFLICT,
          message: "Duplicate entry",
        };
      case "23503": // Foreign key
        return {
          status: HttpStatus.BAD_REQUEST,
          message: "Reference error",
        };
      case "23502": // Not null
        return {
          status: HttpStatus.BAD_REQUEST,
          message: "Null constraint violation",
        };
      case "22P02": // Invalid input syntax
        return {
          status: HttpStatus.BAD_REQUEST,
          message: "Invalid input data",
        };
      default:
        return {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          message: "Database operation failed",
        };
    }
  }
}
