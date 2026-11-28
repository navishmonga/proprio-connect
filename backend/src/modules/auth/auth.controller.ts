import {
  Controller,
  Post,
  Body,
  UseGuards,
  Get,
  Req,
  Res,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { ConfigService } from '@nestjs/config';
import {
  ForgotPasswordDto,
  ResetPasswordDto,
} from './dto/password-reset.dto.js';
import { Throttle } from '@nestjs/throttler';
import { LocalAuthGuard } from './guards/local-auth.guard.js';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';
import { JwtRefreshGuard } from './guards/jwt-refresh.guard.js';
import { GoogleAuthGuard } from './guards/google-auth.guard.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { Public } from '../../common/decorators/public.decorator.js';
import type { UserDocument } from '../users/schemas/user.schema.js';
import type { AuthenticatedUser } from '../../common/interfaces/index.js';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {}


  @Public()
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post('register')
  @ApiOperation({ summary: 'Register a new user (Owner, Property Manager, or Tenant)' })
  @ApiResponse({ status: 201, description: 'User successfully registered' })
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Public()
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @UseGuards(LocalAuthGuard)
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login with email and password' })
  @ApiResponse({ status: 200, description: 'User successfully logged in' })
  async login(
    @CurrentUser() user: UserDocument,
    @Body() _loginDto: LoginDto,
  ) {
    return this.authService.login(user);
  }

  @Public()
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Send password reset email' })
  async forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.forgotPassword(dto.email);
  }

  @Public()
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reset password with token' })
  async resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword(dto.token, dto.newPassword);
  }

  // GOOGLE OAUTH
  @Public()
  @Get('google')
  @UseGuards(GoogleAuthGuard)
  @ApiOperation({ summary: 'Initiate Google OAuth' })
  async googleAuth() {
    // Initiates the Google OAuth flow with optional state
  }

  @Public()
  @Get('google/callback')
  @UseGuards(GoogleAuthGuard)
  @ApiOperation({ summary: 'Google OAuth callback URL' })
  async googleAuthCallback(@Req() req: Request, @Res() res: Response) {
    const authResult = await this.authService.googleAuth(req.user as any);

    const configuredOrigin =
      this.configService.get<string>('frontendUrl') ||
      this.configService.get<string>('cors.origin') ||
      'http://localhost:8080';

    // SEC-04 fix: validate state-supplied URL against the allowed origin
    let clientUrl = configuredOrigin;
    const state = req.query.state as string;
    if (state) {
      try {
        const decoded = Buffer.from(state, 'base64').toString('utf-8');
        const decodedUrl = new URL(decoded);
        const allowedUrl = new URL(configuredOrigin);
        // Only allow redirect to the same hostname as the configured frontend
        if (
          decodedUrl.hostname === allowedUrl.hostname ||
          decodedUrl.hostname === 'localhost' ||
          decodedUrl.hostname === '127.0.0.1'
        ) {
          clientUrl = decoded;
        }
      } catch {
        // ignore invalid state / URL parse errors — use default
      }
    }

    // SEC-05 fix: use URL fragment (#) instead of query string so tokens are
    // never sent to servers, CDNs, or captured in access logs.
    return res.redirect(
      `${clientUrl}/auth#token=${authResult.token}&refreshToken=${authResult.refreshToken}&role=${authResult.user.role}`,
    );
  }


  @Public()
  @Post('google/simulate')
  @ApiOperation({ summary: 'Simulate Google OAuth Login (for demo/development before Google credentials are set)' })
  async simulateGoogleLogin(@Body() profile: { email: string; name: string; avatar?: string }) {
    return this.authService.googleAuth({
      googleId: `google_sim_${Date.now()}`,
      email: profile.email,
      name: profile.name,
      avatar: profile.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150',
    });
  }

  @ApiBearerAuth('JWT-auth')
  @UseGuards(JwtRefreshGuard)
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token' })
  async refreshTokens(
    @CurrentUser() user: AuthenticatedUser & { refreshToken: string },
  ) {
    return this.authService.refreshTokens(user);
  }

  @ApiBearerAuth('JWT-auth')
  @UseGuards(JwtAuthGuard)
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Logout user' })
  async logout(@CurrentUser() user: AuthenticatedUser) {
    return this.authService.logout(user.id);
  }

  @ApiBearerAuth('JWT-auth')
  @UseGuards(JwtAuthGuard)
  @Get('me')
  @ApiOperation({ summary: 'Get current user profile and organization' })
  async getMe(@CurrentUser() user: AuthenticatedUser) {
    return this.authService.getMe(user.id);
  }
}
