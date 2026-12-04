import { z } from "zod";
import {
  LogFormat,
  LogLevel,
  type LoggerSettings,
} from "../common/logger/logger.constants.js";
import { envSchema, NodeEnv, type Env } from "./env.schema.js";

/**
 * Typed configuration of the API, grouped by concern.
 * Read it through `ConfigService<AppConfig, true>`, never from `process.env`.
 */
export type AppConfig = {
  readonly app: {
    readonly nodeEnv: NodeEnv;
    readonly port: number;
  };
  readonly logger: LoggerSettings;
};

/**
 * Load factory for `ConfigModule.forRoot({ load })` and the only place in the API that
 * reads `process.env`. Parsing lives in `parseConfiguration`, so it can be tested
 * without touching the process environment.
 *
 * @returns The validated, typed configuration.
 * @throws Error listing every invalid variable, so the app refuses to start.
 */
export function loadConfiguration(): AppConfig {
  return parseConfiguration(process.env);
}

/**
 * Validates environment variables and maps them to the application configuration.
 *
 * @param source - Environment variables to validate.
 * @returns The validated, typed configuration.
 * @throws Error listing every invalid variable at once.
 */
export function parseConfiguration(source: NodeJS.ProcessEnv): AppConfig {
  const result = envSchema.safeParse(source);
  if (!result.success) {
    throw new Error(
      `Invalid environment configuration:\n${z.prettifyError(result.error)}`,
    );
  }
  return toAppConfig(result.data);
}

/**
 * @param env - Validated environment variables.
 * @returns The configuration, with logger defaults derived from `NODE_ENV`:
 * readable output and log files in development, JSON on stdout everywhere else.
 */
function toAppConfig(env: Env): AppConfig {
  const isDevelopment = env.NODE_ENV === NodeEnv.Development;

  return {
    app: {
      nodeEnv: env.NODE_ENV,
      port: env.PORT,
    },
    logger: {
      level: env.LOG_LEVEL ?? (isDevelopment ? LogLevel.Debug : LogLevel.Info),
      format:
        env.LOG_FORMAT ?? (isDevelopment ? LogFormat.Pretty : LogFormat.Json),
      fileEnabled: env.LOG_TO_FILE ?? isDevelopment,
      directory: env.LOG_DIR,
    },
  };
}
