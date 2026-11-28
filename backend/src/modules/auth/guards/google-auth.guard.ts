import { ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Request } from 'express';

@Injectable()
export class GoogleAuthGuard extends AuthGuard('google') {
  override getAuthenticateOptions(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest<Request>();
    const returnUrl = req.query.returnUrl as string;
    if (returnUrl) {
      return {
        state: Buffer.from(returnUrl).toString('base64'),
      };
    }
    return {};
  }
}
