
/**
 * @fileOverview Types and schemas for the BarakahAI chat feature.
 */

import { z } from 'genkit';

// This schema should align with what OpenRouter and the local state expect.
export const ChatMessageSchema = z.object({
    role: z.enum(['user', 'assistant', 'system']),
    content: z.string(),
});
export type ChatMessage = z.infer<typeof ChatMessageSchema>;

// Input schema for the chat flow
export const ChatInputSchema = z.object({
  history: z.array(ChatMessageSchema).describe('The conversation history.'),
  message: z.string().describe('The latest user message.'),
});
export type ChatInput = z.infer<typeof ChatInputSchema>;

// Output schema for the chat flow
export const ChatOutputSchema = z.object({
  content: z.string().describe("The AI's response text."),
  suggestions: z.array(z.string()).describe('A short list of 2-3 relevant follow-up questions or topics.'),
});
export type ChatOutput = z.infer<typeof ChatOutputSchema>;
