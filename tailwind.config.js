module.exports = {
  darkMode: 'class',
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: '#ffffff',
          muted: '#f8f9fa',
          elevated: '#ffffff'
        },
        border: {
          DEFAULT: '#e5e7eb',
          muted: '#f3f4f6'
        },
        accent: {
          DEFAULT: '#3b82f6',
          muted: '#93c5fd',
          hover: '#2563eb'
        },
        text: {
          primary: '#111827',
          secondary: '#6b7280',
          muted: '#9ca3af'
        }
      },
      boxShadow: {
        card: '0 1px 3px 0 rgb(0 0 0 / 0.08)',
        'card-hover': '0 4px 12px 0 rgb(0 0 0 / 0.1)',
        handle: '0 0 0 2px white'
      },
      borderRadius: {
        card: '8px',
        handle: '4px'
      },
      spacing: {
        'node-padding': '12px',
        'handle-size': '10px'
      },
      transitionDuration: {
        'quick': '150ms',
        'smooth': '200ms'
      }
    }
  },
  plugins: []
};
