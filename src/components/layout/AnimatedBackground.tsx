
"use client";

import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

// Particle component definition
const Particle = ({ delay, duration, size, top, left, colorClass }: { delay: number, duration: number, size: number, top: string, left: string, colorClass: string }) => (
  <div
    className={cn(
      "absolute rounded-full animate-float-particles opacity-30",
      colorClass
    )}
    style={{
      width: `${size}px`,
      height: `${size}px`,
      top,
      left,
      animationDelay: `${delay}s`,
      animationDuration: `${duration}s`,
    }}
  />
);

const AnimatedBackground = () => {
  const [particlesData, setParticlesData] = useState<Array<{ id: number; delay: number; duration: number; size: number; top: string; left: string; colorClass: string }>>([]);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
    const data = Array.from({ length: 15 }).map((_, i) => ({ // Number of particles
      id: i,
      delay: Math.random() * 5,
      duration: Math.random() * 15 + 10, // Slower, larger movements
      size: Math.random() * 80 + 40,    // Particle sizes
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 100}%`,
      colorClass: ['bg-primary/30', 'bg-accent/30', 'bg-accent-pink/30'][Math.floor(Math.random() * 3)]
    }));
    setParticlesData(data);
  }, []);

  return (
    <>
      <div className="fixed inset-0 -z-20 bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e]" />
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        {hasMounted && particlesData.map(p => <Particle key={p.id} {...p} />)}
      </div>
    </>
  );
};

export default AnimatedBackground;
