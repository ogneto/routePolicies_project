import { Injectable } from '@nestjs/common';

@Injectable()
export class TokenPayloadDto {
  sub: string;
  iat: number;
  exp: number;
  aud: string;
  iss: string;
}
