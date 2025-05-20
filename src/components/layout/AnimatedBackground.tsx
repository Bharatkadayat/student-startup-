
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
      // backdropFilter: 'blur(40px)', // Kept commented out as per previous state
      // WebkitBackdropFilter: 'blur(40px)',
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
        'hsla(var(--primary-h), var(--primary-s), var(--primary-l), 0.15)', // primary based
        'hsla(var(--accent-h), var(--accent-s), var(--accent-l), 0.15)',   // accent based (pinkish)
        'hsla(var(--destructive-h), var(--destructive-s), var(--destructive-l), 0.15)', // reddish
        'hsla(var(--success-h), var(--success-s), var(--success-l), 0.15)'  // greenish
      ];

      const data = Array.from({ length: 8 }).map((_, i) => {
        return {
          id: i,
          delay: Math.random() * 5,
          duration: Math.random() * 20 + 10,
          size: Math.random() * 200 + 50,
          top: `${Math.random() * 100}%`,
          left: `${Math.random() * 100}%`,
          colorClass: shapeColors[Math.floor(Math.random() * shapeColors.length)]
        };
      });
      setShapesData(data);
    }
  }, [hasMounted]); // Correctly closed useEffect dependency array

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
