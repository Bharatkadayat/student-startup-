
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
  colorClass: string;
}

const Shape = React.memo(({ delay, duration, size, top, left, colorClass }: ShapeProps) => (
  <div
    className={cn(
      "shape absolute rounded-full opacity-30 animate-float-shapes backdrop-blur-[40px]", // uses new animation
      colorClass
    )}
    style={{
      width: `${size}px`,
      height: `${size}px`,
      top,
      left,
      animationDelay: `${delay}s`,
      animationDuration: `${duration}s`,
      background: colorClass, // Direct background for rgba from array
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
        'rgba(99, 102, 241, 0.15)', // primary-ish
        'rgba(236, 72, 153, 0.15)', // accent-ish
        'rgba(248, 113, 113, 0.15)', // reddish
        'rgba(52, 211, 153, 0.15)'  // tealish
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
  }, []);

  return (
    <div className="bg-animation fixed inset-0 -z-20 overflow-hidden">
      <div className="gradient-bg absolute w-[200%] h-[200%] 
                      bg-[radial-gradient(circle_at_20%_30%,hsl(var(--primary)/0.15)_0%,transparent_30%),radial-gradient(circle_at_80%_70%,hsl(var(--accent)/0.15)_0%,transparent_30%)]
                      animate-gradient-flow" />
      
      <div className="floating-shapes absolute w-full h-full">
        {hasMounted && shapesData.map(shape => <Shape key={shape.id} {...shape} />)}
      </div>
    </div>
  );
};

export default AnimatedBackground;
