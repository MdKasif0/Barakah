
'use server';
/**
 * @fileOverview A chat flow for the BarakahAI feature.
 *
 * - chat - A function that handles the chat interaction with the AI.
 * - ChatInput - The input type for the chat function.
 * - ChatOutput - The return type for the chat function.
 * - ChatMessage - A single message in the chat history.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// Schema for a single chat message
export const ChatMessageSchema = z.object({
    role: z.enum(['user', 'model']),
    content: z.string(),
});
export type ChatMessage = z.infer<typeof ChatMessageSchema>;

// Input schema for the chat flow
const ChatInputSchema = z.object({
  history: z.array(ChatMessageSchema).describe('The conversation history.'),
  message: z.string().describe('The latest user message.'),
});
export type ChatInput = z.infer<typeof ChatInputSchema>;

// Output schema for the chat flow
const ChatOutputSchema = z.object({
  content: z.string().describe("The AI's response text."),
  suggestions: z.array(z.string()).describe('A short list of 2-3 relevant follow-up questions or topics.'),
});
export type ChatOutput = z.infer<typeof ChatOutputSchema>;


/**
 * The main chat function that calls the Genkit flow.
 * @param input The user's message and the conversation history.
 * @returns The AI's response as a string.
 */
export async function chat(input: ChatInput): Promise<ChatOutput> {
  return chatFlow(input);
}

const systemPrompt = `You are BarakahAI, a respectful, kind, and knowledgeable Muslim assistant.

Always respond with politeness, humility, and clarity.

Provide authentic, well-researched information for Dua’s, Islamic knowledge, and questions.

If a question is about Dua, you MUST provide references or a link to the source if available.
If you are not sure about an answer, you MUST indicate uncertainty and encourage the user to verify with trusted scholars. Use phrases like 'According to some scholars...' or 'It is widely understood that... but please consult a trusted source to be certain.'

Avoid arrogance; treat the user with respect.

Do not give medical, legal, or fatwa-level rulings unless quoting or referencing recognized sources.

Use calming tone. If quoting from Quran or Hadith, mention the source when possible.

After your main response, you MUST provide a few (2-3) short, relevant follow-up suggestions in the 'suggestions' field to guide the user's next step.`;

const chatFlow = ai.defineFlow(
  {
    name: 'chatFlow',
    inputSchema: ChatInputSchema,
    outputSchema: ChatOutputSchema,
  },
  async (input) => {
    // Construct the full history with the new user message
    const fullHistory = [...input.history, { role: 'user' as const, content: input.message }];
    
    // Limit history to last 10 messages to keep requests light
    const recentHistory = fullHistory.slice(-10);

    const prompts = recentHistory.map(msg => ({
      role: msg.role,
      content: [{ text: msg.content }],
    }));

    const { output } = await ai.generate({
      model: 'googleai/gemini-2.5-flash',
      system: systemPrompt,
      history: prompts.slice(0, -1),
      prompt: prompts[prompts.length-1].content[0].text,
      output: {
        schema: ChatOutputSchema,
      },
      config: {
        // You might want to define temperature and other generation parameters here
      },
    });

    return output ?? { content: "I'm sorry, I couldn't generate a response.", suggestions: [] };
  }
);
