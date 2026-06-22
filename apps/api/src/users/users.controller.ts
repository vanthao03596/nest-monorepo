import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import {
  CreateUserDto,
  UpdateUserDto,
  UserDto,
  UuidParamDto,
} from './dto/user.dto';
import { UsersService } from './users.service';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Post()
  @ApiOperation({ operationId: 'createUser', summary: 'Create a user' })
  @ApiCreatedResponse({ type: UserDto })
  create(@Body() body: CreateUserDto) {
    return this.users.create(body);
  }

  @Get()
  @ApiOperation({ operationId: 'getUsers', summary: 'List users' })
  @ApiOkResponse({ type: UserDto, isArray: true })
  findAll() {
    return this.users.findAll();
  }

  @Get(':id')
  @ApiOperation({ operationId: 'getUser', summary: 'Get a user by id' })
  @ApiOkResponse({ type: UserDto })
  findOne(@Param() { id }: UuidParamDto) {
    return this.users.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ operationId: 'updateUser', summary: 'Update a user' })
  @ApiOkResponse({ type: UserDto })
  update(@Param() { id }: UuidParamDto, @Body() body: UpdateUserDto) {
    return this.users.update(id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ operationId: 'deleteUser', summary: 'Soft-delete a user' })
  @ApiNoContentResponse()
  remove(@Param() { id }: UuidParamDto) {
    return this.users.remove(id);
  }
}
