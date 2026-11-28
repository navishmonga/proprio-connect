import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { PaymentsService } from './payments.service.js';
import { RecordPaymentDto } from './dto/record-payment.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import type { UserDocument } from '../users/schemas/user.schema.js';

@ApiTags('payments')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Get('schedules')
  @ApiBearerAuth('JWT-auth')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List rent schedules / invoices' })
  @ApiQuery({ name: 'organizationId', required: false })
  @ApiQuery({ name: 'tenantId', required: false })
  @ApiQuery({ name: 'propertyId', required: false })
  @ApiQuery({ name: 'status', required: false })
  async getRentSchedules(@Query() query: any) {
    return this.paymentsService.getRentSchedules(query);
  }

  @Get('balance')
  @ApiBearerAuth('JWT-auth')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get outstanding balance for tenant or organization' })
  @ApiQuery({ name: 'tenantId', required: false })
  @ApiQuery({ name: 'organizationId', required: false })
  async getOutstandingBalance(@Query() query: any) {
    return this.paymentsService.getOutstandingBalance(
      query.tenantId,
      query.organizationId,
    );
  }

  @Post('record')
  @ApiBearerAuth('JWT-auth')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Record a payment manually' })
  async recordPayment(@Body() dto: RecordPaymentDto) {
    return this.paymentsService.recordPayment(dto);
  }

  @Post('stripe/create-checkout-session')
  @ApiBearerAuth('JWT-auth')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Create Stripe test mode / simulation checkout session' })
  async createStripeSession(@Body('rentScheduleId') rentScheduleId: string) {
    return this.paymentsService.createStripeCheckoutSession(rentScheduleId);
  }

  @Post('webhook')
  @ApiOperation({ summary: 'Payment webhook handler (Stripe or test simulation)' })
  async handleWebhook(@Body() body: any) {
    return this.paymentsService.handlePaymentWebhook(body);
  }

  @Get('history')
  @ApiBearerAuth('JWT-auth')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get payment transaction history' })
  @ApiQuery({ name: 'organizationId', required: false })
  @ApiQuery({ name: 'tenantId', required: false })
  @ApiQuery({ name: 'propertyId', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async getHistory(@Query() query: any) {
    return this.paymentsService.getPaymentHistory(query);
  }
}
