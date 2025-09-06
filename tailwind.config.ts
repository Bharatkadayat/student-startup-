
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
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
  			primary: {
  				DEFAULT: 'hsl(var(--primary))', 
  				foreground: 'hsl(var(--primary-foreground))',
          light: 'hsl(var(--primary-light))',
          dark: 'hsl(var(--primary-dark))',
  			},
  			secondary: { 
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			accent: { 
  				DEFAULT: 'hsl(var(--accent))', 
  				foreground: 'hsl(var(--accent-foreground))',
          light: 'hsl(var(--accent-light))'
  			},
        'accent-teal': 'hsl(var(--accent-teal))',
        'accent-pink': 'hsl(var(--accent-pink))',
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
        dark: 'hsl(var(--dark))',
        darker: 'hsl(var(--darker))', 
        light: 'hsl(var(--light))',
        gray: 'hsl(var(--gray))',
        success: 'hsl(var(--success))',
        warning: 'hsl(var(--warning))',
  		},
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)',
        xl: 'calc(var(--radius) + 4px)', 
        '2xl': 'calc(var(--radius) + 8px)',
        '3xl': 'calc(var(--radius) + 12px)', 
        '4xl': 'var(--radius-glass-card)', 
        '5xl': '50px', 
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
        'gradientFlow': { 
          '0%': { transform: 'translate(0, 0)' },
          '50%': { transform: 'translate(-25%, -25%)' },
          '100%': { transform: 'translate(-50%, -50%)' },
        },
        'float-shapes': { // For global background & landing page shapes
            '0%, 100%': { transform: 'translate(0, 0) rotate(0deg)' },
            '25%': { transform: 'translate(5vw, 10vh) rotate(10deg)' },
            '50%': { transform: 'translate(10vw, 5vh) rotate(0deg)' },
            '75%': { transform: 'translate(5vw, -5vh) rotate(-10deg)' },
        },
         'float-particles': { // For specific admin/mentor/student dashboard particles
            '0%, 100%': { transform: 'translateY(0) translateX(0) scale(1)', opacity: '0.3' },
            '50%': { transform: 'translateY(-20px) translateX(10px) scale(1.05)', opacity: '0.5' },
        },
        'pulse-subtle': { 
            '0%, 100%': { transform: 'scale(1)', opacity: '1' },
            '50%': { transform: 'scale(1.05)', opacity: '0.9' },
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
            '0%, 100%': { 'border-left-color': 'hsl(var(--status-student-page-pending-bg))' },
            '50%': { 'border-left-color': 'hsla(var(--status-student-page-pending-bg) / 0.3)' },
        },
        'border-pulse-blue': { // For "Under Review"
            '0%, 100%': { 'border-left-color': 'hsl(var(--status-student-page-under-review-bg))' },
            '50%': { 'border-left-color': 'hsla(var(--status-student-page-under-review-bg) / 0.3)' },
        },
        'fadeInRow': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'gradientText': { // For landing page
            '0%': { 'background-position': '0% 50%' },
            '50%': { 'background-position': '100% 50%' },
            '100%': { 'background-position': '0% 50%' },
        },
        'typing-landing-nexus': { // For landing page hero subtitle
            from: { width: '0' },
            to: { width: '100%' }
        },
        'blink-caret-landing-nexus': { // For landing page hero subtitle caret
            'from, to': { 'border-color': 'transparent' },
            '50%': { 'border-color': 'hsl(var(--primary))' }
        },
        'fadeInScroll': { // For landing page feature cards
            to: { opacity: '1', transform: 'translateY(0)' }
        },
        'rotate-cta': { // For landing page CTA background
            from: { transform: 'rotate(0deg)' },
            to: { transform: 'rotate(360deg)' }
        },
        'shine': { // For login page logo icon
          '0%': { transform: 'translateX(-100%) rotate(30deg)' },
          '100%': { transform: 'translateX(100%) rotate(30deg)' },
        },
        typing: { // general typing animation
          from: { width: '0' },
          to: { width: '100%' },
        },
        'blink-caret': { // general blink caret
          'from, to': { 'border-color': 'transparent' },
          '50%': { 'border-color': 'hsl(var(--accent))' }, // Using general accent
        },
  		},
  		animation: {
  			'accordion-down': 'accordion-down 0.2s ease-out',
  			'accordion-up': 'accordion-up 0.2s ease-out',
        'fade-in-up': 'fade-in-up 0.5s ease-out forwards', 
        'fade-in-subtle': 'fade-in-subtle 0.8s ease-out forwards',
        'gradient-flow': 'gradientFlow 20s ease infinite alternate', 
        'float-shapes': 'float-shapes 15s infinite linear', 
        'float-particles': 'float-particles 20s infinite ease-in-out',
        'pulse-subtle': 'pulse-subtle 2s infinite',
        'blink-badge': 'blink-badge 2s infinite',
        'slideInRight': 'slideInRight 0.3s ease-out',
        'wobble': 'wobble 0.5s ease',
        'border-pulse-yellow': 'border-pulse-yellow 2s infinite',
        'border-pulse-blue': 'border-pulse-blue 2s infinite', 
        'fadeInRow': 'fadeInRow 0.5s ease-out forwards',
        'gradientText': 'gradientText 6s ease infinite',
        'typing-landing-nexus': 'typing-landing-nexus 3.5s steps(40, end), blink-caret-landing-nexus 0.75s step-end infinite',
        'fadeInScroll': 'fadeInScroll 0.6s forwards',
        'rotate-cta': 'rotate-cta 20s linear infinite',
        'shine': 'shine 3s infinite', 
        'typing': 'typing 3.5s steps(40, end)', // general typing animation
        'blink-caret': 'blink-caret 0.75s step-end infinite', // general blink caret
  		},
      backgroundImage: {
        'primary-accent-gradient-landing': 'linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(var(--accent)) 100%)',
      }
  	}
  },
}
