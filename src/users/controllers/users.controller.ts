import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { CreateUserDto } from '../dtos/create-user.dto';
import { PartialUptadeUserDto } from '../dtos/partial-update-user.dto';
import { User } from '../entities/user.entity';
import { UserMapper } from '../mappers/user.mapper';

@Controller('usuarios')
export class UsersController {
    private users: User[] = [];
    private currentId = 1;

  @Get()
  findAll() {
    return this.users.map((user) => UserMapper.toResponse(user));
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    const user = this.users.find((u) => u.id === Number(id));
    if (!user) return { error: 'User not found' };
    return UserMapper.toResponse(user);
  }

  @Post()
  create(@Body() dto: CreateUserDto) {
    const entity: User = UserMapper.toEntity(this.currentId++, dto);
    this.users.push(entity);
    return UserMapper.toResponse(entity);
  }

  @Patch(':id')
  PartialUptadeUserDto(@Param('id') id: string, @Body() dto: PartialUptadeUserDto) {
    const user = this.users.find((u) => u.id === Number(id));
    if (!user) return { error: 'User not found' };
    if (dto.name !== undefined) user.name = dto.name;
    if (dto.email !== undefined) user.email = dto.email;
    return UserMapper.toResponse(user);
  }
}
