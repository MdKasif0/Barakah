
'use server';
/**
 * @fileOverview A chat flow for the BarakahAI feature.
 * This file is now simplified as the primary logic has moved to a client-side helper and a server-side API route.
 * This flow can be repurposed for other Genkit-based AI features in the future.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const SimpleChatSchema = z.object({
  message: z.string(),
});

/**
 * A simple Genkit flow that can be used for general purpose AI chat.
 * @param input The user's message.
 * @returns The AI's response as a string.
 */
export async function simpleChat(input: string): Promise<string> {
  return simpleChatFlow(input);
}


const simpleChatFlow = ai.defineFlow(
  {
    name: 'simpleChatFlow',
    inputSchema: z.string(),
    outputSchema: z.string(),
  },
  async (prompt) => {
    
    // Uses the default model configured in src/ai/genkit.ts.
    const { text } = await ai.generate({
      prompt: prompt,
      config: {
        temperature: 0.7,
      },
    });

    return text || "I'm sorry, I couldn't generate a response.";
  }
);
