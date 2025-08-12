import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { TokenPayloadParam } from 'src/auth/params/token-payload.param';
import { TokenPayloadDto } from 'src/auth/dto/token.payload.dto';
import { AuthTokenGuard } from 'src/auth/guards/auth-token.guard';
import { RoutePolicyGuard } from 'src/auth/guards/route-policy.guard';
import { RoutePoliciesEnum } from 'src/auth/enum/route-policies.enum';
import { SetRoutePolicies } from 'src/auth/decorators/route-policies.decorator';

@UseGuards(AuthTokenGuard, RoutePolicyGuard)
@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  create(@Body() createUserDto: CreateUserDto) {
    return this.userService.create(createUserDto);
  }

  @Get()
  @SetRoutePolicies(RoutePoliciesEnum.findAllUsers)
  findAll() {
    return this.userService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.userService.findOne(id);
  }

  @Patch(':id')
  @SetRoutePolicies(RoutePoliciesEnum.updateUser)
  update(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
    @TokenPayloadParam() tokenPayloadDto: TokenPayloadDto,
  ) {
    return this.userService.update(id, updateUserDto, tokenPayloadDto);
  }

  @Delete(':id')
  @SetRoutePolicies(RoutePoliciesEnum.deleteUser)
  remove(@Param('id') id: string) {
    return this.userService.remove(id);
  }
}
