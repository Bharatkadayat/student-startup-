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
//       "shape absolute rounded-full opacity-30 animate-float-shapes" 
//     )}
//     style={{
//       width: `${size}px`,
//       height: `${size}px`,
//       top,
//       left,
//       background: colorClass, // This was from a previous design, actual particles use HSL
//       animationDelay: `${delay}s`,
//       animationDuration: `${duration}s`,
//       // backdropFilter: 'blur(40px)', // For landing page shapes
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
  //     const shapeColors = [
  //       'hsla(var(--primary) / 0.15)', 
  //       'hsla(var(--accent) / 0.15)',   
  //       'hsla(var(--accent-pink) / 0.15)',
  //       'hsla(0, 0%, 100%, 0.05)'      
  //     ];
      
  //     const data = Array.from({ length: 6 }).map((_, i) => { // Reduced from 12, then to 8 for landing, now 6 global
  //       return {
  //         id: i,
  //         delay: Math.random() * 5,
  //         duration: Math.random() * 20 + 15, 
  //         size: Math.random() * 350 + 150, // Adjusted size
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
  //       {/* Render shapes using HSL variables directly or Tailwind classes */}
  //       {hasMounted && shapesData.map(shape => (
  //         <div
  //           key={shape.id}
  //           className="shape absolute rounded-full opacity-30 animate-float-shapes" // animate-float-shapes for global, animate-float for landing
  //           style={{
  //             width: `${shape.size}px`,
  //             height: `${shape.size}px`,
  //             top: shape.top,
  //             left: shape.left,
  //             backgroundColor: shape.colorClass, // Use the HSL string directly
  //             animationDelay: `${shape.delay}s`,
  //             animationDuration: `${shape.duration}s`,
  //             // backdropFilter: 'blur(20px)' // Less blur for global particles
  //           }}
  //         />
  //       ))}
  //     </div>
  //