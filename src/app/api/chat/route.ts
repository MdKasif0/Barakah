
import { type NextRequest, NextResponse } from 'next/server';

// Type definitions for chat messages, aligned with the Groq/OpenAI API
interface GroqMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface ChatRequestBody {
  prompt: string;
  history: GroqMessage[];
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


const MODEL = 'openai/gpt-oss-120b';
const MAX_PROMPT_CHARS = 4000;
const MAX_HISTORY_MESSAGES = 20;

/**
 * The browser controls this payload, so only accept user/assistant turns
 * (never a client-supplied 'system' message that could override the
 * system prompt) and cap sizes to bound token spend.
 */
function sanitizeHistory(history: unknown): GroqMessage[] {
    if (!Array.isArray(history)) return [];
    return history
        .filter((m): m is GroqMessage =>
            !!m && typeof m === 'object' &&
            (m.role === 'user' || m.role === 'assistant') &&
            typeof m.content === 'string')
        .slice(-MAX_HISTORY_MESSAGES)
        .map(m => ({ role: m.role, content: m.content.slice(0, MAX_PROMPT_CHARS) }));
}

async function fetchGroqResponse(prompt: string, history: GroqMessage[]) {
    const apiKey = process.env.GROQ_API_KEY;
    const apiUrl = 'https://api.groq.com/openai/v1/chat/completions';

    if (!apiKey) {
        throw new Error('Server configuration error: GROQ_API_KEY is missing.');
    }

    const messages: GroqMessage[] = [
        { role: 'system', content: systemPrompt },
        ...history,
        { role: 'user', content: prompt }
    ];

    const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            model: MODEL,
            messages: messages,
            response_format: { type: "json_object" },
        }),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error("Groq API Error:", errorData);
        const errorMessage = errorData.error?.message || `API request failed with status ${response.status}`;
        throw new Error(errorMessage);
    }
    
    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
        throw new Error("Sorry, I couldn't get a valid response from the AI.");
    }
    
    let jsonResponse;
    try {
        jsonResponse = JSON.parse(content);
    } catch {
        console.error("Failed to parse JSON response from AI:", content);
        throw new Error("The AI returned a malformed response. Please try again.");
    }

    // Fill fields the UI relies on so a partial answer can't crash rendering.
    return {
        status: jsonResponse.status ?? 'ok',
        title: jsonResponse.title ?? '',
        summary: jsonResponse.summary ?? '',
        details: jsonResponse.details ?? '',
        dua: jsonResponse.dua ?? '',
        references: Array.isArray(jsonResponse.references) ? jsonResponse.references : [],
        disclaimer: jsonResponse.disclaimer ?? '',
        meta: jsonResponse.meta ?? { confidence: 0, source_hint: 'model' },
        usage: data.usage ? {
            model: data.model ?? MODEL,
            promptTokens: data.usage.prompt_tokens ?? 0,
            completionTokens: data.usage.completion_tokens ?? 0,
        } : undefined,
    };
}


export async function POST(request: NextRequest) {
  let body: Partial<ChatRequestBody>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
  if (!prompt) {
    return NextResponse.json({ error: 'Prompt is required.' }, { status: 400 });
  }
  if (prompt.length > MAX_PROMPT_CHARS) {
    return NextResponse.json({ error: `Please keep your question under ${MAX_PROMPT_CHARS} characters.` }, { status: 400 });
  }

  try {
    const jsonResponse = await fetchGroqResponse(prompt, sanitizeHistory(body.history));
    return NextResponse.json(jsonResponse);
  } catch (error) {
    console.error(`Error processing chat request:`, error);
    if (error instanceof Error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ error: 'An unknown error occurred.' }, { status: 500 });
  }
}
