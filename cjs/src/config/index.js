const { config } = require('dotenv-flow');
const { z } = require('zod');

config();

const envSchema = z.object({
  PORT: z.string().default('8000'),
  DATABASE_URL: z.string({
    message: 'DATABASE_URL environment variable is required',
  }),
  SECRET: z.string({
    message: 'SECRET environment variable is required for JWT',
  }),
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  SERVER_URL: z.string().default('http://localhost:8000'),
  CORS_ORIGIN: z.string().default(''),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error('❌ Invalid environment variables:', parsedEnv.error.format());
  process.exit(1);
}

const envVars = parsedEnv.data;

const appConfig = {
  port: envVars.PORT,
  database_url: envVars.DATABASE_URL,
  secret: envVars.SECRET,
  env: envVars.NODE_ENV,
  server_url: envVars.SERVER_URL,
  cors_origin: envVars.CORS_ORIGIN,
};

module.exports = appConfig;
