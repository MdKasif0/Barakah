import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import MainNav from '@/components/main-nav';
import { ThemeProvider } from '@/components/theme-provider';
import { SettingsProvider } from '@/hooks/use-settings';
import { PlaylistProvider } from '@/hooks/use-playlist';
import MiniPlayer from '@/components/recitation/mini-player';

export const metadata: Metadata = {
  title: 'Barakah',
  description: 'An app for prayer times, Qibla, and Quran.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Barakah',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&family=Noto+Naskh+Arabic:wght@400;700&display=swap" rel="stylesheet" />
        <meta name="theme-color" content="#125C50" />
      </head>
      <body className="antialiased">
        <SettingsProvider>
          <PlaylistProvider>
            <ThemeProvider
              attribute="class"
              defaultTheme="system"
              enableSystem
              disableTransitionOnChange
            >
              <div className="flex flex-col min-h-screen">
                <main className="flex-1 pb-24">{children}</main>
                <MiniPlayer />
                <MainNav />
              </div>
              <Toaster />
            </ThemeProvider>
          </PlaylistProvider>
        </SettingsProvider>
      </body>
    </html>
  );
}
