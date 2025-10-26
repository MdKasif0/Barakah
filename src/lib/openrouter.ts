'use client';

// Type definitions for chat messages, aligned with OpenRouter's API
export interface OpenRouterMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface OpenRouterChatInput {
  prompt: string;
  history: OpenRouterMessage[];
  systemPrompt?: string;
}

export interface OpenRouterError extends Error {
  status?: number;
}

export interface OpenRouterChatOutput {
  content: string;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
  };
  model: string;
}

// The main client-side helper function to call the OpenRouter API
export async function openRouterChat(input: OpenRouterChatInput): Promise<OpenRouterChatOutput> {
  const apiKey = process.env.NEXT_PUBLIC_OPENROUTER_API_KEY;
  const model = 'google/gemini-2.0-flash-exp:free'; // Using the user-requested free model
  const apiUrl = 'https://openrouter.ai/api/v1/chat/completions';

  if (!apiKey) {
    throw new Error('OpenRouter API key is not configured.');
  }

  const messages: OpenRouterMessage[] = [];
  if (input.systemPrompt) {
    messages.push({ role: 'system', content: input.systemPrompt });
  }
  messages.push(...input.history, { role: 'user', content: input.prompt });

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: model,
        messages: messages,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      const error: OpenRouterError = new Error(errorData.error?.message || `API request failed with status ${response.status}`);
      error.status = response.status;
      throw error;
    }

    const data = await response.json();
    return {
      content: data.choices[0]?.message?.content || "Sorry, I couldn't get a valid response.",
      usage: data.usage || { prompt_tokens: 0, completion_tokens: 0 },
      model: model,
    };

  } catch (error) {
    console.error(`Error with model ${model}:`, error);
    throw error;
  }
}
