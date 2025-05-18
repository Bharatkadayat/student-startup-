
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
  colorClass: string; // This will now be a direct HSL or RGBA string for the background
}

const Shape = React.memo(({ delay, duration, size, top, left, colorClass }: ShapeProps) => (
  <div
    className={cn(
      "shape absolute rounded-full opacity-30 animate-float-shapes" // Removed backdrop-blur from here, apply on .shape if needed
    )}
    style={{
      width: `${size}px`,
      height: `${size}px`,
      top,
      left,
      background: colorClass, // Direct background color for each shape
      animationDelay: `${delay}s`,
      animationDuration: `${duration}s`,
      // backdropFilter: 'blur(40px)', // Moved to globals.css if necessary, or can be kept if it works
    }}
  />
));
Shape.displayName = 'Shape';


const AnimatedBackground = () => {
  const [shapesData, setShapesData] = useState<ShapeProps[]>([]);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
    // Ensure HSL values are correctly defined in globals.css for --primary, --accent, --accent-pink
    // These values will be used for the shapes.
    const shapeColors = [
        'hsla(var(--primary) / 0.15)',   // Primary color with 15% opacity
        'hsla(var(--accent) / 0.15)',    // Main accent (pinkish) with 15% opacity
        'hsla(var(--accent-pink) / 0.15)', // Alternative pink accent with 15% opacity
        'hsla(0, 0%, 100%, 0.05)'      // Faint white with 5% opacity
    ];

    const data = Array.from({ length: 12 }).map((_, i) => {
      return {
        id: i,
        delay: Math.random() * 5, // 0 to 5 seconds delay
        duration: Math.random() * 25 + 15, // 15 to 40 seconds duration
        size: Math.random() * 300 + 100, // 100px to 400px size
        top: `${Math.random() * 100}%`,
        left: `${Math.random() * 100}%`,
        colorClass: shapeColors[Math.floor(Math.random() * shapeColors.length)]
      };
    });
    setShapesData(data);
  }, []);

  return (
    <div className="bg-animation fixed inset-0 -z-20 overflow-hidden"> {/* Ensure z-index is less than main content */}
      {/* This div uses the new dedicated CSS class for the complex gradient */}
      <div className="gradient-bg animated-gradient-backdrop absolute w-[200%] h-[200%] animate-gradient-flow" />
      
      <div className="floating-shapes absolute w-full h-full">
        {hasMounted && shapesData.map(shape => <Shape key={shape.id} {...shape} />)}
      </div>
    </div>
  );
};

export default AnimatedBackground;
