import { z } from 'zod';

export const UserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  username: z.string().min(3).max(30),
  fullName: z.string().nullable().optional(),
  avatarUrl: z.string().url().nullable().optional(),
  role: z.enum(['USER', 'ADMIN', 'MODERATOR']),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type User = z.infer<typeof UserSchema>;

export const AccountSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  provider: z.string(),
  providerAccountId: z.string(),
  accessToken: z.string().optional(),
  refreshToken: z.string().optional(),
  expiresAt: z.date().optional(),
});

export type Account = z.infer<typeof AccountSchema>;

export const ServiceResponseSchema = z.object({
  success: z.boolean(),
  data: z.any().optional(),
  error: z.string().optional(),
  code: z.number().optional(),
  message: z.string().optional(),
});

export type ServiceResponse<T = any> = z.infer<typeof ServiceResponseSchema> & {
  data?: T;
};

export type AppError = {
  code: string;
  message: string;
  details?: any;
};
