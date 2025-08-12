import { Injectable } from '@nestjs/common';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsString,
  IsStrongPassword,
  MaxLength,
  MinLength,
} from 'class-validator';
import { RoutePoliciesEnum } from 'src/auth/enum/route-policies.enum';

@Injectable()
export class CreateUserDto {
  @IsEmail()
  @IsNotEmpty()
  @MinLength(10)
  user_email: string;

  @IsStrongPassword()
  @IsNotEmpty()
  @MinLength(10)
  user_password: string;

  @IsString()
  @MinLength(8)
  @MaxLength(16)
  userName: string;

  @IsEnum(RoutePoliciesEnum, { each: true })
  routePolicies: RoutePoliciesEnum[];
}
