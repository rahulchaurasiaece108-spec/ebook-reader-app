/* =========================================================
   BOOKS.JS
   Fetches data/books.json once, caches it in memory, and
   provides rendering functions used across index.html,
   books.html, and book.html.

   JS CONCEPTS ON DISPLAY HERE (for interview reference):
   - Fetch API + Promises (async/await)
   - Array.prototype.filter(), .map(), .find(), .sort()
   - Template literals for HTML generation
   - URLSearchParams for reading query strings
   ========================================================= */

let booksCache = null; // in-memory cache so we only fetch() once per page load

/**
 * Fetches books.json and caches the result.
 * Every function below calls this instead of fetch() directly,
 * so the network request only ever happens once.
 */
async function getBooks() {
  if (booksCache) return booksCache;

  try {
    const response = await fetch('data/books.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    booksCache = await response.json();
    return booksCache;
  } catch (error) {
    console.error('Failed to load books.json:', error);
    return [];
  }
}

/* ---------- RENDERING: a single book card ----------
   `delayIndex` staggers the CSS entrance animation (card-in
   keyframe in books.css) by setting the --delay custom property. */
function renderBookCard(book, delayIndex = 0) {
  const isFav = Storage.isFavorite(book.id);

  return `
    <article class="book-card" style="--delay:${delayIndex * 0.06}s">
      <div class="book-card-cover">
        <a href="book.html?id=${book.id}">
          <img src="${book.image}" alt="Cover of ${book.title}" loading="lazy" />
        </a>
        <button
          class="favorite-toggle ${isFav ? 'is-favorited' : ''}"
          data-book-id="${book.id}"
          aria-label="Toggle favorite"
        >${isFav ? '♥' : '♡'}</button>
      </div>
      <div class="book-card-body">
        <span class="book-card-category">${book.category}</span>
        <h3 class="book-card-title">
          <a href="book.html?id=${book.id}">${book.title}</a>
        </h3>
        <p class="book-card-author">${book.author}</p>
        <p class="book-card-rating">★ ${book.rating.toFixed(1)}</p>
        <p class="book-card-desc">${book.description}</p>
        <div class="book-card-actions">
          <a href="book.html?id=${book.id}" class="btn btn-primary">Read</a>
        </div>
      </div>
    </article>
  `;
}

function renderBookGrid(container, books) {
  if (!container) return;

  if (books.length === 0) {
    container.innerHTML = '<p class="empty-text">No books to show.</p>';
    return;
  }

  container.innerHTML = books.map((book, i) => renderBookCard(book, i)).join('');

  // Favorite buttons are re-created every render, so we (re)attach
  // their click listeners here via event delegation on the container
  // itself — one listener handles every card, including future re-renders.
  attachFavoriteListeners(container);
}

/* Event delegation: one listener on the grid catches clicks on any
   .favorite-toggle inside it, current or future. Avoids attaching
   30 separate listeners and re-attaching them on every re-render. */
function attachFavoriteListeners(container) {
  container.addEventListener('click', (event) => {
    const btn = event.target.closest('.favorite-toggle');
    if (!btn) return;

    const bookId = Number(btn.dataset.bookId);
    const nowFavorited = Storage.toggleFavorite(bookId);

    btn.classList.toggle('is-favorited', nowFavorited);
    btn.textContent = nowFavorited ? '♥' : '♡';
  });
}

/* ---------- HOMEPAGE SECTIONS ---------- */
async function loadFeaturedBooks() {
  const books = await getBooks();
  // "Featured" = the 4 highest-rated books, picked with a copy+sort
  // ([...books] avoids mutating the cached array with .sort())
  const featured = [...books].sort((a, b) => b.rating - a.rating).slice(0, 4);
  renderBookGrid(document.getElementById('featured-books-grid'), featured);
}

async function loadNewArrivals() {
  const books = await getBooks();
  const newest = [...books].sort((a, b) => b.year - a.year).slice(0, 4);
  renderBookGrid(document.getElementById('new-arrivals-grid'), newest);
}

async function loadTopRated() {
  const books = await getBooks();
  const topRated = [...books]
    .filter((book) => book.rating >= 4.5)
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 4);
  renderBookGrid(document.getElementById('top-rated-grid'), topRated);
}

/* ---------- BOOKS.HTML: filters, sort, search ---------- */
async function populateFilterOptions() {
  const books = await getBooks();

  // Set() collects unique values automatically — no manual dedup loop needed
  const categories = [...new Set(books.map((b) => b.category))].sort();
  const authors = [...new Set(books.map((b) => b.author))].sort();

  const categorySelect = document.getElementById('filter-category');
  const authorSelect = document.getElementById('filter-author');

  categories.forEach((cat) => {
    categorySelect.insertAdjacentHTML('beforeend', `<option value="${cat}">${cat}</option>`);
  });

  authors.forEach((author) => {
    authorSelect.insertAdjacentHTML('beforeend', `<option value="${author}">${author}</option>`);
  });
}

/**
 * Reads every active filter/sort/search control on books.html,
 * applies them in sequence to the full book list, and renders
 * the result. Called on page load and on every control change.
 */
async function applyBooksPageFilters() {
  const books = await getBooks();

  const searchTerm = (document.getElementById('books-search-input')?.value || '').toLowerCase().trim();
  const category = document.getElementById('filter-category')?.value || 'all';
  const minRating = Number(document.getElementById('filter-rating')?.value || 0);
  const author = document.getElementById('filter-author')?.value || 'all';
  const sortBy = document.getElementById('sort-books')?.value || 'title-asc';

  let result = books.filter((book) => {
    const matchesSearch =
      searchTerm === '' ||
      book.title.toLowerCase().includes(searchTerm) ||
      book.author.toLowerCase().includes(searchTerm);
    const matchesCategory = category === 'all' || book.category === category;
    const matchesRating = book.rating >= minRating;
    const matchesAuthor = author === 'all' || book.author === author;

    return matchesSearch && matchesCategory && matchesRating && matchesAuthor;
  });

  result = sortBooks(result, sortBy);

  const grid = document.getElementById('all-books-grid');
  const noResultsMsg = document.getElementById('no-results-message');
  const resultCount = document.getElementById('result-count');

  resultCount.textContent = `${result.length} book${result.length !== 1 ? 's' : ''} found`;
  noResultsMsg.hidden = result.length !== 0;
  grid.hidden = result.length === 0;

  renderBookGrid(grid, result);
}

function sortBooks(books, sortBy) {
  const sorted = [...books];
  switch (sortBy) {
    case 'title-asc':
      return sorted.sort((a, b) => a.title.localeCompare(b.title));
    case 'title-desc':
      return sorted.sort((a, b) => b.title.localeCompare(a.title));
    case 'rating':
      return sorted.sort((a, b) => b.rating - a.rating);
    case 'newest':
      return sorted.sort((a, b) => b.year - a.year);
    default:
      return sorted;
  }
}

/**
 * Reads ?category= or ?sort= from the URL (set by links on index.html,
 * like books.html?category=Fantasy) and pre-applies them to the
 * filter/sort controls before the first render.
 */
function applyUrlParamsToControls() {
  const params = new URLSearchParams(window.location.search);
  const category = params.get('category');
  const sort = params.get('sort');
  const search = params.get('search');

  if (category) {
    const select = document.getElementById('filter-category');
    if (select) select.value = category;
  }

  if (sort) {
    const select = document.getElementById('sort-books');
    if (select) select.value = sort;
  }

  if (search) {
    const input = document.getElementById('books-search-input');
    if (input) input.value = search;
  }
}

async function initBooksPage() {
  await populateFilterOptions();
  applyUrlParamsToControls();
  await applyBooksPageFilters();

  // Re-filter whenever any control changes
  const controlIds = ['books-search-input', 'filter-category', 'filter-rating', 'filter-author', 'sort-books'];
  controlIds.forEach((id) => {
    const el = document.getElementById(id);
    const eventName = el.tagName === 'SELECT' ? 'change' : 'input';
    el.addEventListener(eventName, applyBooksPageFilters);
  });
}

/* ---------- BOOK.HTML: single book detail ---------- */
async function initBookDetailPage() {
  const params = new URLSearchParams(window.location.search);
  const bookId = Number(params.get('id'));
  const books = await getBooks();

  // Array.find() — the correct tool for "get me ONE matching item"
  const book = books.find((b) => b.id === bookId);

  if (!book) {
    document.getElementById('book-detail-container').innerHTML =
      '<p class="empty-text">Book not found. It may have been removed.</p>';
    return;
  }

  // Track this view for the Profile page's "Recently Viewed" section
  Storage.addRecentlyViewed(book.id);

  document.title = `${book.title} — BookVerse`;
  document.getElementById('detail-cover').src = book.image;
  document.getElementById('detail-cover').alt = `Cover of ${book.title}`;
  document.getElementById('detail-category').textContent = book.category;
  document.getElementById('detail-title').textContent = book.title;
  document.getElementById('detail-author').textContent = book.author;
  document.getElementById('detail-rating').textContent = `★ ${book.rating.toFixed(1)} / 5`;
  document.getElementById('detail-language').textContent = book.language;
  document.getElementById('detail-pages').textContent = book.pages;
  document.getElementById('detail-year').textContent = book.year;
  document.getElementById('detail-description').textContent = book.description;

  setupBookDetailActions(book);
  renderReadingProgress(book);

  // Related books: same category, excluding the current book, max 4
  const related = books.filter((b) => b.category === book.category && b.id !== book.id).slice(0, 4);
  renderBookGrid(document.getElementById('related-books-grid'), related);
}

function setupBookDetailActions(book) {
  const favBtn = document.getElementById('favorite-btn');
  const bookmarkBtn = document.getElementById('bookmark-btn');
  const continueBtn = document.getElementById('continue-reading-btn');

  const syncFavoriteBtn = () => {
    const isFav = Storage.isFavorite(book.id);
    favBtn.textContent = isFav ? '♥ Favorited' : '♡ Add to Favorites';
    favBtn.classList.toggle('is-favorited', isFav);
  };

  const syncBookmarkBtn = () => {
    const isMarked = Storage.isBookmarked(book.id);
    bookmarkBtn.textContent = isMarked ? '🔖 Bookmarked' : 'Bookmark';
  };

  syncFavoriteBtn();
  syncBookmarkBtn();

  favBtn.addEventListener('click', () => {
    Storage.toggleFavorite(book.id);
    syncFavoriteBtn();
  });

  bookmarkBtn.addEventListener('click', () => {
    Storage.toggleBookmark(book.id);
    syncBookmarkBtn();
  });

  // "Continue Reading" simulates progress advancing by 10% each click —
  // stands in for a real reader UI, but demonstrates the storage write.
  continueBtn.addEventListener('click', () => {
    const current = Storage.getProgress(book.id);
    const next = current >= 100 ? 100 : current + 10;
    Storage.setProgress(book.id, next);
    renderReadingProgress(book);
  });
}

function renderReadingProgress(book) {
  const progress = Storage.getProgress(book.id);
  const wrapper = document.getElementById('progress-wrapper');
  const fill = document.getElementById('progress-fill');

  if (progress > 0) {
    wrapper.hidden = false;
    fill.style.width = `${progress}%`;
  }
}
