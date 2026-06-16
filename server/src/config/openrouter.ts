import OpenAI from 'openai';
import { env } from './env.js';

export const openrouter = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: env.openrouterApiKey,
  defaultHeaders: {
    'HTTP-Referer': 'https://mediscan-ai.app',
    'X-Title': 'MediScan AI',
  },
});

// Available models — prefer free-tier models
export const AI_MODELS = {
  default: 'google/gemma-4-31b-it:free',
} as const;

export type AIModelKey = keyof typeof AI_MODELS;

// Safety disclaimer that MUST be appended to all AI responses
export const MEDICAL_DISCLAIMER =
  '⚠️ **Disclaimer**: This tool does not replace professional medical diagnosis and is intended for educational, research, and clinical support purposes only. Always consult a qualified healthcare professional for medical decisions.';
