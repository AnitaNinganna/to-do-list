/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./login.html",
    "./kanban.html",
    "./js/**/*.js",
  ],
  theme: {
    extend: {
      backgroundImage: {
        'auth-pattern': 'url("https://images.unsplash.com/photo-1557821552-17105176677c?w=1200&h=800&fit=crop")',
        'kanban-pattern': 'url("https://images.unsplash.com/photo-1557821552-17105176677c?w=1200&h=800&fit=crop")',
      },
      colors: {
        'brand': '#3b82f6',
      }
    },
  },
  plugins: [],
}
