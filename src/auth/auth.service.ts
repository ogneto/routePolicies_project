import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { LoginDto } from './dto/login.dto';
import { UserService } from 'src/user/user.service';
import { HashingService } from './hashing/hashing.service';
import jwtConfig from './configs/jwt.config';
import { ConfigType } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { User } from 'src/user/entities/user.entity';
import { RefreshTokenDto } from 'src/auth/dto/refresh-token.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly hashingService: HashingService,
    @Inject(jwtConfig.KEY)
    private readonly jwtConfiguartions: ConfigType<typeof jwtConfig>,
    private readonly jwtService: JwtService,
  ) {}

  unauthorized(): never {
    throw new UnauthorizedException(`Invalid login.`);
  }

  public async userLogin(loginDto: LoginDto) {
    const user = await this.userService.findOneByEmail(loginDto.email);

    if (!user) {
      this.unauthorized();
    }

    const passwordIsValid = await this.hashingService.compare(
      loginDto.password,
      user.user_password,
    );

    if (!passwordIsValid) {
      this.unauthorized();
    }

    return this.generateTokens(user);
  }

  private async generateTokens(user: User) {
    const accesToken = await this.signAsync(
      user.id,
      this.jwtConfiguartions.expiresIn,
    );
    const refreshToken = await this.signAsync(
      user.id,
      this.jwtConfiguartions.expiresInRefresh,
    );

    return {
      accesToken,
      refreshToken,
    };
  }

  private async signAsync(sub: string, expiresIn: number) {
    return await this.jwtService.signAsync(
      {
        sub,
      },
      {
        issuer: this.jwtConfiguartions.issuer,
        audience: this.jwtConfiguartions.audience,
        secret: this.jwtConfiguartions.secret,
        expiresIn,
      },
    );
  }

  public async refreshToken(refreshTokenDto: RefreshTokenDto) {
    try {
      const { sub } = await this.jwtService.verifyAsync(
        refreshTokenDto.refreshToken,
        this.jwtConfiguartions,
      );

      const user = await this.userService.findOneByIdAndActive(sub, true);

      if (!user) {
        this.userService.notFound();
      }

      return this.generateTokens(user);
    } catch (error) {
      throw new UnauthorizedException(error.message);
    }
  }
}
