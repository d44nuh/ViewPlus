import type { Config } from 'tailwindcss'

// ViewPlus "Cinematic Dark": tokens from the Stitch design system (viewplus_design_system.md).
// Tailwind generates a utility for each token: bg-surface, text-on-surface-muted, font-headline…
const colors = {
  primary: '#e50914',
  'on-primary': '#ffffff',
  'primary-hover': '#c40812',
  'primary-container': '#4a090d',
  'on-primary-container': '#ffdad6',
  secondary: '#f5c518',
  'on-secondary': '#1a1400',
  'secondary-container': '#3d2f00',
  'on-secondary-container': '#ffe08b',
  background: '#0f0f14',
  'on-background': '#f5f5f7',
  surface: '#1a1a22',
  'on-surface': '#f5f5f7',
  'surface-container': '#23232d',
  'on-surface-container': '#e4e1e9',
  'surface-container-high': '#2e2e3a',
  'on-surface-muted': '#a8a6b3',
  outline: '#3a3a48',
  'outline-variant': '#282834',
  error: '#ff5449',
  'error-container': '#4a1216',
  'on-error-container': '#ffdad6',
  warning: '#f5a623',
  'on-warning': '#1f1200',
  'warning-container': '#3d2600',
  'on-warning-container': '#ffe08b',
  success: '#22c55e',
  'success-container': '#0b3b1e',
  'on-success-container': '#bbf7d0',
}

type Size = [string, { lineHeight: string; letterSpacing?: string; fontWeight?: string }]

const fontSize: Record<string, Size> = {
  'display-lg': ['44px', { lineHeight: '52px', letterSpacing: '-0.5px', fontWeight: '700' }],
  'display-sm': ['30px', { lineHeight: '36px', letterSpacing: '-0.25px', fontWeight: '700' }],
  'headline-lg': ['28px', { lineHeight: '36px', letterSpacing: '-0.25px', fontWeight: '700' }],
  'headline-md': ['22px', { lineHeight: '28px', fontWeight: '600' }],
  'headline-sm': ['18px', { lineHeight: '24px', fontWeight: '600' }],
  'body-lg': ['16px', { lineHeight: '24px' }],
  'body-md': ['14px', { lineHeight: '20px' }],
  'body-sm': ['12px', { lineHeight: '16px' }],
  'label-lg': ['14px', { lineHeight: '20px', fontWeight: '600' }],
  'label-md': ['12px', { lineHeight: '16px', fontWeight: '600' }],
  'label-sm': ['11px', { lineHeight: '14px', fontWeight: '600' }],
  'mono-lg': ['18px', { lineHeight: '24px', fontWeight: '600' }],
  'mono-md': ['14px', { lineHeight: '20px', fontWeight: '500' }],
}

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors,
      fontSize,
      fontFamily: {
        headline: ['Poppins', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['Spline Sans Mono', 'monospace'],
      },
      borderRadius: { sm: '6px', md: '12px', lg: '16px', xl: '20px' },
      borderColor: { DEFAULT: 'currentColor' },
      keyframes: { 'drawer-in': { from: { transform: 'translateX(100%)' } } },
      animation: { 'drawer-in': 'drawer-in 240ms cubic-bezier(0.2, 0, 0, 1)' },
    },
  },
} satisfies Config
