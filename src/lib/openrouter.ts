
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

// The main client-side helper function to call the OpenRouter API
export async function openRouterChat(input: OpenRouterChatInput): Promise<string> {
  const apiKey = process.env.NEXT_PUBLIC_OPENROUTER_API_KEY;
  const model = 'google/gemini-2.0-flash-exp:free';
  const fallbackModel = 'mistralai/mistral-7b-instruct:free';
  const apiUrl = 'https://openrouter.ai/api/v1/chat/completions';

  if (!apiKey) {
    throw new Error('OpenRouter API key is not configured.');
  }

  const messages: OpenRouterMessage[] = [];
  if (input.systemPrompt) {
    messages.push({ role: 'system', content: input.systemPrompt });
  }
  messages.push(...input.history, { role: 'user', content: input.prompt });


  const tryModel = async (modelToTry: string): Promise<string | null> => {
    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: modelToTry,
          messages: messages,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        // Check for specific error types that might warrant a fallback
        if (response.status === 429 || response.status >= 500) {
           console.warn(`Model ${modelToTry} failed with status ${response.status}. Falling back...`);
           return null; // Signal to try the fallback
        }
        throw new Error(errorData.error?.message || `API request failed with status ${response.status}`);
      }

      const data = await response.json();
      return data.choices[0]?.message?.content || "Sorry, I couldn't get a valid response.";

    } catch (error) {
      console.error(`Error with model ${modelToTry}:`, error);
      // If the primary model fails for a network reason, try the fallback
      if (modelToTry === model) {
          return null;
      }
      throw error;
    }
  }

  let responseContent = await tryModel(model);

  if (responseContent === null) {
      console.log('Primary model failed, trying fallback model...');
      responseContent = await tryModel(fallbackModel);
  }
  
  if (responseContent === null) {
      throw new Error("All models failed to generate a response. Please try again later.");
  }
  
  return responseContent;
}
