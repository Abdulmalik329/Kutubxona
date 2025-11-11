import { Injectable, Logger } from "@nestjs/common";
import * as nodemailer from "nodemailer";

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.MAIL_HOST || "smtp.gmail.com",
      port: parseInt(process.env.MAIL_PORT!) || 465,
      secure: true, // true for 465, false for other ports
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
    });
  }

// mail.service.ts
async sendVerificationEmail(to: string, token: string): Promise<void> {
  // ✅ Backend URL (3000 port)
  const verificationLink = `http://localhost:3000/api/auth/verify-email/${token}`;

  const mailOptions = {
    from: `"Kutubxona API" <${process.env.MAIL_USER}>`,
    to: to,
    subject: "Emailingizni tasdiqlang - Kutubxona API",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Email tasdiqlash</h2>
        <p>Quyidagi havolani bosing:</p>
        <a href="${verificationLink}" style="background: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
          Tasdiqlash
        </a>
        <p>Yoki bu linkni oching: ${verificationLink}</p>
      </div>
    `,
  };

  await this.transporter.sendMail(mailOptions);
}}