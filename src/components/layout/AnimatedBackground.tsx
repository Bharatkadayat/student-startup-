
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
  colorClass: string; // Direct background style string (e.g., 'hsla(var(--primary) / 0.15)')
}

// Memoized Shape component to prevent unnecessary re-renders
const Shape = React.memo(({ delay, duration, size, top, left, colorClass }: ShapeProps) => (
  <div
    className={cn(
      "shape absolute rounded-full opacity-30 animate-float-shapes backdrop-blur-[40px]" // Using animate-float-shapes from Tailwind config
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
    const shapeColors = [ 
        'hsla(var(--primary) / 0.15)', 
        'hsla(var(--accent) / 0.15)', 
        'hsla(var(--accent-pink) / 0.15)', // Ensure --accent-pink is defined in globals.css
        'hsla(0, 0%, 100%, 0.05)' // Faint white for some shapes
    ];
    const data = Array.from({ length: 12 }).map((_, i) => { // Number of shapes from new design
      return {
        id: i,
        delay: Math.random() * 5,
        duration: Math.random() * 25 + 15, 
        size: Math.random() * 300 + 100, // Size range from new design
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
