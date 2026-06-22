import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HttpExceptionHandlerService } from '../common/exceptions/http-exception-handler.service';
import { User } from './entities/user.entity';
import { UsersHttpExceptionFilter } from './filters/users-http-exception.filter';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  controllers: [UsersController],
  providers: [
    UsersService,
    // The shared response writer the filter delegates to (wire format + logging).
    HttpExceptionHandlerService,
    // Owns this module's UsersException -> HTTP mapping. Registered here, beside
    // the codes it maps, rather than centrally — so `common` never depends on a
    // feature module. APP_FILTER keeps it global; @Catch(UsersException) scopes
    // what it actually handles, leaving non-domain errors to Nest's default.
    { provide: APP_FILTER, useClass: UsersHttpExceptionFilter },
  ],
  exports: [UsersService],
})
export class UsersModule {}
