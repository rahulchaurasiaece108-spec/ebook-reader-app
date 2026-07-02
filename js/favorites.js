/* =========================================================
   FAVORITES.JS
   Renders favorites.html by cross-referencing the saved id
   list in storage.js against the full book catalog.

   Note: the favorite-toggle *buttons themselves* (heart icons on
   cards, and the button on book.html) are already wired up inside
   books.js's attachFavoriteListeners() and setupBookDetailActions()
   — those live in books.js because they operate on cards that
   books.js renders. This file's only job is the dedicated
   favorites.html page: reading the list and displaying it.
   ========================================================= */

async function initFavoritesPage() {
  const books = await getBooks();
  const favoriteIds = Storage.getFavorites();

  // Array.filter() + .includes(): keep only books whose id is in the saved list
  const favoriteBooks = books.filter((book) => favoriteIds.includes(book.id));

  const grid = document.getElementById('favorites-grid');
  const emptyState = document.getElementById('favorites-empty-state');

  if (favoriteBooks.length === 0) {
    emptyState.hidden = false;
    grid.hidden = true;
    return;
  }

  emptyState.hidden = true;
  grid.hidden = false;
  renderBookGrid(grid, favoriteBooks);

  // Removing a favorite from this page should immediately drop the
  // card from view (not just toggle its icon), so we re-run the
  // page's own render after every click inside the grid.
  grid.addEventListener('click', (event) => {
    const btn = event.target.closest('.favorite-toggle');
    if (!btn) return;

    // Wait a tick so books.js's own listener (which toggles storage)
    // finishes first, then re-render this page's list from fresh data.
    setTimeout(() => initFavoritesPage(), 0);
  });
}
