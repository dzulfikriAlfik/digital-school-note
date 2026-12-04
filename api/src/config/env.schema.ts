import { z } from "zod";
import {
  DEFAULT_LOG_DIRECTORY,
  LogFormat,
  LogLevel,
} from "../common/logger/logger.constants.js";

/**
 * Runtime environments the API distinguishes between.
 */
export enum NodeEnv {
  Development = "development",
  Production = "production",
  Test = "test",
}

/** Port used when `PORT` is not set. */
export const DEFAULT_PORT = 8000;

const MIN_PORT = 1;
const MAX_PORT = 65_535;

/**
 * Shape of the raw environment variables. Every value arrives as a string,
 * so numbers and booleans are converted here. Logger variables are optional
 * because their defaults depend on `NODE_ENV`.
 */
export const envSchema = z.object({
  NODE_ENV: z.enum(NodeEnv).default(NodeEnv.Development),
  PORT: z.coerce
    .number()
    .int()
    .min(MIN_PORT)
    .max(MAX_PORT)
    .default(DEFAULT_PORT),
  LOG_LEVEL: z.enum(LogLevel).optional(),
  LOG_FORMAT: z.enum(LogFormat).optional(),
  LOG_TO_FILE: z.stringbool().optional(),
  LOG_DIR: z.string().min(1).default(DEFAULT_LOG_DIRECTORY),
});

/** Validated environment variables, inferred from the schema. */
export type Env = z.infer<typeof envSchema>;
