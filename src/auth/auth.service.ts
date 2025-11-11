import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
  NotFoundException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { InjectRepository } from "@nestjs/typeorm";
import { Request, Response } from "express";
import * as bcrypt from "bcrypt";
import { v4 as uuidv4 } from "uuid";
import { Repository } from "typeorm";
import { User } from "../users/entities/user.entity";
import { RegisterDto } from "./dto/register.dto";
import { LoginDto } from "./dto/login.dto";
import { RefreshTokenDto } from "./dto/refresh-token.dto";
import { MailService } from "../mail/mail.service";

export interface Tokens {
  accessToken: string;
  refreshToken: string;
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private jwtService: JwtService,
    private mailService: MailService
  ) {}

  async register(
    registerDto: RegisterDto
  ): Promise<{ message: string; user: any }> {
    const existingUser = await this.usersRepository.findOne({
      where: [{ email: registerDto.email }, { phone: registerDto.phone }],
    });

    console.log("Register DTO role:", registerDto.role); // Debug uchun

    if (existingUser) {
      throw new ConflictException(
        "User with this email or phone already exists"
      );
    }

    const hashedPassword = await bcrypt.hash(registerDto.password, 12);
    const verificationToken = uuidv4();

    const user = this.usersRepository.create({
      ...registerDto,
      password_hash: hashedPassword,
      is_verified: false,
      role: registerDto.role,
      verification_token: verificationToken,
    });

    const savedUser = await this.usersRepository.save(user);

    try {
      await this.mailService.sendVerificationEmail(
        savedUser.email,
        verificationToken
      );
    } catch (error) {
      console.error("Email sending failed:", error.message);
    }

    const { password_hash, ...userWithoutPassword } = savedUser;
    return {
      message:
        "Registration successful. Please check your email for verification.",
      user: userWithoutPassword,
    };
  }

  async login(
    loginDto: LoginDto,
    res: Response
  ): Promise<{ user: any; accessToken: string }> {
    const user = await this.usersRepository.findOne({
      where: { email: loginDto.email },
    });

    if (!user) {
      throw new UnauthorizedException("Invalid credentials");
    }

    if (!user.is_verified) {
      throw new UnauthorizedException("Please verify your email first.");
    }

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.password_hash
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException("Invalid credentials");
    }

    const tokens = await this.generateTokens(user.id, user.role);

    // ✅ Refresh token cookie’da saqlanadi
    res.cookie("refreshToken", tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    const { password_hash, ...userWithoutPassword } = user;
    return {
      user: userWithoutPassword,
      accessToken: tokens.accessToken,
    };
  }

  // auth.service.ts
  async verifyEmail(token: string): Promise<{ message: string }> {
    console.log("🔍 Token qidirilmoqda:", token);

    // ✅ Token bo'yicha user ni qidirish
    const user = await this.usersRepository.findOne({
      where: { verification_token: token },
    });

    console.log("👤 Topilgan user:", user);

    if (!user) {
      throw new NotFoundException(
        "Noto'g'ri yoki muddati o'tgan tasdiqlash havolasi"
      );
    }

    // ✅ User ni tasdiqlash
    user.is_verified = true;
    user.verification_token = null; // Token ni o'chirish

    await this.usersRepository.save(user);
    console.log("✅ User yangilandi:", user.id, user.email, user.is_verified);

    return { message: "Email verified successfully. You can now log in." };
  }

  // ✅ RESEND VERIFICATION EMAIL
  async resendVerification(email: string): Promise<{ message: string }> {
    const user = await this.usersRepository.findOne({ where: { email } });
    if (!user) throw new BadRequestException("User not found");
    if (user.is_verified)
      throw new BadRequestException("Email is already verified");

    const verificationToken = uuidv4();
    user.verification_token = verificationToken;
    await this.usersRepository.save(user);

    await this.mailService.sendVerificationEmail(user.email, verificationToken);

    return { message: "Verification email sent successfully" };
  }

  // ✅ PASSWORD UPDATE
  async verifyPassword(data: {
    email: string;
    oldPassword: string;
    newPassword: string;
    confirmPassword: string;
  }): Promise<{ message: string }> {
    const { email, oldPassword, newPassword, confirmPassword } = data;

    const user = await this.usersRepository.findOne({ where: { email } });
    if (!user) throw new BadRequestException("User not found");

    const isMatch = await bcrypt.compare(oldPassword, user.password_hash);
    if (!isMatch) throw new UnauthorizedException("Old password is incorrect");

    if (newPassword !== confirmPassword) {
      throw new BadRequestException("New passwords do not match");
    }

    const hashed = await bcrypt.hash(newPassword, 12);
    user.password_hash = hashed;
    await this.usersRepository.save(user);

    return { message: "Password updated successfully" };
  }

  // ✅ REFRESH TOKEN
  async refreshTokens(
    req: Request,
    res: Response
  ): Promise<{ accessToken: string }> {
    try {
      const refreshToken = req.cookies?.refreshToken;
      if (!refreshToken)
        throw new UnauthorizedException("Refresh token not found");

      const payload: any = this.jwtService.verify(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET || "refresh-secret-key",
      });

      const user = await this.usersRepository.findOne({
        where: { id: payload.sub },
      });
      if (!user || !user.is_verified)
        throw new UnauthorizedException("User not found or not verified");

      const tokens = await this.generateTokens(payload.sub, payload.role);

      res.cookie("refreshToken", tokens.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      return { accessToken: tokens.accessToken };
    } catch {
      throw new UnauthorizedException("Invalid or expired refresh token");
    }
  }

  async logout(res: Response): Promise<void> {
    res.clearCookie("refreshToken");
    return;
  }

  async validateUser(userId: number): Promise<any> {
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (!user) throw new UnauthorizedException("User not found");
    if (!user.is_verified)
      throw new UnauthorizedException("Please verify your email first");

    const { password_hash, ...result } = user;
    return result;
  }

  private async generateTokens(userId: number, role: string): Promise<Tokens> {
    const payload = { sub: userId, role };

    const accessToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_SECRET || "secret-key",
      expiresIn: "1d",
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_REFRESH_SECRET || "refresh-secret-key",
      expiresIn: "7d",
    });

    return { accessToken, refreshToken };
  }
}
