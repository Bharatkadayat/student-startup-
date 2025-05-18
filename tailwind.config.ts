
import type { Config } from "tailwindcss";

export default {
    darkMode: ["class"],
    content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
  	extend: {
  		colors: {
        // Updated to match new palette, prefer direct HSL usage in globals.css
        // These Tailwind color definitions will map to the HSL vars in globals.css
  			background: 'hsl(var(--background))', // Will be overridden by body's --darker for global bg
  			foreground: 'hsl(var(--foreground))',
  			card: { // For ShadCN components if not overridden by custom glass
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
  			primary: {
  				DEFAULT: 'hsl(var(--primary))', // #6366f1
  				foreground: 'hsl(var(--primary-foreground))',
          light: 'hsl(var(--primary-light))' // #818cf8
  			},
  			secondary: { // This is ShadCN's secondary, not the new accent
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			accent: { // New pinkish accent
  				DEFAULT: 'hsl(var(--accent))', // #ec4899
  				foreground: 'hsl(var(--accent-foreground))', // Should be dark for pink accent
          light: 'hsl(var(--accent-light))' // #f472b6
  			},
        'accent-teal': 'hsl(var(--accent-teal))', // For previous teal accent if needed, #00f2ff
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
        dark: 'hsl(var(--dark))', // #0f172a
        darker: 'hsl(var(--darker))', // #020617 (new body bg)
        light: 'hsl(var(--light))', // #f8fafc
        gray: 'hsl(var(--gray))', // #94a3b8
        glass: 'hsla(var(--glass))',
        'glass-border': 'hsla(var(--glass-border))',
        success: 'hsl(var(--success))',
        warning: 'hsl(var(--warning))',
  		},
  		borderRadius: {
  			lg: 'var(--radius)', // Should be 24px for glass-card
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)',
        xl: 'calc(var(--radius) + 4px)', 
        '2xl': 'calc(var(--radius) + 8px)', // 1.5rem / 24px
        '3xl': 'calc(var(--radius) + 12px)', 
        '4xl': 'calc(var(--radius) + 16px)', // For 50px in hero buttons
  		},
  		keyframes: {
  			'accordion-down': {
  				from: { height: '0' },
  				to: { height: 'var(--radix-accordion-content-height)' }
  			},
  			'accordion-up': {
  				from: { height: 'var(--radix-accordion-content-height)' },
  				to: { height: '0' }
  			},
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in-subtle': { 
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'gradient-flow': { // New for animated background
          '0%': { transform: 'translate(0, 0)' },
          '50%': { transform: 'translate(-25%, -25%)' },
          '100%': { transform: 'translate(-50%, -50%)' },
        },
        'float-shapes': { // New for landing page shapes
            '0%, 100%': { transform: 'translate(0, 0) rotate(0deg)' },
            '25%': { transform: 'translate(5vw, 10vh) rotate(10deg)' },
            '50%': { transform: 'translate(10vw, 5vh) rotate(0deg)' },
            '75%': { transform: 'translate(5vw, -5vh) rotate(-10deg)' },
        },
        'gradient-text': { // New for text gradient animation
            '0%': { 'background-position': '0% 50%' },
            '50%': { 'background-position': '100% 50%' },
            '100%': { 'background-position': '0% 50%' },
        },
        'typing-landing': { // Potentially new variant if caret color differs
            from: { width: '0' },
            to: { width: '100%' }
        },
        'blink-caret-landing': {
            'from, to': { 'border-color': 'transparent' },
            '50%': { 'border-color': 'hsl(var(--primary))' }, // Use primary for caret
        },
        'fadeInScroll': { // For feature cards
            to: { opacity: '1', transform: 'translateY(0)' }
        },
        'pulse-subtle': { 
            '0%, 100%': { transform: 'scale(1)' },
            '50%': { transform: 'scale(1.05)' },
        },
        'countUp': {
            to: { width: '100%' }
        },
        'blink-badge': { 
            '0%, 100%': { opacity: '1' },
            '50%': { opacity: '0.7' },
        },
        'slideInRight': { 
            from: { transform: 'translateX(50px)', opacity: '0' },
            to: { transform: 'translateX(0)', opacity: '1' },
        },
        'wobble': {
            '0%, 100%': { transform: 'translateX(0)' },
            '25%': { transform: 'translateX(-5px)' },
            '75%': { transform: 'translateX(5px)' },
        },
        'border-pulse-yellow': {
            '0%, 100%': { 'border-left-color': 'hsl(var(--warning))' },
            '50%': { 'border-left-color': 'hsla(var(--warning) / 0.3)' },
        },
        'border-pulse-blue': {
            '0%, 100%': { 'border-left-color': 'hsl(var(--accent-teal))' }, // Using accent-teal for this
            '50%': { 'border-left-color': 'hsla(var(--accent-teal) / 0.3)' },
        },
        'fadeInRow': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        }
  		},
  		animation: {
  			'accordion-down': 'accordion-down 0.2s ease-out',
  			'accordion-up': 'accordion-up 0.2s ease-out',
        'fade-in-up': 'fade-in-up 0.5s ease-out forwards', 
        'fade-in-subtle': 'fade-in-subtle 0.8s ease-out forwards',
        'gradient-flow': 'gradientFlow 20s ease infinite alternate',
        'float-shapes': 'float-shapes 15s infinite linear',
        'gradient-text': 'gradientText 6s ease infinite',
        'typing-landing': 'typing-landing 3.5s steps(40, end)',
        'blink-caret-landing': 'blink-caret-landing 0.75s step-end infinite',
        'fadeInScroll': 'fadeInScroll 0.6s forwards', // Default, delay handled by style prop
        'pulse-subtle': 'pulse-subtle 2s infinite',
        'countUp': 'countUp 1.5s forwards',
        'blink-badge': 'blink-badge 2s infinite',
        'slideInRight': 'slideInRight 0.3s ease-out',
        'wobble': 'wobble 0.5s ease',
        'border-pulse-yellow': 'border-pulse-yellow 2s infinite',
        'border-pulse-blue': 'border-pulse-blue 2s infinite',
        'fadeInRow': 'fadeInRow 0.5s ease-out forwards',
  		},
      backgroundImage: {
        'profile-page': 'linear-gradient(135deg, hsl(var(--profile-page-bg-start)) 0%, hsl(var(--profile-page-bg-end)) 100%)',
        'primary-accent-gradient': 'linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(var(--accent)) 100%)',
      }
  	}
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
