import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config({ path: '../.env' });

const envSchema = z.object({
  PORT: z.string().default('5000'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  SUPABASE_URL: z.string().min(1, 'SUPABASE_URL is required'),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1, 'SUPABASE_SERVICE_ROLE_KEY is required'),
  OPENROUTER_API_KEY: z.string().min(1, 'OPENROUTER_API_KEY is required'),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  FASTAPI_URL: z.string().default('http://localhost:8000'),
  RATE_LIMIT_WINDOW_MS: z.string().default('900000'),
  RATE_LIMIT_MAX_REQUESTS: z.string().default('100'),
  MAX_FILE_SIZE_MB: z.string().default('50'),
  OLLAMA_BASE_URL: z.string().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment variables:');
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = {
  port: parseInt(parsed.data.PORT),
  nodeEnv: parsed.data.NODE_ENV,
  supabaseUrl: parsed.data.SUPABASE_URL,
  supabaseServiceRoleKey: parsed.data.SUPABASE_SERVICE_ROLE_KEY,
  openrouterApiKey: parsed.data.OPENROUTER_API_KEY,
  corsOrigin: parsed.data.CORS_ORIGIN,
  fastapiUrl: parsed.data.FASTAPI_URL,
  rateLimitWindowMs: parseInt(parsed.data.RATE_LIMIT_WINDOW_MS),
  rateLimitMaxRequests: parseInt(parsed.data.RATE_LIMIT_MAX_REQUESTS),
  maxFileSizeMb: parseInt(parsed.data.MAX_FILE_SIZE_MB),
  ollamaBaseUrl: parsed.data.OLLAMA_BASE_URL,
} as const;
