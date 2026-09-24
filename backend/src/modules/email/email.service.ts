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

  async sendMaintenanceNotification(
    landlordEmail: string,
    tenantName: string,
    propertyName: string,
    issueTitle: string,
  ): Promise<boolean> {
    return this.sendEmail({
      to: landlordEmail,
      subject: `New Maintenance Request: ${issueTitle}`,
      html: `
        <h2>New Maintenance Request</h2>
        <p>A new maintenance request has been submitted:</p>
        <ul>
          <li><strong>Property:</strong> ${propertyName}</li>
          <li><strong>Tenant:</strong> ${tenantName}</li>
          <li><strong>Issue:</strong> ${issueTitle}</li>
        </ul>
        <p>Please log in to your dashboard to review and address this request.</p>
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
      subject: `Payment Reminder: $${amount} due on ${dueDate.toLocaleDateString()}`,
      html: `
        <h2>Payment Reminder</h2>
        <p>This is a friendly reminder that your rent payment is due:</p>
        <ul>
          <li><strong>Property:</strong> ${propertyName}</li>
          <li><strong>Amount:</strong> $${amount}</li>
          <li><strong>Due Date:</strong> ${dueDate.toLocaleDateString()}</li>
        </ul>
        <p>Please ensure your payment is made on time to avoid late fees.</p>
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
      subject: `Payment Confirmation: $${amount} received`,
      html: `
        <h2>Payment Confirmation</h2>
        <p>Thank you! Your payment has been received:</p>
        <ul>
          <li><strong>Property:</strong> ${propertyName}</li>
          <li><strong>Amount:</strong> $${amount}</li>
          <li><strong>Date:</strong> ${paidDate.toLocaleDateString()}</li>
          <li><strong>Transaction ID:</strong> ${transactionId}</li>
        </ul>
        <p>Best regards,<br>PropiO Connect Team</p>
      `,
    });
  }

  async sendWelcomeEmail(
    userEmail: string,
    userName: string,
  ): Promise<boolean> {
    return this.sendEmail({
      to: userEmail,
      subject: 'Welcome to PropiO Connect!',
      html: `
        <h2>Welcome to PropiO Connect!</h2>
        <p>Hi ${userName},</p>
        <p>Thank you for joining PropiO Connect, your property management solution.</p>
        <p>With PropiO Connect you can:</p>
        <ul>
          <li>Manage your properties efficiently</li>
          <li>Track maintenance requests</li>
          <li>Handle payments seamlessly</li>
          <li>Communicate with landlords/tenants directly</li>
        </ul>
        <p>If you have any questions, feel free to reach out to our support team.</p>
        <p>Best regards,<br>PropiO Connect Team</p>
      `,
    });
  }
}
