import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { POLICY_ROUTE_KEY, REQUEST_TOKEN_PAYLOAD_KEY } from '../auth.constants';
import { User } from 'src/user/entities/user.entity';

@Injectable()
export class RoutePolicyGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const policyRequiered = this.reflector.get(
      POLICY_ROUTE_KEY,
      context.getHandler(),
    );

    if (!policyRequiered) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const tokenPayload = request[REQUEST_TOKEN_PAYLOAD_KEY];

    if (!tokenPayload) {
      throw new UnauthorizedException(
        `Access denied. Required policy: ${policyRequiered}`,
      );
    }

    const { user }: { user: User } = tokenPayload;

    if (!user.routePolicies.includes(policyRequiered)) {
      throw new UnauthorizedException(
        `Access denied. Required policy: ${policyRequiered}`,
      );
    }

    return true;
  }
}
