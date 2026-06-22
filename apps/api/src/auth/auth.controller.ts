import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser } from './current-user.decorator';
import {
  AuthSessionDto,
  AuthTokensDto,
  LoginDto,
  RefreshTokenDto,
  RegisterDto,
} from './dto/auth.dto';
import { Public } from './public.decorator';
import { AuthService } from './auth.service';
import { UserDto } from '../users/dto/user.dto';
import { UsersService } from '../users/users.service';
import type { AuthUser } from './auth.types';

/**
 * REST surface for user auth. Explicit `operationId`s give orval clean,
 * stable hook names on the frontend.
 *
 * NOTE: register/login/refresh return the refresh token in the response BODY
 * for now — it is the simplest thing that works with the orval-generated client.
 * In production the refresh token SHOULD instead be set as an httpOnly, Secure,
 * SameSite cookie so it is never readable from JS (XSS-resistant); the access
 * token can stay in the body. That change is a deliberate decision still to be
 * made — see the summary callout.
 */
@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly users: UsersService,
  ) {}

  @Post('register')
  @Public()
  @ApiOperation({ operationId: 'register', summary: 'Register and log in' })
  @ApiCreatedResponse({ type: AuthSessionDto })
  register(@Body() body: RegisterDto) {
    return this.auth.register(body);
  }

  @Post('login')
  @Public()
  @HttpCode(200)
  @ApiOperation({
    operationId: 'login',
    summary: 'Log in with email + password',
  })
  @ApiOkResponse({ type: AuthSessionDto })
  login(@Body() body: LoginDto) {
    return this.auth.login(body);
  }

  @Post('refresh')
  @Public()
  @HttpCode(200)
  @ApiOperation({
    operationId: 'refresh',
    summary: 'Rotate a refresh token into a new token pair',
  })
  @ApiOkResponse({ type: AuthTokensDto })
  refresh(@Body() body: RefreshTokenDto) {
    return this.auth.refresh(body.refreshToken);
  }

  @Post('logout')
  @HttpCode(204)
  @ApiBearerAuth()
  @ApiOperation({ operationId: 'logout', summary: 'Revoke a refresh token' })
  @ApiNoContentResponse()
  logout(@Body() body: RefreshTokenDto) {
    return this.auth.logout(body.refreshToken);
  }

  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({
    operationId: 'getCurrentUser',
    summary: 'Get the current user',
  })
  @ApiOkResponse({ type: UserDto })
  me(@CurrentUser() user: AuthUser) {
    return this.users.findOne(user.id);
  }
}
