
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
    const files = formData.getAll('files');

    console.log('--- Share Target Received ---');
    console.log('Title:', title);
    console.log('Text:', text);
    console.log('URL:', url);
    console.log('Files:', files);
    console.log('-----------------------------');

    // In a real app, you would process this data.
    // For example, save the text/link as a note, or upload the image.
    
    // Redirect the user to a page that confirms the share was received.
    // For now, we redirect to the home page with a query parameter.
    return NextResponse.redirect(new URL('/?shared=true', request.url));

  } catch (error) {
    console.error('Error handling share target:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    // Redirect to an error page or home with an error indicator
    return NextResponse.redirect(new URL('/?share_error=true', request.url));
  }
}
