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
  				foreground: 'hsl(var(--primary-foreground))'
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
  				foreground: 'hsl(var(--accent-foreground))'
  			},
        'accent-pink': 'hsl(var(--accent-pink))', // New accent pink
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			chart: {
  				'1': 'hsl(var(--chart-1))',
  				'2': 'hsl(var(--chart-2))',
  				'3': 'hsl(var(--chart-3))',
  				'4': 'hsl(var(--chart-4))',
  				'5': 'hsl(var(--chart-5))'
  			},
  			sidebar: {
  				DEFAULT: 'hsl(var(--sidebar-background))', 
  				foreground: 'hsl(var(--sidebar-foreground))', 
  				primary: 'hsl(var(--sidebar-primary))',
  				'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
  				accent: 'hsl(var(--sidebar-accent))',
  				'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
  				border: 'hsl(var(--sidebar-border))',
  				ring: 'hsl(var(--sidebar-ring))'
  			},
        glass: 'hsla(var(--glass))',
        'glass-border': 'hsla(var(--glass-border))',
  		},
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)',
        'xl': 'calc(var(--radius) + 4px)', // 16px if radius is 0.75rem (12px)
        '2xl': 'calc(var(--radius) + 8px)', // 20px
        '3xl': 'calc(var(--radius) + 12px)', // 24px - For glass panels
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
        'float': { // Combined float from login and mentor dashboard
          '0%, 100%': { transform: 'translateY(0px) translateX(0px)' },
          '25%': { transform: 'translateY(-20px) translateX(10px)'},
          '50%': { transform: 'translateY(0px) translateX(20px)' },
          '75%': { transform: 'translateY(20px) translateX(-10px)'},
        },
        'float-particles': { // Specific for particle background
            '0%': { transform: 'translateY(0) translateX(0) scale(1)', opacity: '0.3' },
            '25%': { transform: 'translateY(-80px) translateX(80px) scale(0.8)', opacity: '0.15' },
            '50%': { transform: 'translateY(20px) translateX(-20px) scale(1.1)', opacity: '0.4' },
            '75%': { transform: 'translateY(-40px) translateX(40px) scale(0.9)', opacity: '0.2' },
            '100%': { transform: 'translateY(0) translateX(0) scale(1)', opacity: '0.3' },
        },
        'pulse-subtle': { // Renamed to avoid conflict with default pulse
            '0%, 100%': { transform: 'scale(1)' },
            '50%': { transform: 'scale(1.05)' },
        },
        'countUp': {
            to: { width: '100%' }
        },
        'blink-badge': { // Renamed for clarity
            '0%, 100%': { opacity: '1' },
            '50%': { opacity: '0.7' },
        },
        'typing': {
            from: { width: '0' },
            to: { width: '100%' }
        },
        'blink-caret': {
            'from, to': { borderColor: 'transparent' },
            '50%': { borderColor: 'hsl(var(--accent))' },
        },
        'slideInRight': { // More specific name
            from: { transform: 'translateX(50px)', opacity: '0' },
            to: { transform: 'translateX(0)', opacity: '1' },
        },
        'wobble': {
            '0%, 100%': { transform: 'translateX(0)' },
            '25%': { transform: 'translateX(-5px)' },
            '75%': { transform: 'translateX(5px)' },
        }
  		},
  		animation: {
  			'accordion-down': 'accordion-down 0.2s ease-out',
  			'accordion-up': 'accordion-up 0.2s ease-out',
        'fade-in-up': 'fade-in-up 0.5s ease-out', 
        'float-slow': 'float 10s ease-in-out infinite',
        'float-fast': 'float 8s ease-in-out infinite',
        'float-particles': 'float-particles 15s infinite linear alternate',
        'pulse-subtle': 'pulse-subtle 2s infinite',
        'countUp': 'countUp 1.5s forwards',
        'blink-badge': 'blink-badge 2s infinite',
        'typing': 'typing 3s steps(40, end)', // Removed 'infinite' for one-time typing
        'blink-caret': 'blink-caret 0.75s step-end infinite',
        'slideInRight': 'slideInRight 0.3s ease-out',
        'wobble': 'wobble 0.5s ease',
  		}
  	}
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
