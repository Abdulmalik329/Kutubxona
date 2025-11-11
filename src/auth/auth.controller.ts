import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  Res,
  Req,
  Get,
  Param,
} from "@nestjs/common";
import type { Request, Response } from "express";
import { ApiTags, ApiOperation, ApiResponse } from "@nestjs/swagger";
import { AuthService } from "./auth.service";
import { RegisterDto } from "./dto/register.dto";
import { LoginDto } from "./dto/login.dto";

@ApiTags("Authentication")
@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // ✅ REGISTER
  @Post("register")
  @ApiOperation({ summary: "Register new user" })
  @ApiResponse({ status: 201, description: "User registered successfully" })
  @ApiResponse({ status: 409, description: "User already exists" })
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  // ✅ LOGIN (refresh token cookie’da saqlanadi)
  @Post("login")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Login with email and password" })
  @ApiResponse({ status: 200, description: "Login successful" })
  @ApiResponse({
    status: 401,
    description: "Invalid credentials or email not verified",
  })
  async login(
    @Body() loginDto: LoginDto,
    @Res({ passthrough: true }) res: Response
  ) {
    return this.authService.login(loginDto, res);
  }

  // auth.controller.ts
  @Get("verify-email/:token")
  @ApiOperation({ summary: "Verify user email via token link" })
  async verifyEmail(@Param("token") token: string, @Res() res: Response) {
    try {
      console.log("🔑 Kelgan token:", token); // Debug

      const result = await this.authService.verifyEmail(token);
      console.log("✅ Email tasdiqlandi:", result);

      // Simple HTML response
      const html = `
    <!DOCTYPE html>
    <html>
    <head>
        <title>Email Tasdiqlandi</title>
        <style>
            body { font-family: Arial; text-align: center; padding: 50px; }
            .success { color: green; font-size: 24px; }
        </style>
    </head>
    <body>
        <div class="success">✅ Email muvaffaqiyatli tasdiqlandi!</div>
        <p>Endi tizimga kirishingiz mumkin.</p>
        <a href="/api/auth/login">Kirish</a>
    </body>
    </html>
    `;

      return res.send(html);
    } catch (error) {
      console.log("❌ Xatolik:", error.message);

      const html = `
    <!DOCTYPE html>
    <html>
    <head>
        <title>Xatolik</title>
        <style>
            body { font-family: Arial; text-align: center; padding: 50px; }
            .error { color: red; font-size: 24px; }
        </style>
    </head>
    <body>
        <div class="error">❌ ${error.message}</div>
        <a href="/api/auth/register">Qayta urinish</a>
    </body>
    </html>
    `;

      return res.status(400).send(html);
    }
  }
  @Post("verify-password")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Verify old password and set a new one" })
  @ApiResponse({ status: 200, description: "Password updated successfully" })
  @ApiResponse({ status: 400, description: "Validation error" })
  async verifyPassword(
    @Body()
    data: {
      email: string;
      oldPassword: string;
      newPassword: string;
      confirmPassword: string;
    }
  ) {
    return this.authService.verifyPassword(data);
  }

  // ✅ RESEND VERIFICATION EMAIL
  // @Post("resend-verification")
  // @HttpCode(HttpStatus.OK)
  // @ApiOperation({ summary: "Resend verification email" })
  // @ApiResponse({
  //   status: 200,
  //   description: "Verification email sent successfully",
  // })
  // async resendVerification(@Body("email") email: string) {
  //   return this.authService.resendVerification(email);
  // }

  // ✅ REFRESH TOKEN
  @Post("refresh")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Refresh access token using cookie" })
  @ApiResponse({
    status: 200,
    description: "Access token refreshed successfully",
  })
  @ApiResponse({ status: 401, description: "Invalid refresh token" })
  async refreshTokens(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response
  ) {
    return this.authService.refreshTokens(req, res);
  }

  // ✅ LOGOUT (cookie’dan refreshTokenni o‘chiradi)
  @Post("logout")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Logout user" })
  @ApiResponse({ status: 200, description: "Logged out successfully" })
  async logout(@Res({ passthrough: true }) res: Response) {
    await this.authService.logout(res);
    return { message: "Logged out successfully" };
  }
}
