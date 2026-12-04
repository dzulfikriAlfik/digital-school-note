import {
  DEFAULT_LOG_DIRECTORY,
  LogFormat,
  LogLevel,
} from "../common/logger/logger.constants.js";
import { loadConfiguration, parseConfiguration } from "./configuration.js";
import { DEFAULT_PORT, NodeEnv } from "./env.schema.js";

describe("parseConfiguration", () => {
  it("applies development defaults when nothing is set", () => {
    const config = parseConfiguration({});

    expect(config.app).toEqual({
      nodeEnv: NodeEnv.Development,
      port: DEFAULT_PORT,
    });
    expect(config.logger).toEqual({
      level: LogLevel.Debug,
      format: LogFormat.Pretty,
      fileEnabled: true,
      directory: DEFAULT_LOG_DIRECTORY,
    });
  });

  it("logs JSON to stdout only outside development", () => {
    const { logger } = parseConfiguration({ NODE_ENV: NodeEnv.Production });

    expect(logger).toMatchObject({
      level: LogLevel.Info,
      format: LogFormat.Json,
      fileEnabled: false,
    });
  });

  it("lets explicit variables override the defaults", () => {
    const config = parseConfiguration({
      NODE_ENV: NodeEnv.Production,
      PORT: "8080",
      LOG_LEVEL: LogLevel.Warn,
      LOG_TO_FILE: "true",
      LOG_DIR: "/var/log/dsn",
    });

    expect(config.app.port).toBe(8080);
    expect(config.logger).toMatchObject({
      level: LogLevel.Warn,
      fileEnabled: true,
      directory: "/var/log/dsn",
    });
  });

  it("reads LOG_TO_FILE=false as false", () => {
    const { logger } = parseConfiguration({ LOG_TO_FILE: "false" });

    expect(logger.fileEnabled).toBe(false);
  });

  it("rejects invalid values and reports all of them at once", () => {
    const parse = (): unknown =>
      parseConfiguration({ PORT: "abc", LOG_LEVEL: "loud" });

    expect(parse).toThrow(/Invalid environment configuration/);
    expect(parse).toThrow(/PORT/);
    expect(parse).toThrow(/LOG_LEVEL/);
  });
});

describe("loadConfiguration", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("reads values from process.env", () => {
    vi.stubEnv("NODE_ENV", NodeEnv.Production);
    vi.stubEnv("PORT", "8080");

    const config = loadConfiguration();

    expect(config.app).toEqual({ nodeEnv: NodeEnv.Production, port: 8080 });
  });
});
