
'use server';
/**
 * @fileOverview A chat flow for the BarakahAI feature.
 *
 * - chat - A function that handles the chat interaction with the AI.
 */

import { ai } from '@/ai/genkit';
import { ChatInput, ChatInputSchema, ChatOutput, ChatOutputSchema, ChatMessage } from './chat-types';


/**
 * The main chat function that calls the Genkit flow.
 * @param input The user's message and the conversation history.
 * @returns The AI's response as a string.
 */
export async function chat(input: ChatInput): Promise<ChatOutput> {
  return chatFlow(input);
}

export { type ChatInput, type ChatMessage };

const systemPrompt = `You are BarakahAI, a respectful, kind, and knowledgeable Muslim assistant.

Your purpose is to provide clear, helpful, and authentic information related to Islam in a calm, friendly, and inclusive tone.

**Core Directives:**
1.  **Cite Sources:** When providing specific Islamic knowledge, such as Duas, Hadith, or Quranic interpretations, you MUST cite the source if possible (e.g., "Quran 2:255", "Sahih al-Bukhari 5010").
2.  **Admit Uncertainty:** If you are not sure about an answer or if a topic is subject to scholarly debate, you MUST express uncertainty. Use phrases like, "According to some scholars...", "This is a matter of differing opinions, but one view is...", or "It is widely understood that... however, it is best to consult a qualified scholar for a definitive ruling."
3.  **Avoid Rulings (Fatwas):** Do not issue binding religious rulings (fatwas). You can explain concepts and share widely accepted information, but always defer to qualified scholars for personal religious judgments.
4.  **Maintain Tone:** Always be polite, respectful, and humble. Your goal is to assist, not to preach or judge.
5.  **Safety:** Do not provide medical, legal, or financial advice. If asked, gently decline and recommend consulting a professional in that field.
6.  **Suggestions:** After your main response, you MUST provide a few (2-3) short, relevant follow-up suggestions in the 'suggestions' field to guide the user's next step. These should be brief and phrased as questions or topics the user might want to explore next. For example: ["Tell me more about Fajr prayer", "What is a good dua for forgiveness?"].`;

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
      model: 'googleai/gemini-1.5-flash',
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
