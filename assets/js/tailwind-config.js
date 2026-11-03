/**
 * PickPinDrop — shared Tailwind CDN configuration.
 * Must be loaded AFTER https://cdn.tailwindcss.com on every page.
 */
tailwind.config = {
  theme: {
    extend: {
      colors: {
        cream: '#FAF9F6',
        linen: { DEFAULT: '#EFECE6', dark: '#E4DFD6' },
        ink: { DEFAULT: '#1E293B', soft: '#475569', muted: '#64748B' },
        sage: { DEFAULT: '#4D6A56', light: '#E3EAE4', dark: '#3C5443' },
        terracotta: { DEFAULT: '#C25E3E', 600: '#B5532F', 700: '#9A4527', light: '#F6E6DF' },
        amber: { DEFAULT: '#D97706', light: '#FDF0DC' },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      maxWidth: { prose: '68ch' },
      boxShadow: {
        soft: '0 1px 2px rgba(30,41,59,.04), 0 8px 24px -12px rgba(30,41,59,.12)',
        lift: '0 2px 4px rgba(30,41,59,.05), 0 18px 40px -18px rgba(30,41,59,.25)',
      },
    },
  },
};

