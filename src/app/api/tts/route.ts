
import { textToSpeech } from '@/ai/flows/tts-flow';
import { type NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { text } = await request.json();

    if (!text) {
      return NextResponse.json({ error: 'Text is required.' }, { status: 400 });
    }

    const response = await textToSpeech({ text });

    return NextResponse.json({ audioUrl: response.audioUrl });

  } catch (error) {
    console.error("TTS API Error:", error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
