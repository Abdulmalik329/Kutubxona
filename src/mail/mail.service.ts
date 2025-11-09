import { Injectable, Logger } from "@nestjs/common";
import * as nodemailer from "nodemailer";

@Injectable()
export class MailService {
  private transporter;
  private readonly logger = new Logger(MailService.name);

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.MAIL_HOST || "smtp.gmail.com",
      port: parseInt(process.env.MAIL_PORT || "587"),
      secure: false,
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
    });
  }

  async sendOtp(to: string, otp: string) {
    const info = await this.transporter.sendMail({
      from: process.env.MAIL_FROM || process.env.MAIL_USER,
      to,
      subject: "Your verification code",
      text: `Your OTP code: ${otp}`,
      html: `<p>Your OTP code: <strong>${otp}</strong></p>`,
    });
    this.logger.log(`Sent OTP to ${to}: ${info.messageId}`);
    return info;
  }

  async sendWelcome(to: string) {
    return this.transporter.sendMail({
      from: process.env.MAIL_FROM || process.env.MAIL_USER,
      to,
      subject: "Welcome!",
      text: "Welcome to our service",
    });
  }
}
