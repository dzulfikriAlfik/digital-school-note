import { resolve } from "node:path";
import {
  utilities as nestWinstonUtilities,
  type WinstonModuleOptions,
} from "nest-winston";
import winston from "winston";
import DailyRotateFile from "winston-daily-rotate-file";
import {
  LOG_ROTATION,
  LOGGER_APP_NAME,
  LogFormat,
  LogLevel,
  type LoggerSettings,
} from "./logger.constants.js";

/** Winston options whose transports are always an array, so callers and tests can inspect them. */
export type AppWinstonOptions = WinstonModuleOptions & {
  readonly transports: winston.transport[];
};

/**
 * Builds the Winston options for the whole application.
 *
 * Console output is always on: human-readable in development, JSON in production so the
 * container runtime can collect it. Daily-rotated files are optional and always JSON;
 * errors also go to a separate file that is kept longer.
 *
 * @param settings - Logger settings; constants today, the validated config after step 2e.
 * @returns Options for `WinstonModule.forRoot()`.
 */
export function createWinstonOptions(
  settings: LoggerSettings,
): AppWinstonOptions {
  const fileTransports = settings.fileEnabled
    ? createFileTransports(settings)
    : [];

  return {
    level: settings.level,
    transports: [createConsoleTransport(settings), ...fileTransports],
  };
}

/**
 * @param settings - Decides between the pretty and the JSON console format.
 * @returns The console transport.
 */
function createConsoleTransport(
  settings: LoggerSettings,
): winston.transports.ConsoleTransportInstance {
  const format =
    settings.format === LogFormat.Json
      ? createJsonFormat()
      : createPrettyFormat();

  return new winston.transports.Console({ format });
}

/**
 * @returns Colored, Nest-style lines for reading in a terminal.
 */
function createPrettyFormat(): winston.Logform.Format {
  return winston.format.combine(
    winston.format.timestamp(),
    winston.format.ms(),
    nestWinstonUtilities.format.nestLike(LOGGER_APP_NAME, {
      colors: true,
      prettyPrint: true,
      processId: true,
      appName: true,
    }),
  );
}

/**
 * @returns One JSON object per line with an ISO 8601 UTC timestamp and full error stacks.
 */
function createJsonFormat(): winston.Logform.Format {
  return winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json(),
  );
}

/**
 * @param settings - Supplies the log directory and the level for the app file.
 * @returns The app file transport (all levels from `settings.level`) and the error-only file transport.
 */
function createFileTransports(settings: LoggerSettings): DailyRotateFile[] {
  const shared = {
    dirname: resolve(process.cwd(), settings.directory),
    datePattern: LOG_ROTATION.datePattern,
    maxSize: LOG_ROTATION.maxSize,
    zippedArchive: true,
    utc: true,
    format: createJsonFormat(),
  };
  return [
    new DailyRotateFile({
      ...shared,
      filename: LOG_ROTATION.appFilename,
      level: settings.level,
      maxFiles: LOG_ROTATION.appRetention,
    }),
    new DailyRotateFile({
      ...shared,
      filename: LOG_ROTATION.errorFilename,
      level: LogLevel.Error,
      maxFiles: LOG_ROTATION.errorRetention,
    }),
  ];
}
