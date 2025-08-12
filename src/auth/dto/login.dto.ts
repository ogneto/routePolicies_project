import { Injectable } from '@nestjs/common';
import { IsEmail, IsStrongPassword } from 'class-validator';

@Injectable()
export class LoginDto {
  @IsEmail()
  email: string;

  @IsStrongPassword()
  password: string;
}
