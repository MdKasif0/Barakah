
import { type NextRequest, NextResponse } from 'next/server';

const MAX_TTS_CHARS = 5000;

export async function POST(request: NextRequest) {
  let text: unknown;
  try {
    ({ text } = await request.json());
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  if (typeof text !== 'string' || !text.trim()) {
    return NextResponse.json({ error: 'Text is required.' }, { status: 400 });
  }
  if (text.length > MAX_TTS_CHARS) {
    return NextResponse.json({ error: 'Text is too long to read aloud.' }, { status: 400 });
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: 'Server configuration error: GROQ_API_KEY is missing.' }, { status: 500 });
  }

  try {
    const response = await fetch('https://api.groq.com/openai/v1/audio/speech', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'playai-tts',
        input: text,
        voice: 'Mitch-PlayAI', // Use a valid male voice for the playai-tts model
        response_format: 'mp3',
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("Groq TTS API Error:", errorData);
      throw new Error(errorData.error?.message || 'Failed to generate audio from Groq.');
    }

    const audioBlob = await response.blob();
    
    // Stream the audio content back to the client
    return new NextResponse(audioBlob, {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
      },
    });

  } catch (error) {
    console.error("TTS API Error:", error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
