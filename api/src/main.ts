import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module.js";
import { LoggerService } from "@nestjs/common";
import { WINSTON_MODULE_NEST_PROVIDER } from "nest-winston";

/**
 * Boots the Api. Logs are buffered until Winston is attached, so the framework's
 * own startup messages go through the same transports as application logs.
 *
 * @returns Resolves once the HTTP server is listening.
 */
async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });

  app.useLogger(app.get<LoggerService>(WINSTON_MODULE_NEST_PROVIDER));

  await app.listen(process.env.PORT ?? 3000);
}

await bootstrap();
