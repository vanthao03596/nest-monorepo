import { DocumentBuilder } from '@nestjs/swagger';

/** Shared OpenAPI metadata, used by both the live `/docs` UI and the offline emitter. */
export const swaggerConfig = new DocumentBuilder()
  .setTitle('API')
  .setDescription('Nest API — schemas generated from @repo/shared (Zod 4)')
  .setVersion('1.0.0')
  .addBearerAuth()
  .build();
