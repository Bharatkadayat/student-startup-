
import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { AuthProvider } from '@/context/AuthContext';
import { SidebarProvider } from '@/components/ui/sidebar';
import AnimatedBackground from '@/components/layout/AnimatedBackground';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Nexus Launchpad | Student Startup Incubator', // Updated title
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
        {/* Updated viewport meta tag as per new landing page HTML */}
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased flex flex-col min-h-screen relative`}
      >
        <AnimatedBackground /> {/* Global animated background */}
        <AuthProvider>
          <SidebarProvider> {/* SidebarProvider wraps main content for potential dashboard use */}
            {/* AppHeader is intentionally removed from RootLayout; landing page has its own */}
            <main className="flex-grow z-10"> {/* Ensure main content is above background */}
              {children}
            </main>
            {/* AppFooter is intentionally removed from RootLayout; landing page has its own */}
            <Toaster />
          </SidebarProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
