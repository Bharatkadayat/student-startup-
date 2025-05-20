// "use client"; // No longer needs to be a client component if it returns null

// import React, { useState, useEffect } from 'react';
// import { cn } from '@/lib/utils';

// interface ShapeProps {
//   id: number;
//   delay: number;
//   duration: number;
//   size: number;
//   top: string;
//   left: string;
//   colorClass: string;
// }

// const Shape = React.memo(({ delay, duration, size, top, left, colorClass }: ShapeProps) => (
//   <div
//     className={cn(
//       "shape absolute rounded-full opacity-30 animate-float-shapes" // Ensure animate-float-shapes is defined or remove
//     )}
//     style={{
//       width: `${size}px`,
//       height: `${size}px`,
//       top,
//       left,
//       background: colorClass,
//       animationDelay: `${delay}s`,
//       animationDuration: `${duration}s`,
//       // backdropFilter: 'blur(40px)', // Removed as per previous designs for global background
//     }}
//   />
// ));
// Shape.displayName = 'Shape';


const AnimatedBackground = () => {
  // const [shapesData, setShapesData] = useState<ShapeProps[]>([]);
  // const [hasMounted, setHasMounted] = useState(false);

  // useEffect(() => {
  //   setHasMounted(true);
  // }, []);

  // useEffect(() => {
  //   if (hasMounted) {
  //     // Colors suitable for a dark theme, adjust if theme changes
  //     const shapeColors = [
  //       'hsla(var(--primary-h), var(--primary-s), var(--primary-l), 0.15)',
  //       'hsla(var(--accent-h), var(--accent-s), var(--accent-l), 0.15)',
  //       'hsla(var(--accent-pink-h), var(--accent-pink-s), var(--accent-pink-l), 0.15)',
  //       'hsla(0, 0%, 100%, 0.05)' // Faint white
  //     ];
      
  //     const data = Array.from({ length: 8 }).map((_, i) => { // Reduced from 12
  //       return {
  //         id: i,
  //         delay: Math.random() * 5,
  //         duration: Math.random() * 20 + 15, // Slightly longer average duration
  //         size: Math.random() * 250 + 80, // Adjusted size for fewer particles
  //         top: `${Math.random() * 100}%`,
  //         left: `${Math.random() * 100}%`,
  //         colorClass: shapeColors[Math.floor(Math.random() * shapeColors.length)]
  //       };
  //     });
  //     setShapesData(data);
  //   }
  // }, [hasMounted]);

  // return (
  //   <div className="bg-animation fixed inset-0 -z-20 overflow-hidden">
  //     {/* This div uses the dedicated CSS class for the complex gradient */}
  //     <div className="gradient-bg animated-gradient-backdrop absolute w-[200%] h-[200%] animate-gradient-flow" />
      
  //     <div className="floating-shapes absolute w-full h-full">
  //       {hasMounted && shapesData.map(shape => <Shape key={shape.id} {...shape} />)}
  //     </div>
  //   </div>
  // );
  return null; // Effectively remove the background
};

export default AnimatedBackground;