import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
import { HashingService } from 'src/auth/hashing/hashing.service';
import { TokenPayloadDto } from 'src/auth/dto/token.payload.dto';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly hashingService: HashingService,
  ) {}

  noData(): never {
    throw new NotFoundException(`There are no users in the database.`);
  }

  doubleEmail(): never {
    throw new ConflictException(`This email already exists in the database.`);
  }

  doubleUsername(): never {
    throw new ConflictException(
      `This username already exists in the database.`,
    );
  }

  notFound(): never {
    throw new NotFoundException(`I  didn't find this user in the database.`);
  }

  noUuid(id: string): never {
    throw new BadRequestException(
      `Error! '${id}' isn't a valid UUID in the database.`,
    );
  }

  canNotUpdate(): never {
    throw new UnauthorizedException(`You can't update other users.`);
  }

  public async create(createUserDto: CreateUserDto) {
    try {
      const passwordHash = await this.hashingService.hash(
        createUserDto.user_password,
      );

      const newUser = {
        user_email: createUserDto.user_email,
        user_password: passwordHash,
        userName: createUserDto.userName,
        routePolicies: createUserDto.routePolicies,
      };

      await this.userRepository.save(newUser);

      return {
        message: 'This user was created:',
        userName: createUserDto.userName,
        user_email: createUserDto.user_email,
      };
    } catch (error) {
      if (error.code === '23505') {
        const errorDetail = error.detail;

        if (errorDetail.includes('userName')) {
          this.doubleUsername();
        }

        if (errorDetail.includes('email')) {
          this.doubleEmail();
        }
      }
      throw error;
    }
  }

  public async findAll() {
    const allUsers = await this.userRepository.find();

    if (allUsers.length === 0) {
      this.noData();
    }

    return allUsers.map((user) => ({
      user_id: user.id,
      userName: user.userName,
      createdAt: user.createdAt,
    }));
  }

  public async findOne(id: string) {
    try {
      const user = await this.userRepository.findOneBy({ id });

      if (!user) {
        this.notFound();
      }

      return {
        userName: user.userName,
        user_email: user.user_email,
        createdAt: user.createdAt,
      };
    } catch (error) {
      if (error.code === '22P02') {
        this.noUuid(id);
      }

      throw error;
    }
  }

  public async update(
    id: string,
    updateUserDto: UpdateUserDto,
    tokenPayloadDto: TokenPayloadDto,
  ) {
    try {
      const user = await this.userRepository.findOneBy({ id });

      if (!user) {
        this.notFound();
      }

      if (user.id != tokenPayloadDto.sub) {
        this.canNotUpdate();
      }

      if (updateUserDto.userName) {
        user.userName = updateUserDto.userName;
      }

      if (updateUserDto.user_email) {
        user.user_email = updateUserDto.user_email;
      }

      if (updateUserDto.user_password) {
        user.user_password = await this.hashingService.hash(
          updateUserDto.user_password,
        );
      }

      await this.userRepository.save(user);
      return {
        message: `${user.userName} was updated.`,
      };
    } catch (error) {
      if (error.code === '22P02') {
        this.noUuid(id);
      }

      if (error.code === '23505') {
        const errorDetail = error.detail;
        console.log(errorDetail);

        if (errorDetail.includes('userName')) {
          this.doubleUsername();
        }

        if (errorDetail.includes('email')) {
          this.doubleEmail();
        }
      }

      throw error;
    }
  }

  public async remove(id: string) {
    try {
      const user = await this.userRepository.findOneBy({ id });

      if (!user) {
        this.notFound();
      }

      await this.userRepository.softRemove(user);

      return `${user.userName} was deleted.`;
    } catch (error) {
      if (error.code === '22P02') {
        this.noUuid(id);
      }
      throw error;
    }
  }

  public async findOneByEmail(email: string) {
    const user = await this.userRepository.findOneBy({ user_email: email });

    return user;
  }

  public async findOneByIdAndActive(id: string, active: boolean) {
    const user = await this.userRepository.findOneBy({
      id: id,
      active: active,
    });

    return user;
  }
}
