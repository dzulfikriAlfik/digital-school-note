import { tmpdir } from "node:os";
import { join } from "node:path";
import winston from "winston";
import DailyRotateFile from "winston-daily-rotate-file";
import {
  LogFormat,
  LogLevel,
  type LoggerSettings,
} from "./logger.constants.js";
import { createWinstonOptions } from "./winston.config.js";

// Write into the OS temp dir so tests never create api/logs.
const SETTINGS: LoggerSettings = {
  level: LogLevel.Debug,
  format: LogFormat.Pretty,
  fileEnabled: true,
  directory: join(tmpdir(), "dsn-logger-spec"),
};

describe("createWinstonOptions", () => {
  it("uses only the console transport when file logging is disabled", () => {
    const { transports } = createWinstonOptions({
      ...SETTINGS,
      fileEnabled: false,
    });

    expect(transports).toHaveLength(1);
    expect(transports[0]).toBeInstanceOf(winston.transports.Console);
  });

  it("adds an app file and an error-only file when file logging is enabled", () => {
    const { transports } = createWinstonOptions(SETTINGS);

    try {
      const fileLevels = transports
        .filter((transport) => transport instanceof DailyRotateFile)
        .map((transport) => transport.level);

      expect(transports).toHaveLength(3);
      expect(fileLevels).toEqual([SETTINGS.level, LogLevel.Error]);
    } finally {
      // File transports open streams; close them so Vitest can exit cleanly.
      transports.forEach((transport) => transport.close?.());
    }
  });

  it("applies the configured level to the logger", () => {
    const options = createWinstonOptions({
      ...SETTINGS,
      fileEnabled: false,
      level: LogLevel.Warn,
    });

    expect(options.level).toBe(LogLevel.Warn);
  });
});
