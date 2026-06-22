import { Global, Module } from '@nestjs/common';
import { HttpExceptionHandlerService } from './exceptions/http-exception-handler.service';

/**
 * Cross-cutting providers shared by every feature module.
 *
 * `HttpExceptionHandlerService` is stateless and module-agnostic, so each
 * module's exception filter should delegate to one shared instance rather than
 * re-provide its own. Marking this `@Global()` means a new feature module gets
 * the handler by importing nothing — it just injects it into its filter, with no
 * duplicate wiring and no risk of divergent instances.
 */
@Global()
@Module({
  providers: [HttpExceptionHandlerService],
  exports: [HttpExceptionHandlerService],
})
export class CommonModule {}
