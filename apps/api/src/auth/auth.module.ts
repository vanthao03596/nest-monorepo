import { Module } from '@nestjs/common';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { RefreshToken } from './entities/refresh-token.entity';
import { AuthHttpExceptionFilter } from './filters/auth-http-exception.filter';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { JwtWrapperService } from './jwt/jwt-wrapper.service';
import { AccessTokenService } from './token/access-token.service';
import { RefreshTokenService } from './token/refresh-token.service';

/**
 * Twenty-style in-app auth: a feature module of the server, not a package. It
 * borrows `UsersService` for persistence and owns everything token-related.
 *
 * `JwtModule.register({})` provides a bare `JwtService`; the per-call secret,
 * algorithm and expiry are supplied by `JwtWrapperService`, which is the single
 * place those decisions live (see its per-type secret derivation).
 */
@Module({
  imports: [
    UsersModule,
    TypeOrmModule.forFeature([RefreshToken]),
    JwtModule.register({}),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    JwtWrapperService,
    AccessTokenService,
    RefreshTokenService,
    // Global authentication gate. Registered here (not in AppModule) so it can
    // inject AccessTokenService from this module; APP_GUARD still applies it
    // app-wide. @Public() opts a route out.
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    // Owns this module's AuthException -> HTTP mapping, beside the codes it maps.
    // @Catch(AuthException) scopes it; APP_FILTER keeps it global. Mirrors the
    // Users module's per-module filter pattern.
    { provide: APP_FILTER, useClass: AuthHttpExceptionFilter },
  ],
})
export class AuthModule {}
