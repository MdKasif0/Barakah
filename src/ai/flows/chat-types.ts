
/**
 * @fileOverview Types and schemas for the BarakahAI chat feature.
 * These types are now aligned with the structured JSON response.
 */

import { z } from 'genkit';

export const StructuredResponseSchema = z.object({
    status: z.enum(['ok', 'off_topic', 'uncertain']),
    title: z.string(),
    summary: z.string(),
    details: z.string(),
    dua: z.string().optional(),
    references: z.array(z.object({
        type: z.string(),
        text: z.string(),
        url: z.string().optional(),
    })).optional(),
    disclaimer: z.string(),
    meta: z.object({
        confidence: z.number(),
        source_hint: z.string(),
    }),
});
export type StructuredResponse = z.infer<typeof StructuredResponseSchema>;

// This schema should align with what OpenRouter and the local state expect.
export const ChatMessageSchema = z.object({
    role: z.enum(['user', 'assistant']),
    content: z.union([z.string(), StructuredResponseSchema]),
});
export type ChatMessage = z.infer<typeof ChatMessageSchema>;

// Input schema for the chat flow
export const ChatInputSchema = z.object({
  history: z.array(ChatMessageSchema).describe('The conversation history.'),
  message: z.string().describe('The latest user message.'),
});
export type ChatInput = z.infer<typeof ChatInputSchema>;
