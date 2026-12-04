
import { type NextRequest, NextResponse } from 'next/server';

/**
 * API route to handle content shared via the Web Share Target API.
 * This is a placeholder implementation.
 */
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const title = formData.get('title');
    const text = formData.get('text');
    const url = formData.get('url');

    console.log('--- Share Target Received ---');
    console.log('Title:', title);
    console.log('Text:', text);
    console.log('URL:', url);
    console.log('-----------------------------');

    // In a real app, you would process this data.
    // For example, save the text/link as a note, or upload the image.
    
    // Redirect the user to a page that confirms the share was received.
    // For now, we redirect to the home page with a query parameter.
    // 303 so the browser follows with GET; a 307 would re-POST to a page.
    return NextResponse.redirect(new URL('/home?shared=true', request.url), 303);

  } catch (error) {
    console.error('Error handling share target:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    // Redirect to an error page or home with an error indicator
    return NextResponse.redirect(new URL('/home?share_error=true', request.url), 303);
  }
}
