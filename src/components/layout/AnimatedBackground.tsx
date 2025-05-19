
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
      background: colorClass, 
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
  }, []);

  useEffect(() => {
    if (hasMounted) {
      const shapeColors = [
        'hsla(var(--primary) / 0.15)',   // Primary color with 15% opacity
        'hsla(var(--accent) / 0.15)',    // Main accent (pinkish) with 15% opacity
        'hsla(var(--accent-pink) / 0.15)', // Alternative pink accent with 15% opacity
        'hsla(0, 0%, 100%, 0.05)'      // Faint white with 5% opacity
      ];

      const data = Array.from({ length: 12 }).map((_, i) => {
        return {
          id: i,
          delay: Math.random() * 5, 
          duration: Math.random() * 25 + 15, 
          size: Math.random() * 300 + 100, 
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
