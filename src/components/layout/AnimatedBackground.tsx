
"use client";

import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface ShapeProps {
  id: number;
  delay: number;
  duration: number;
  size: number;
  top: string;
  left: string;
  colorClass: string; // Now expects Tailwind background color class string
}

const Shape = ({ delay, duration, size, top, left, colorClass }: ShapeProps) => (
  <div
    className={cn(
      "shape absolute rounded-full opacity-30 animate-float-shapes", // Uses updated animation
      colorClass // Apply Tailwind background color class
    )}
    style={{
      width: `${size}px`,
      height: `${size}px`,
      top,
      left,
      animationDelay: `${delay}s`,
      animationDuration: `${duration}s`,
      backdropFilter: 'blur(40px)', // Added blur from new design
    }}
  />
);

const AnimatedBackground = () => {
  const [shapesData, setShapesData] = useState<ShapeProps[]>([]);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
    const data = Array.from({ length: 12 }).map((_, i) => { // Number of shapes from new design
      const colors = [
        'bg-primary/15', // Adjusted to be more subtle based on new design's rgba
        'bg-accent/15',
        'bg-rose-500/15', // Added a reddish tone from new design
        'bg-teal-500/15'  // Added a teal tone
      ];
      return {
        id: i,
        delay: Math.random() * 5,
        duration: Math.random() * 25 + 15, // Duration for float animation
        size: Math.random() * 300 + 100,    // Shape sizes from new design
        top: `${Math.random() * 100}%`,
        left: `${Math.random() * 100}%`,
        colorClass: colors[Math.floor(Math.random() * colors.length)]
      };
    });
    setShapesData(data);
  }, []);

  return (
    <div className="bg-animation fixed inset-0 -z-20 overflow-hidden">
      {/* Radial gradient background layer from new design */}
      <div className="gradient-bg absolute w-[200%] h-[200%] 
                      bg-[radial-gradient(circle_at_20%_30%,theme(colors.primary/0.15)_0%,transparent_30%),radial-gradient(circle_at_80%_70%,theme(colors.accent/0.15)_0%,transparent_30%)]
                      animate-gradient-flow" />
      
      {/* Floating shapes layer from new design */}
      <div className="floating-shapes absolute w-full h-full">
        {hasMounted && shapesData.map(shape => <Shape key={shape.id} {...shape} />)}
      </div>
    </div>
  );
};

export default AnimatedBackground;
