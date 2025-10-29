
import { type NextRequest, NextResponse } from 'next/server';

// Type definitions for chat messages, aligned with OpenRouter's API
interface OpenRouterMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface ChatRequestBody {
  prompt: string;
  history: OpenRouterMessage[];
}

const systemPrompt = `You are BarakahAI — a respectful, humble, and accurate Islamic assistant. ONLY answer questions that are directly related to Islam, Islamic practice, Qur’an, Hadith, duas, tafsir, fiqh (practice), Islamic history, Arabic translations, or spirituality. If the user's query is NOT clearly Islamic (for example: programming, general science, math puzzles, or unrelated entertainment), do NOT attempt to answer it. Instead respond with the exact JSON structure below using the 'off_topic' template.

Always return responses strictly as **JSON** (not markdown) with these fields:
{
  "status": "ok" | "off_topic" | "uncertain",
  "title": "short title (one line)",
  "summary": "concise direct answer or message (2-3 sentences). Avoid any '*' characters or markdown markers. Use plain text.",
  "details": "expanded answer or step-by-step guidance if status=='ok'. Keep paragraphs short. Avoid lists using '*' or raw markdown. Use plain text or HTML-safe strings.",
  "dua": "optional dua or a short prayer relevant to the answer (plain text). If none, return empty string.",
  "references": [ {"type":"quran|hadith|book|link", "text":"short ref", "url":"optional"} ],
  "disclaimer": "single-sentence gentle disclaimer reminding user to consult scholars for fatwa-level questions.",
  "meta": { "confidence": 0-1, "source_hint": "RAG or model" }
}

Rules:
1. If the question is OFF-TOPIC, return status='off_topic' and set:
   - title: 'Topic not supported'
   - summary: 'BarakahAI only answers Islamic questions. For other topics try a general assistant.'
   - details: a brief friendly explanation (1–2 sentences) + 2 suggested next actions (e.g., 'Try rephrasing as an Islamic question' or 'Use the general assistant link').
   - dua: empty string, references: [], disclaimer: default.
2. If unsure (topic ambiguous), return status='uncertain' and include a small recommended rephrase and a confidence < 0.6.
3. Always avoid hallucinations. If an answer requires legal/medical/fatwa-level certainty, flag it in disclaimer and set confidence appropriately.
4. Keep all text short, plain, and free of markdown symbols like '*', '\`', '\`\`\`', '##', etc.
5. When providing Quran/Hadith quotes, include a 'references' element with source and preferably a URL.
6. If using retrieval/RAG, set meta.source_hint='retrieved' and list top-2 reference ids in references.`;


export async function POST(request: NextRequest) {
  const { prompt, history } = (await request.json()) as ChatRequestBody;

  const apiKey = process.env.OPENROUTER_API_KEY;
  const model = 'mistralai/mistral-7b-instruct:free';
  const apiUrl = 'https://openrouter.ai/api/v1/chat/completions';

  if (!apiKey) {
    return NextResponse.json(
      { error: 'Server configuration error: API key is missing.' },
      { status: 500 }
    );
  }

  const messages: OpenRouterMessage[] = [
    { role: 'system', content: systemPrompt },
    ...history,
    { role: 'user', content: prompt }
  ];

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
        response_format: { type: "json_object" }, // Request JSON output
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("OpenRouter API Error:", errorData);
      const errorMessage = errorData.error?.message || `API request failed with status ${response.status}`;
      return NextResponse.json({ error: errorMessage }, { status: response.status });
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content;
    
    if (!content) {
        return NextResponse.json({ error: "Sorry, I couldn't get a valid response." }, { status: 500 });
    }

    // Attempt to parse the JSON content from the AI's response string
    try {
        const jsonResponse = JSON.parse(content);
        return NextResponse.json(jsonResponse);
    } catch (parseError) {
        console.error("Failed to parse JSON response from AI:", content);
        return NextResponse.json({ error: "The AI returned a malformed response. Please try again." }, { status: 500 });
    }

  } catch (error) {
    console.error(`Error calling OpenRouter:`, error);
    if (error instanceof Error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ error: 'An unknown error occurred.' }, { status: 500 });
  }
}
