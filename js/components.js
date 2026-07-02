/* =========================================================
   COMPONENTS.JS
   Vanilla-JS equivalent of "shared components." Since plain
   HTML has no <include> tag, the navbar and footer are built
   here as functions returning HTML template strings, then
   injected into the empty placeholder elements every page
   already has: <header id="navbar-placeholder"> and
   <footer id="footer-placeholder">.

   Edit the nav links or footer content in exactly ONE place
   (here) instead of five HTML files.
   ========================================================= */

// Map of page filenames to their nav label, used to highlight
// the "active" link automatically based on the current URL.
const NAV_LINKS = [
  { href: 'index.html', label: 'Home' },
  { href: 'books.html', label: 'Browse' },
  { href: 'favorites.html', label: 'Favorites' },
  { href: 'profile.html', label: 'Profile' },
];

function getCurrentPage() {
  // location.pathname might be "/BookVerse/books.html" or end in "/" for index
  const path = window.location.pathname.split('/').pop();
  return path === '' ? 'index.html' : path;
}

function renderNavbar() {
  const currentPage = getCurrentPage();

  const linksHtml = NAV_LINKS.map((link) => {
    const activeClass = link.href === currentPage ? 'active' : '';
    return `<a href="${link.href}" class="${activeClass}">${link.label}</a>`;
  }).join('');

  return `
    <nav class="navbar">
      <a href="index.html" class="navbar-logo">Book<span>Verse</span></a>

      <div class="navbar-links" id="navbar-links">
        ${linksHtml}
        <button class="theme-toggle-btn" id="theme-toggle-btn" aria-label="Toggle dark mode">
          🌙 Dark Mode
        </button>
      </div>

      <button class="navbar-toggle" id="navbar-toggle" aria-label="Open menu" aria-expanded="false">
        ☰
      </button>
    </nav>
  `;
}

function renderFooter() {
  const year = new Date().getFullYear();

  return `
    <div class="footer-content">
      <p class="footer-brand">Book<strong>Verse</strong></p>
      <div class="footer-links">
        <a href="index.html">Home</a>
        <a href="books.html">Browse</a>
        <a href="favorites.html">Favorites</a>
        <a href="profile.html">Profile</a>
      </div>
      <p class="footer-note">&copy; ${year} BookVerse. Built with HTML, CSS &amp; JavaScript — no frameworks.</p>
    </div>
  `;
}

// Injects navbar/footer and wires up their interactive bits.
// Called once per page load, from app.js's init function.
function initComponents() {
  const navPlaceholder = document.getElementById('navbar-placeholder');
  const footerPlaceholder = document.getElementById('footer-placeholder');

  if (navPlaceholder) {
    navPlaceholder.innerHTML = renderNavbar();

    // Mobile hamburger toggle
    const toggleBtn = document.getElementById('navbar-toggle');
    const navLinks = document.getElementById('navbar-links');

    toggleBtn.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      toggleBtn.setAttribute('aria-expanded', isOpen);
    });

    // Theme toggle button — delegated to theme.js's exported function
    const themeBtn = document.getElementById('theme-toggle-btn');
    themeBtn.addEventListener('click', toggleTheme);
    updateThemeButtonLabel(themeBtn);
  }

  if (footerPlaceholder) {
    footerPlaceholder.innerHTML = `<div class="site-footer-inner">${renderFooter()}</div>`;
    footerPlaceholder.classList.add('site-footer');
  }
}
