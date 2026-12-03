import { Module } from "@nestjs/common";
import { WinstonModule } from "nest-winston";
import { AppController } from "./app.controller.js";
import { AppService } from "./app.service.js";
import { DEFAULT_LOGGER_SETTINGS } from "./common/logger/logger.constants.js";
import { createWinstonOptions } from "./common/logger/winston.config.js";

@Module({
  imports: [
    WinstonModule.forRoot(createWinstonOptions(DEFAULT_LOGGER_SETTINGS)),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
