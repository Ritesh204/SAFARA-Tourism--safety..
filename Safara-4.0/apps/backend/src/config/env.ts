import 'dotenv/config';
import { z } from 'zod';

const Env = z.object({
  NODE_ENV: z.enum(['development','test','production']).default('development'),
  PORT: z.coerce.number().default(3000),
  ACCESS_TOKEN_SECRET: z.string().default('safara_access_dev_secret_32chars!!'),
  REFRESH_TOKEN_SECRET: z.string().default('safara_refresh_dev_secret_32chars!'),
  CORS_ORIGIN: z.string().default('http://localhost:5174'),
  AUTHORITY_API_URL: z.string().default('http://localhost:3001'),
  AUTHORITY_API_KEY: z.string().optional(),
  
  // Twilio Configuration
  TWILIO_ACCOUNT_SID: z.string().optional(),
  TWILIO_AUTH_TOKEN: z.string().optional(),
  TWILIO_PHONE_NUMBER: z.string().optional(),
  
  // Authority Contact Numbers (for SOS alerts)
  AUTHORITY_PHONE_1: z.string().optional(),
  AUTHORITY_PHONE_2: z.string().optional(),
  AUTHORITY_PHONE_3: z.string().optional(),
  SAFARA_SUPPORT_PHONE: z.string().optional(),
});

export const env = Env.parse(process.env);
