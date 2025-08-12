import { SetMetadata } from '@nestjs/common';
import { RoutePoliciesEnum } from '../enum/route-policies.enum';
import { POLICY_ROUTE_KEY } from '../auth.constants';

export const SetRoutePolicies = (policy: RoutePoliciesEnum) => {
  return SetMetadata(POLICY_ROUTE_KEY, policy);
};
