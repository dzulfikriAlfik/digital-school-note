/**
 * Severity levels used by the application logger (Winston `npm` levels).
 */
export enum LogLevel {
  Error = "error",
  Warn = "warn",
  Info = "info",
  Debug = "debug",
  Verbose = "verbose",
}

/**
 * Output shape of the console transport: human-readable for local work,
 * JSON for containers where the runtime collects stdout.
 */
export enum LogFormat {
  Pretty = "pretty",
  Json = "json",
}

/**
 * Everything the logger needs to know about its environment.
 * Built from DEFAULT_LOGGER_SETTINGS today; step 2e builds it from the validated config.
 */
export interface LoggerSettings {
  readonly level: LogLevel;
  readonly format: LogFormat;
  /** Daily-rotated files are for local development; containers log to stdout only (D35). */
  readonly fileEnabled: boolean;
  /** Resolved against `process.cwd()`, so `src/` (Vitest) and `dist/` (node) agree. */
  readonly directory: string;
}

/** Development defaults until step 2e moves these values into the validated config. */
export const DEFAULT_LOGGER_SETTINGS: LoggerSettings = {
  level: LogLevel.Debug,
  format: LogFormat.Pretty,
  fileEnabled: true,
  directory: "logs",
};

/** Name shown in the pretty console output. */
export const LOGGER_APP_NAME = "DSN Api";

/** Daily rotation policy (D35): 20 MB per file, gzip archives, app 14 days, errors 30 days. */
export const LOG_ROTATION = {
  datePattern: "YYYY-MM-DD",
  maxSize: "20m",
  appRetention: "14d",
  errorRetention: "30d",
  appFilename: "app-%DATE%.log",
  errorFilename: "error-%DATE%.log",
} as const;
