import { Controller, Get } from '@nestjs/common';
import { Public } from './auth/public.decorator';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  // Unauthenticated smoke/health route; bypasses the global JwtAuthGuard.
  @Public()
  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
}
