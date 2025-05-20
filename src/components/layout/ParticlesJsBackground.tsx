
"use client";

import React, { useEffect } from 'react';
import Script from 'next/script';

declare global {
  interface Window {
    particlesJS: any; // Add particlesJS to the window interface
  }
}

const ParticlesJsBackground = () => {
  const initializeParticles = () => {
    if (window.particlesJS) {
      window.particlesJS("particles-js", {
        "particles": {
          "number": { "value": 80, "density": { "enable": true, "value_area": 800 } },
          "color": { "value": ["#FF2D75", "#00FFFF", "#FFFF00"] },
          "shape": { "type": "circle" },
          "opacity": {
            "value": 0.7,
            "random": true,
            "anim": { "enable": true, "speed": 1, "opacity_min": 0.1 }
          },
          "size": {
            "value": 3,
            "random": true,
            "anim": { "enable": true, "speed": 2, "size_min": 0.1 }
          },
          "line_linked": {
            "enable": true,
            "distance": 150,
            "color": "#ffffff",
            "opacity": 0.4,
            "width": 1
          },
          "move": {
            "enable": true,
            "speed": 1,
            "direction": "none",
            "random": true,
            "straight": false,
            "out_mode": "out",
            "bounce": false,
            "attract": { "enable": true, "rotateX": 600, "rotateY": 1200 }
          }
        },
        "interactivity": {
          "detect_on": "canvas",
          "events": {
            "onhover": { "enable": true, "mode": "grab" },
            "onclick": { "enable": true, "mode": "push" },
            "resize": true
          },
          "modes": {
            "grab": { "distance": 140, "line_linked": { "opacity": 1 } },
            "push": { "particles_nb": 4 }
          }
        },
        "retina_detect": true
      });
    }
  };

  return (
    <>
      <Script 
        src="https://cdn.jsdelivr.net/particles.js/2.0.0/particles.min.js" 
        strategy="lazyOnload"
        onReady={initializeParticles} 
      />
      <div id="particles-js" style={{ position: 'fixed', width: '100%', height: '100%', top: 0, left: 0, zIndex: -20 }}></div>
      <div className="nebula" style={{ background: 'radial-gradient(circle, rgba(138,43,226,0.8), transparent 70%)', left: '20%', top: '30%', zIndex: -10 }}></div>
      <div className="nebula" style={{ background: 'radial-gradient(circle, rgba(0,191,255,0.6), transparent 70%)', left: '70%', top: '60%', animationDelay: '-20s', zIndex: -10 }}></div>
    </>
  );
};

export default ParticlesJsBackground;
