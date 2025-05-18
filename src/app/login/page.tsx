
"use client"; // This page uses client-side effects (though minimal for this wrapper)

import LoginForm from '@/components/auth/LoginForm';

// The global AnimatedBackground is rendered in RootLayout
export default function LoginPage() {
  return (
    // This div centers the login form on the page over the global animated background
    <div className="flex flex-col items-center justify-center min-h-screen px-4 py-8">
      <LoginForm />
    </div>
  );
}
