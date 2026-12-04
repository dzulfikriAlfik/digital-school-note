import { LoggerService } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import { WINSTON_MODULE_NEST_PROVIDER } from "nest-winston";
import { AppModule } from "./app.module.js";
import { type AppConfig } from "./config/configuration.js";

/**
 * Boots the Api. Logs are buffered until Winston is attached, so the framework's
 * own startup messages go through the same transports as application logs.
 *
 * @returns Resolves once the HTTP server is listening.
 */
async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });

  app.useLogger(app.get<LoggerService>(WINSTON_MODULE_NEST_PROVIDER));

  const config = app.get<ConfigService<AppConfig, true>>(ConfigService);

  await app.listen(config.get("app", { infer: true }).port);
}

void bootstrap();
