import type { Metadata } from 'next';
import { Open_Sans, Roboto_Mono } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { AuthProvider } from '@/context/AuthContext';
import { SidebarProvider } from '@/components/ui/sidebar';
// import AnimatedBackground from '@/components/layout/AnimatedBackground'; // Removed old background
// import ParticlesJsBackground from '@/components/layout/ParticlesJsBackground'; // Temporarily commented out for debugging

const openSans = Open_Sans({
  variable: '--font-open-sans',
  subsets: ['latin'],
  display: 'swap',
});

const robotoMono = Roboto_Mono({
  variable: '--font-roboto-mono',
  subsets: ['latin'],
  display: 'swap',
  weight: ['400', '700'],
});

export const metadata: Metadata = {
  title: 'Nexus Launchpad | Student Startup Incubator',
  description: 'A student startup incubation system by Firebase Studio',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
      </head>
      <body
        className={`${openSans.variable} ${robotoMono.variable} antialiased`}
      >
        {/* <ParticlesJsBackground /> */} {/* Temporarily commented out for debugging */}
        <AuthProvider>
          <SidebarProvider>
            <main className="flex-grow z-10 relative"> {/* Added relative for content stacking */}
              {children}
            </main>
            <Toaster />
          </SidebarProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
