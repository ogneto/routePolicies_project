import { forwardRef, Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { HashingService } from './hashing/hashing.service';
import { BcryptServive } from './hashing/bcrypt.service';
import { UserModule } from 'src/user/user.module';
import { ConfigModule } from '@nestjs/config';
import jwtConfig from './configs/jwt.config';
import { JwtModule } from '@nestjs/jwt';
import { AuthTokenGuard } from './guards/auth-token.guard';

@Module({
  imports: [
    forwardRef(() => UserModule),
    ConfigModule.forFeature(jwtConfig),
    JwtModule.registerAsync(jwtConfig.asProvider()),
  ],
  providers: [
    AuthService,
    {
      provide: HashingService,
      useClass: BcryptServive,
    },
    AuthTokenGuard,
  ],
  controllers: [AuthController],
  exports: [HashingService, JwtModule, ConfigModule, AuthTokenGuard],
})
export class AuthModule {}
