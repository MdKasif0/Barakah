
import { type NextRequest, NextResponse } from 'next/server';

// Type definitions for chat messages, aligned with OpenRouter's API
interface OpenRouterMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface ChatRequestBody {
  prompt: string;
  history: OpenRouterMessage[];
  systemPrompt?: string;
}

interface OpenRouterError extends Error {
  status?: number;
}

export async function POST(request: NextRequest) {
  const { prompt, history, systemPrompt } = (await request.json()) as ChatRequestBody;

  const apiKey = process.env.OPENROUTER_API_KEY;
  const model = 'google/gemini-2.0-flash-exp:free';
  const apiUrl = 'https://openrouter.ai/api/v1/chat/completions';

  if (!apiKey) {
    return NextResponse.json(
      { error: 'Server configuration error: API key is missing.' },
      { status: 500 }
    );
  }

  const messages: OpenRouterMessage[] = [];
  if (systemPrompt) {
    messages.push({ role: 'system', content: systemPrompt });
  }
  messages.push(...history, { role: 'user', content: prompt });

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
      console.error("OpenRouter API Error:", errorData);
      const errorMessage = errorData.error?.message || `API request failed with status ${response.status}`;
      return NextResponse.json({ error: errorMessage }, { status: response.status });
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content || "Sorry, I couldn't get a valid response.";
    
    // The response from our API route should be just the content string
    return NextResponse.json({ content });

  } catch (error) {
    console.error(`Error calling OpenRouter:`, error);
    if (error instanceof Error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ error: 'An unknown error occurred.' }, { status: 500 });
  }
}
