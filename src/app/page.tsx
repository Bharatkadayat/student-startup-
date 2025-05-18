
"use client";

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/login');
  }, [router]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-light">
      <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
      <p>Redirecting to login...</p>
    </div>
  );
}
