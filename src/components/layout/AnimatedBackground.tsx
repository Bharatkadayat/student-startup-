
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { cn } from '@/lib/utils';

interface ShapeProps {
  id: number;
  delay: number;
  duration: number;
  size: number;
  top: string;
  left: string;
  colorClass: string; // This will now be a direct background style string
}

const Shape = React.memo(({ delay, duration, size, top, left, colorClass }: ShapeProps) => (
  <div
    className={cn(
      "shape absolute rounded-full opacity-30 animate-float-shapes backdrop-blur-[40px]" // Uses new animation
    )}
    style={{
      width: `${size}px`,
      height: `${size}px`,
      top,
      left,
      background: colorClass, // Apply direct background style string
      animationDelay: `${delay}s`,
      animationDuration: `${duration}s`,
    }}
  />
));
Shape.displayName = 'Shape';


const AnimatedBackground = () => {
  const [shapesData, setShapesData] = useState<ShapeProps[]>([]);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
    const shapeColors = [ // Direct rgba values from user's CSS
        'rgba(99, 102, 241, 0.15)', // primary-ish
        'rgba(236, 72, 153, 0.15)', // accent-ish
        'rgba(248, 113, 113, 0.15)', // reddish
        'rgba(52, 211, 153, 0.15)'  // tealish
    ];
    const data = Array.from({ length: 12 }).map((_, i) => { // 12 shapes as per user HTML
      return {
        id: i,
        delay: Math.random() * 5,
        duration: Math.random() * 25 + 15, // Random duration between 15s and 40s
        size: Math.random() * 300 + 100, // Random size between 100px and 400px
        top: `${Math.random() * 100}%`,
        left: `${Math.random() * 100}%`,
        colorClass: shapeColors[Math.floor(Math.random() * shapeColors.length)]
      };
    });
    setShapesData(data);
  }, []);

  return (
    <div className="bg-animation fixed inset-0 -z-20 overflow-hidden">
      {/* This div uses the new dedicated CSS class for the complex gradient */}
      <div className="gradient-bg animated-gradient-backdrop absolute w-[200%] h-[200%] animate-gradient-flow" />
      
      <div className="floating-shapes absolute w-full h-full">
        {hasMounted && shapesData.map(shape => <Shape key={shape.id} {...shape} />)}
      </div>
    </div>
  );
};

export default AnimatedBackground;
