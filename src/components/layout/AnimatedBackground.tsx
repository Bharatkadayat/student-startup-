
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
  colorClass: string;
}

const Shape = React.memo(({ delay, duration, size, top, left, colorClass }: ShapeProps) => (
  <div
    className={cn(
      "shape absolute rounded-full opacity-30 animate-float-shapes"
    )}
    style={{
      width: `${size}px`,
      height: `${size}px`,
      top,
      left,
      backgroundColor: colorClass, // Use the HSL string directly from shapeColors
      animationDelay: `${delay}s`,
      animationDuration: `${duration}s`,
      // backdropFilter: 'blur(40px)', // Kept from landing page design for softer shapes
    }}
  />
));
Shape.displayName = 'Shape';

const AnimatedBackground = () => {
  const [shapesData, setShapesData] = useState<ShapeProps[]>([]);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  useEffect(() => {
    if (hasMounted) {
      // Colors for the global dark animated background particles
      const shapeColors = [
        'hsla(var(--primary) / 0.15)',      // Semi-transparent primary
        'hsla(var(--accent) / 0.15)',        // Semi-transparent main accent (pinkish)
        'hsla(var(--accent-pink) / 0.15)',  // Semi-transparent pink accent (might be same as above)
        'hsla(0, 0%, 100%, 0.05)'           // Faint white
      ];
      
      const data = Array.from({ length: 12 }).map((_, i) => { // Number of shapes for global bg
        return {
          id: i,
          delay: Math.random() * 5,
          duration: Math.random() * 25 + 15, 
          size: Math.random() * 300 + 100, // Size range for global shapes
          top: `${Math.random() * 100}%`,
          left: `${Math.random() * 100}%`,
          colorClass: shapeColors[Math.floor(Math.random() * shapeColors.length)]
        };
      });
      setShapesData(data);
    }
  }, [hasMounted]);

  return (
    <div className="bg-animation fixed inset-0 -z-20 overflow-hidden">
      {/* This div uses the dedicated CSS class for the complex gradient */}
      <div className="gradient-bg animated-gradient-backdrop absolute w-[200%] h-[200%] animate-gradient-flow" />
      
      <div className="floating-shapes absolute w-full h-full">
        {hasMounted && shapesData.map(shape => <Shape key={shape.id} {...shape} />)}
      </div>
    </div>
  );
};

export default AnimatedBackground;
