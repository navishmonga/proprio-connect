import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service.js';
import { EmailService } from '../email/email.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoggerService } from '../../shared/services/logger/logger.service.js';
import { AuthenticatedUser } from '../../common/interfaces/index.js';
import { UserDocument } from '../users/schemas/user.schema.js';
import { USER_ROLES } from '../../common/constants/index.js';

interface TokenPayload {
  sub: string;
  email: string;
  role: string;
  orgId?: string;
}

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private emailService: EmailService,
    private logger: LoggerService,
  ) {
    this.logger.setContext('AuthService');
  }

  async validateUser(
    email: string,
    password: string,
  ): Promise<UserDocument | null> {
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      return null;
    }

    const isPasswordValid = await this.usersService.validatePassword(
      password,
      user.password,
    );

    if (!isPasswordValid) {
      return null;
    }

    if (!user.isActive) {
      return null;
    }

    return user;
  }

  async login(user: UserDocument) {
    const tokens = await this.generateTokens(user);
    await this.usersService.updateRefreshToken(user.id, tokens.refreshToken);

    this.logger.log(`User logged in: ${user.email}`);

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
        phone: user.phone,
        currentOrganizationId: user.currentOrganizationId,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      ...tokens,
    };
  }

  async register(registerDto: RegisterDto) {
    const existingUser = await this.usersService.findByEmail(registerDto.email);
    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    const user = await this.usersService.create({
      ...registerDto,
    });

    const tokens = await this.generateTokens(user);
    await this.usersService.updateRefreshToken(user.id, tokens.refreshToken);

    this.logger.log(`User registered: ${user.email}`);

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
        phone: user.phone,
        currentOrganizationId: user.currentOrganizationId,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      ...tokens,
    };
  }

  async googleAuth(profile: {
    googleId: string;
    email: string;
    name: string;
    avatar?: string;
  }) {
    let user = await this.usersService.findByEmail(profile.email);
    if (!user) {
      user = await this.usersService.create({
        email: profile.email,
        name: profile.name,
        password: '',
        role: USER_ROLES.TENANT,
        avatar: profile.avatar || null,
        googleId: profile.googleId,
      } as any);
    } else if (!user.googleId) {
      user.googleId = profile.googleId;
      if (profile.avatar && !user.avatar) user.avatar = profile.avatar;
      await user.save();
    }

    return this.login(user);
  }

  async forgotPassword(email: string): Promise<{ success: boolean; message: string; resetToken?: string }> {
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      return {
        success: true,
        message: 'If an account exists with this email, a reset link has been sent.',
      };
    }

    const jwtSecret = this.configService.get<string>('jwt.secret');
    if (!jwtSecret) throw new Error('JWT_SECRET is not configured');

    const resetToken = await this.jwtService.signAsync(
      { sub: user.id, email: user.email, type: 'pwd_reset' },
      {
        secret: jwtSecret,
        expiresIn: 3600, // 1 hour
      },
    );

    const clientOrigin =
      this.configService.get<string>('cors.origin') || 'http://localhost:5173';
    const resetUrl = `${clientOrigin}/auth?tab=reset&token=${resetToken}`;

    await this.emailService.sendPasswordResetEmail(user.email, resetUrl);

    return {
      success: true,
      message: 'Password reset link has been sent to your email.',
      resetToken, // also returned for demo testing convenience
    };
  }

  async resetPassword(token: string, newPassword: string): Promise<{ success: boolean; message: string }> {
    try {
      const jwtSecret = this.configService.get<string>('jwt.secret');
      if (!jwtSecret) throw new Error('JWT_SECRET is not configured');
      const payload = await this.jwtService.verifyAsync(token, {
        secret: jwtSecret,
      });

      if (payload.type !== 'pwd_reset') {
        throw new BadRequestException('Invalid token type');
      }

      await this.usersService.updatePassword(payload.sub, newPassword);

      return { success: true, message: 'Password has been successfully updated' };
    } catch {
      throw new BadRequestException('Invalid or expired password reset token');
    }
  }

  async refreshTokens(user: AuthenticatedUser & { refreshToken: string }) {
    const fullUser = await this.usersService.findById(user.id);
    const tokens = await this.generateTokens(fullUser);
    await this.usersService.updateRefreshToken(user.id, tokens.refreshToken);

    this.logger.log(`Token refreshed for: ${user.email}`);

    return { token: tokens.token };
  }

  async logout(userId: string) {
    await this.usersService.updateRefreshToken(userId, null);
    this.logger.log(`User logged out: ${userId}`);
    return { message: 'Logged out successfully' };
  }

  async getMe(userId: string) {
    const user = await this.usersService.findById(userId);
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      avatar: user.avatar,
      phone: user.phone,
      bio: user.bio,
      currentOrganizationId: user.currentOrganizationId,
      emergencyContact: user.emergencyContact,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  private async generateTokens(user: UserDocument) {
    const payload: TokenPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      orgId: user.currentOrganizationId ? String(user.currentOrganizationId) : undefined,
    };

    const jwtSecret = this.configService.get<string>('jwt.secret');
    const refreshSecret = this.configService.get<string>('jwt.refreshSecret');
    if (!jwtSecret || !refreshSecret) {
      throw new Error('JWT_SECRET or JWT_REFRESH_SECRET is not configured');
    }

    const [token, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: jwtSecret,
        expiresIn: 3600, // 1 hour
      }),
      this.jwtService.signAsync(payload, {
        secret: refreshSecret,
        expiresIn: 604800, // 7 days
      }),
    ]);

    return { token, refreshToken };
  }
}
