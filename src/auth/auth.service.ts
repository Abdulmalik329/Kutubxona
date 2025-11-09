import { Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcryptjs";
import { UsersService } from "../users/users.service";
import { RegisterDto } from "./dto/register.dto";
import { LoginDto } from "./dto/login.dto";

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.usersService.findByEmail(dto.email);
    if (existing) throw new UnauthorizedException("Email already registered");

    const newUser = await this.usersService.create(dto);
    // create OTP and send email in controller after registration
    return newUser;
  }

  async validateUserByPassword(email: string, password: string) {
    const user = await this.usersService.findByEmail(email);
    if (!user) return null;
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return null;
    const { password_hash, refresh_token_hash, ...rest } = user as any;
    return rest;
  }

  async getTokens(payload: { id: number; email: string; role: string }) {
    const [access_token, refresh_token] = await Promise.all([
      this.jwtService.signAsync(
        { sub: payload.id, email: payload.email, role: payload.role },
        { expiresIn: process.env.JWT_EXPIRES || "15m" }
      ),
      this.jwtService.signAsync(
        { sub: payload.id },
        { expiresIn: process.env.JWT_REFRESH_EXPIRES || "7d" }
      ),
    ]);
    return { access_token, refresh_token };
  }

  async refreshTokens(userId: number, refreshToken: string) {
    const valid = await this.usersService.validateRefreshToken(
      userId,
      refreshToken
    );
    if (!valid) throw new UnauthorizedException("Invalid refresh token");
    const user = await this.usersService.findById(userId);
    const tokens = await this.getTokens({
      id: user.id,
      email: user.email,
      role: user.role,
    });
    await this.usersService.setRefreshTokenHash(user.id, tokens.refresh_token);
    return tokens;
  }

  async logout(userId: number) {
    await this.usersService.setRefreshTokenHash(userId, null);
  }

  verifyToken(token: string) {
    try {
      return this.jwtService.verify(token);
    } catch (e) {
      return null;
    }
  }
}
