import {
  Body,
  Controller,
  Post,
  Res,
  HttpCode,
  UseGuards,
  Req,
  Get,
} from "@nestjs/common";
import type { Response, Request } from "express";
import { ApiTags, ApiOperation } from "@nestjs/swagger";
import { AuthService } from "./auth.service";
import { RegisterDto } from "./dto/register.dto";
import { LoginDto } from "./dto/login.dto";
import { UsersService } from "../users/users.service";
import { JwtAuthGuard } from "../common/guards/jwt-auth.guard";

@ApiTags("Auth")
@Controller("auth")
export class AuthController {
  constructor(
    private authService: AuthService,
    private usersService: UsersService
  ) {}

  @Post("register")
  @ApiOperation({ summary: "Register user" })
  async register(@Body() dto: RegisterDto) {
    const user = await this.authService.register(dto);
    return { message: "Registered successfully", userId: user.id };
  }

  @HttpCode(200)
  @Post("login")
  @ApiOperation({
    summary: "Login (returns tokens; refresh token set in cookie)",
  })
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response
  ) {
    const user = await this.authService.validateUserByPassword(
      dto.email,
      dto.password
    );
    if (!user) throw new Error("Invalid credentials");

    const tokens = await this.authService.getTokens({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    res.cookie("refresh_token", tokens.refresh_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 7 * 24 * 60 * 60 * 1000,
      sameSite: "lax",
    });

    return { access_token: tokens.access_token };
  }

  @Post("refresh")
  @ApiOperation({
    summary: "Refresh access token (uses refresh cookie or body)",
  })
  async refresh(@Req() req: Request, @Body() body: { refresh_token?: string }) {
    const cookieToken =
      (req.cookies && req.cookies.refresh_token) || body.refresh_token;
    if (!cookieToken) throw new Error("No refresh token");

    const payload = this.authService.verifyToken(cookieToken);
    if (!payload) throw new Error("Invalid refresh token");

    const userId = payload.sub;
    const tokens = await this.authService.refreshTokens(userId, cookieToken);

    // set new refresh cookie
    const res = (req as any).res as Response;
    res.cookie("refresh_token", tokens.refresh_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 7 * 24 * 60 * 60 * 1000,
      sameSite: "lax",
    });

    return { access_token: tokens.access_token };
  }

  @UseGuards(JwtAuthGuard)
  @Post("logout")
  @ApiOperation({ summary: "Logout (clears refresh token cookie)" })
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const user = (req as any).user;
    await this.authService.logout(user.id);
    res.clearCookie("refresh_token");
    return { ok: true };
  }

  @UseGuards(JwtAuthGuard)
  @Get("me")
  me(@Req() req: Request) {
    return (req as any).user;
  }
}
