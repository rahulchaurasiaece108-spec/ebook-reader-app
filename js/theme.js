/* =========================================================
   THEME.JS
   Dark / light mode toggle, persisted via storage.js.

   HOW IT WORKS:
   1. On load, read the saved theme from localStorage (via Storage.getTheme())
      and apply it BEFORE the page paints, to avoid a "flash" of the wrong theme.
   2. All the actual colors live in CSS variables (see :root and
      [data-theme="dark"] in style.css) — this file only ever
      toggles one HTML attribute: <html data-theme="dark">.
      That's why dark mode didn't require a second stylesheet.
   ========================================================= */

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
}

function updateThemeButtonLabel(button) {
  if (!button) return;
  const current = Storage.getTheme();
  button.textContent = current === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode';
}

function toggleTheme() {
  const current = Storage.getTheme();
  const next = current === 'dark' ? 'light' : 'dark';

  applyTheme(next);
  Storage.setTheme(next);
  updateThemeButtonLabel(document.getElementById('theme-toggle-btn'));
}

// Runs immediately (not waiting for DOMContentLoaded) so the correct
// theme is applied as early as possible and the page doesn't flash
// light-mode colors before switching to dark.
applyTheme(Storage.getTheme());
