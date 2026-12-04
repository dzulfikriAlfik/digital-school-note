import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { WinstonModule } from "nest-winston";
import { AppController } from "./app.controller.js";
import { AppService } from "./app.service.js";
import {
  createWinstonOptions,
  type AppWinstonOptions,
} from "./common/logger/winston.config.js";
import { loadConfiguration, type AppConfig } from "./config/configuration.js";

/**
 * @param config - Typed access to the validated configuration.
 * @returns Winston options built from the logger section of the configuration.
 */
function winstonOptionsFactory(
  config: ConfigService<AppConfig, true>,
): AppWinstonOptions {
  return createWinstonOptions(config.get("logger", { infer: true }));
}

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      load: [loadConfiguration],
    }),
    WinstonModule.forRootAsync({
      inject: [ConfigService],
      useFactory: winstonOptionsFactory,
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
