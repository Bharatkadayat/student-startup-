
import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { AuthProvider } from '@/context/AuthContext';
import { SidebarProvider } from '@/components/ui/sidebar';
import AppHeader from '@/components/layout/AppHeader';
// import AppFooter from '@/components/layout/AppFooter'; // Footer removed
import AnimatedBackground from '@/components/layout/AnimatedBackground'; // Import the new component

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Nexus Incubate',
  description: 'A student startup incubation system by Firebase Studio',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased flex flex-col min-h-screen relative`} // Added relative for positioned children
      >
        <AnimatedBackground /> {/* Add the animated background globally */}
        <AuthProvider>
          <SidebarProvider> {/* SidebarProvider now wraps AppHeader and main content */}
            <AppHeader />
            <main className="flex-grow z-10"> {/* Add z-10 to ensure main content is above background */}
              {children}
            </main>
            {/* <AppFooter />  Footer component removed */}
            <Toaster />
          </SidebarProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
