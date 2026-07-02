/* =========================================================
   SEARCH.JS
   Handles the hero search bar on index.html.

   DESIGN DECISION: the hero search doesn't try to render results
   on the homepage itself — it hands off to books.html?search=...,
   which already has full filter/sort machinery in books.js.
   This avoids duplicating search-and-render logic in two places
   (DRY principle again — same reasoning as components.js).

   The *instant* search experience (results updating as you type,
   no page reload) lives on books.html, driven by books.js's
   applyBooksPageFilters(), which already listens for 'input'
   events on #books-search-input. This file only wires up the
   homepage's hand-off form.
   ========================================================= */

function initHeroSearch() {
  const form = document.getElementById('hero-search-form');
  const input = document.getElementById('hero-search-input');

  if (!form) return; // this form only exists on index.html

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const term = input.value.trim();

    // Redirect to books.html, carrying the search term as a query param.
    // books.js's applyUrlParamsToControls() reads it and pre-fills the
    // search box so results are already filtered on arrival.
    const url = term
      ? `books.html?search=${encodeURIComponent(term)}`
      : 'books.html';

    window.location.href = url;
  });
}
