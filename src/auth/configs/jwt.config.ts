import { registerAs } from '@nestjs/config';

export default registerAs('jwtConfigurations', () => {
  return {
    secret: process.env.JWT_SECRET,
    issuer: process.env.JWT_ISSUER,
    audience: process.env.JWT_AUDIENCE,
    expiresIn: Number(process.env.JWT_TTL),
    expiresInRefresh: Number(process.env.JWT_TTL_REFRESH),
  };
});
