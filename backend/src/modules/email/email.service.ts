import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { LoggerService } from '../../shared/services/logger/logger.service.js';

export interface EmailOptions {
  to: string | string[];
  subject: string;
  text?: string;
  html?: string;
}

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter | null = null;
  private fromEmail: string;
  private isConfigured = false;

  constructor(
    private configService: ConfigService,
    private logger: LoggerService,
  ) {
    this.logger.setContext('EmailService');
    this.fromEmail =
      this.configService.get<string>('email.from') ||
      'noreply@propioconnect.com';

    const host = this.configService.get<string>('email.host');
    const port = this.configService.get<number>('email.port');
    const user = this.configService.get<string>('email.user');
    const pass = this.configService.get<string>('email.pass');

    if (host && user && pass && user !== 'your_mailtrap_username') {
      this.transporter = nodemailer.createTransport({
        host,
        port,
        auth: { user, pass },
      });
      this.isConfigured = true;
      this.logger.log('Email service configured successfully');
    } else {
      this.logger.warn(
        'Email service not configured - emails will be logged only',
      );
    }
  }

  async sendEmail(options: EmailOptions): Promise<boolean> {
    const { to, subject, text, html } = options;

    if (!this.isConfigured || !this.transporter) {
      this.logger.log(`[EMAIL MOCK] To: ${to}, Subject: ${subject}`);
      this.logger.log(`[EMAIL MOCK] Content: ${text || html}`);
      return true;
    }

    try {
      await this.transporter.sendMail({
        from: this.fromEmail,
        to: Array.isArray(to) ? to.join(', ') : to,
        subject,
        text,
        html,
      });

      this.logger.log(`Email sent to: ${to}`);
      return true;
    } catch (error) {
      this.logger.error(`Failed to send email: ${(error as Error).message}`);
      return false;
    }
  }

  async sendPasswordResetEmail(email: string, resetUrl: string): Promise<boolean> {
    return this.sendEmail({
      to: email,
      subject: 'Reset Your PropiO Connect Password',
      html: `
        <h2>Password Reset Request</h2>
        <p>You requested a password reset. Click the link below to set a new password:</p>
        <p><a href="${resetUrl}" style="padding: 10px 20px; background-color: #2563eb; color: #fff; text-decoration: none; border-radius: 5px;">Reset Password</a></p>
        <p>If you did not request this, please ignore this email.</p>
        <p>Best regards,<br>PropiO Connect Team</p>
      `,
    });
  }

  async sendMaintenanceNotification(
    recipientEmail: string,
    title: string,
    status: string,
    notes?: string,
  ): Promise<boolean> {
    return this.sendEmail({
      to: recipientEmail,
      subject: `Maintenance Request Update: ${title} [${status.toUpperCase()}]`,
      html: `
        <h2>Maintenance Request Update</h2>
        <p>Your maintenance request status has been updated:</p>
        <ul>
          <li><strong>Request:</strong> ${title}</li>
          <li><strong>New Status:</strong> ${status}</li>
          ${notes ? `<li><strong>Notes:</strong> ${notes}</li>` : ''}
        </ul>
        <p>Best regards,<br>PropiO Connect Team</p>
      `,
    });
  }

  async sendPaymentReminder(
    tenantEmail: string,
    amount: number,
    dueDate: Date,
    propertyName: string,
  ): Promise<boolean> {
    return this.sendEmail({
      to: tenantEmail,
      subject: `Rent Due Reminder: $${amount} due on ${new Date(dueDate).toLocaleDateString()}`,
      html: `
        <h2>Rent Due Reminder</h2>
        <p>This is a reminder that your rent payment is due:</p>
        <ul>
          <li><strong>Property:</strong> ${propertyName}</li>
          <li><strong>Amount:</strong> $${amount}</li>
          <li><strong>Due Date:</strong> ${new Date(dueDate).toLocaleDateString()}</li>
        </ul>
        <p>Please log in to your tenant portal to make payment.</p>
        <p>Best regards,<br>PropiO Connect Team</p>
      `,
    });
  }

  async sendPaymentConfirmation(
    tenantEmail: string,
    amount: number,
    paidDate: Date,
    propertyName: string,
    transactionId: string,
  ): Promise<boolean> {
    return this.sendEmail({
      to: tenantEmail,
      subject: `Payment Received: $${amount}`,
      html: `
        <h2>Payment Received</h2>
        <p>Thank you! We have received your rent payment:</p>
        <ul>
          <li><strong>Property:</strong> ${propertyName}</li>
          <li><strong>Amount:</strong> $${amount}</li>
          <li><strong>Date:</strong> ${new Date(paidDate).toLocaleDateString()}</li>
          <li><strong>Transaction ID:</strong> ${transactionId}</li>
        </ul>
        <p>Best regards,<br>PropiO Connect Team</p>
      `,
    });
  }

  async sendLeaseExpiryNotification(
    tenantEmail: string,
    propertyName: string,
    endDate: Date,
  ): Promise<boolean> {
    return this.sendEmail({
      to: tenantEmail,
      subject: `Lease Expiration Notice: ${propertyName}`,
      html: `
        <h2>Lease Expiration Notice</h2>
        <p>Your lease for <strong>${propertyName}</strong> is scheduled to end on <strong>${new Date(endDate).toLocaleDateString()}</strong>.</p>
        <p>Please contact management regarding lease renewal or move-out arrangements.</p>
        <p>Best regards,<br>PropiO Connect Team</p>
      `,
    });
  }

  async sendWelcomeEmail(userEmail: string, userName: string): Promise<boolean> {
    return this.sendEmail({
      to: userEmail,
      subject: 'Welcome to PropiO Connect!',
      html: `
        <h2>Welcome to PropiO Connect!</h2>
        <p>Hi ${userName},</p>
        <p>Thank you for joining PropiO Connect.</p>
        <p>Best regards,<br>PropiO Connect Team</p>
      `,
    });
  }
}
