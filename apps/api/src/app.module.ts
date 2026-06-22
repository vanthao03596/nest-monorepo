import { Module } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ZodValidationPipe } from 'nestjs-zod';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { CommonModule } from './common/common.module';
import { dataSourceOptions } from './config/data-source';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    // Global providers (e.g. the shared HTTP exception handler) usable by any
    // module's filter without per-module re-provisioning.
    CommonModule,
    TypeOrmModule.forRoot({
      ...dataSourceOptions,
      autoLoadEntities: true,
      // Schema is migration-driven. Opt into auto-sync explicitly for quick
      // local iteration only (`DB_SYNCHRONIZE=true`); never in production.
      synchronize: process.env.DB_SYNCHRONIZE === 'true',
    }),
    UsersModule,
    // Registers the global JwtAuthGuard (APP_GUARD) and the auth routes. The
    // guard authenticates every request unless a route is @Public().
    AuthModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // Validate every @Body/@Query/@Param backed by a Zod DTO. Replaces
    // class-validator + class-transformer entirely.
    { provide: APP_PIPE, useClass: ZodValidationPipe },
    // DomainException -> HTTP mapping now lives per-module (e.g. UsersModule's
    // UsersHttpExceptionFilter, AuthModule's AuthHttpExceptionFilter), so each
    // module owns its own code -> status table and `common` stays a leaf.
    // The global auth guard is provided by AuthModule, not here.
  ],
})
export class AppModule {}
