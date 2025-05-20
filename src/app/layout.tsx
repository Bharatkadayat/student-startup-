import type { Metadata } from 'next';
// import { Geist_Sans as GeistSans, Geist_Mono as GeistMono } from 'next/font/google'; // Old import
import { Open_Sans, Roboto_Mono } from 'next/font/google'; // New import
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { AuthProvider } from '@/context/AuthContext';
import { SidebarProvider } from '@/components/ui/sidebar';
import AnimatedBackground from '@/components/layout/AnimatedBackground';

const openSans = Open_Sans({
  variable: '--font-open-sans',
  subsets: ['latin'],
  display: 'swap', // Added for better font loading
});

const robotoMono = Roboto_Mono({
  variable: '--font-roboto-mono',
  subsets: ['latin'],
  display: 'swap', // Added for better font loading
  weight: ['400', '700'], // Added common weights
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
        className={`${openSans.variable} ${robotoMono.variable} antialiased`} // Updated font variables
      >
        <AnimatedBackground /> {/* Global animated background */}
        <AuthProvider>
          <SidebarProvider>
            {/* AppHeader is intentionally removed from RootLayout based on previous requests */}
            <main className="flex-grow z-10"> {/* Ensure main content is above background */}
              {children}
            </main>
            {/* AppFooter is intentionally removed from RootLayout based on previous requests */}
            <Toaster />
          </SidebarProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
