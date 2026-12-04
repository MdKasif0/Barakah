
import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import MainNav from '@/components/main-nav';
import { ThemeProvider } from '@/components/theme-provider';
import { SettingsProvider } from '@/hooks/use-settings';
import { PlaylistProvider } from '@/hooks/use-playlist';
import MiniPlayer from '@/components/recitation/mini-player';
import ServiceWorkerRegister from '@/components/service-worker-register';

const APP_NAME = "Barakah";
const APP_URL = "https://barakah-v3.netlify.app/";
const APP_DESCRIPTION = "Barakah is a premium Islamic lifestyle web app offering Quran reading, Sunnah guidance, Prayer times, Duas, Tasbih, Meditation, and Recitations — beautifully designed for a modern spiritual experience.";

export const metadata: Metadata = {
  applicationName: APP_NAME,
  title: {
    default: APP_NAME,
    template: `%s - ${APP_NAME}`,
  },
  description: APP_DESCRIPTION,
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: APP_NAME,
  },
  openGraph: {
    type: 'website',
    siteName: APP_NAME,
    title: {
      default: APP_NAME,
      template: `%s - ${APP_NAME}`,
    },
    description: APP_DESCRIPTION,
    url: APP_URL,
    images: [`${APP_URL}barakah-cover.png`],
  },
  twitter: {
    card: 'summary_large_image',
    title: {
      default: APP_NAME,
      template: `%s - ${APP_NAME}`,
    },
    description: APP_DESCRIPTION,
    images: [`${APP_URL}barakah-cover.png`],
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
        <meta name="theme-color" content="#000000" />
        <link rel="apple-touch-icon" href="/barakah-logo-192.png" />
      </head>
      <body className="antialiased">
        <SettingsProvider>
          <PlaylistProvider>
            <ThemeProvider
              attribute="class"
              defaultTheme="dark"
              enableSystem
              disableTransitionOnChange
            >
              <div className="flex flex-col min-h-screen">
                <main className="flex-1 pb-24">{children}</main>
                <MiniPlayer />
                <MainNav />
              </div>
              <Toaster />
              <ServiceWorkerRegister />
            </ThemeProvider>
          </PlaylistProvider>
        </SettingsProvider>
      </body>
    </html>
  );
}
