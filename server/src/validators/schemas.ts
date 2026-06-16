import { z } from 'zod';

export const imageUploadSchema = z.object({
  imageType: z.enum(['xray', 'skin', 'ct', 'mri'], {
    required_error: 'Image type is required',
  }),
  patientId: z.string().uuid().optional(),
  metadata: z.record(z.unknown()).optional(),
});

export const analysisRunSchema = z.object({
  imageId: z.string().uuid('Invalid image ID'),
  analysisType: z.enum(['tb_screening', 'skin_condition', 'general_xray']).optional(),
});

export const aiChatSchema = z.object({
  messages: z.array(
    z.object({
      role: z.enum(['user', 'assistant', 'system']),
      content: z.string().min(1, 'Message cannot be empty'),
    })
  ).min(1, 'At least one message is required'),
  model: z.string().optional(),
  context: z.string().optional(),
});

export const aiExplainSchema = z.object({
  analysisId: z.string().uuid('Invalid analysis ID'),
  question: z.string().optional(),
  model: z.string().optional(),
});

export const reportCreateSchema = z.object({
  analysisId: z.string().uuid('Invalid analysis ID'),
  patientId: z.string().uuid().optional(),
  title: z.string().min(1, 'Title is required').max(200),
  summary: z.string().optional(),
  findings: z.array(z.record(z.unknown())).optional(),
  recommendations: z.array(z.record(z.unknown())).optional(),
});

export const reportUpdateSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  summary: z.string().optional(),
  findings: z.array(z.record(z.unknown())).optional(),
  riskAssessment: z.record(z.unknown()).optional(),
  recommendations: z.array(z.record(z.unknown())).optional(),
  aiExplanation: z.string().optional(),
  status: z.enum(['draft', 'finalized']).optional(),
});

export const patientCreateSchema = z.object({
  patientCode: z.string().min(1, 'Patient code is required'),
  age: z.number().int().min(0).max(150).optional(),
  gender: z.enum(['male', 'female', 'other', 'prefer_not_to_say']).optional(),
  medicalHistory: z.array(z.record(z.unknown())).optional(),
  notes: z.string().optional(),
});

export const clinicalNoteSchema = z.object({
  patientId: z.string().uuid().optional(),
  reportId: z.string().uuid().optional(),
  content: z.string().min(1, 'Note content is required'),
  noteType: z.enum(['observation', 'follow_up', 'referral']).optional(),
});

export const paginationSchema = z.object({
  page: z.string().transform(Number).pipe(z.number().int().min(1)).default('1'),
  limit: z.string().transform(Number).pipe(z.number().int().min(1).max(100)).default('20'),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});
