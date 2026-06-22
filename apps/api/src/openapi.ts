import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { NestFactory } from '@nestjs/core';
import { SwaggerModule } from '@nestjs/swagger';
import { cleanupOpenApiDoc } from 'nestjs-zod';
import { AppModule } from './app.module';
import { swaggerConfig } from './swagger';

/**
 * Emits `openapi.json` for orval to consume on the frontend.
 *
 * Runs in Nest "preview" mode: the DI graph is built but providers are NOT
 * instantiated and no DB connection is opened — so the spec generates offline,
 * in CI, with no Postgres running.
 */
async function generateOpenApi() {
  const app = await NestFactory.create(AppModule, {
    preview: true,
    logger: false,
  });
  const document = cleanupOpenApiDoc(
    SwaggerModule.createDocument(app, swaggerConfig),
  );
  const outFile = resolve(process.cwd(), 'openapi.json');
  writeFileSync(outFile, `${JSON.stringify(document, null, 2)}\n`);
  await app.close();
  console.log(`OpenAPI spec written to ${outFile}`);
}

void generateOpenApi();
