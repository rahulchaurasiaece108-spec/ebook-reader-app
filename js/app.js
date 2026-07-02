/* =========================================================
   APP.JS
   The entry point. Loads LAST (see script order in every HTML
   file), so every function it calls — from storage.js,
   components.js, theme.js, books.js, search.js, favorites.js,
   profile.js — already exists by the time this file runs.

   JOB: detect which page we're on, then call only the init
   functions that page actually needs. This is the "orchestrator"
   pattern — individual modules don't know or care about routing,
   they just expose functions; app.js decides when to call them.
   ========================================================= */

function initApp() {
  // Shared across every page
  initComponents();

  // Page-specific initialization, matched by filename.
  // (getCurrentPage() is defined in components.js)
  const page = getCurrentPage();

  switch (page) {
    case 'index.html':
      loadFeaturedBooks();
      loadNewArrivals();
      loadTopRated();
      initHeroSearch();
      break;

    case 'books.html':
      initBooksPage();
      break;

    case 'book.html':
      initBookDetailPage();
      break;

    case 'favorites.html':
      initFavoritesPage();
      break;

    case 'profile.html':
      initProfilePage();
      break;

    default:
      // No page-specific logic needed (shouldn't normally happen)
      break;
  }
}

// Wait for the DOM to be fully parsed before touching any elements.
// Since our <script> tags sit at the end of <body>, the DOM is
// technically already parsed by the time these scripts run — but
// listening for DOMContentLoaded is still best practice: it makes
// the code correct even if someone later moves the scripts to <head>.
document.addEventListener('DOMContentLoaded', initApp);
