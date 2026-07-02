/* =========================================================
   PROFILE.JS
   Renders profile.html: editable name, stats (books read,
   favorites count, in-progress count), reading progress list,
   and recently viewed books. Every number here is DERIVED —
   nothing is stored as "stats," it's computed fresh each load
   from the same raw data storage.js already tracks. This avoids
   sync bugs (e.g. a stale "books read" counter that disagrees
   with the actual list).
   ========================================================= */

async function initProfilePage() {
  const books = await getBooks();

  initProfileName();
  renderStats(books);
  renderReadingProgressList(books);
  renderRecentlyViewed(books);
}

/* ---------- EDITABLE NAME ---------- */
function initProfileName() {
  const nameEl = document.getElementById('profile-name');
  nameEl.textContent = Storage.getProfileName();

  // Save on blur (when the user clicks away) rather than on every
  // keystroke — avoids hammering localStorage while typing.
  nameEl.addEventListener('blur', () => {
    Storage.setProfileName(nameEl.textContent);
    nameEl.textContent = Storage.getProfileName(); // re-sync in case it was emptied
  });

  // Pressing Enter should blur (save) instead of inserting a newline
  nameEl.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      nameEl.blur();
    }
  });
}

/* ---------- STATS CARDS ---------- */
function renderStats(books) {
  const booksRead = Storage.getBooksRead().length;
  const favoritesCount = Storage.getFavorites().length;

  const allProgress = Storage.getAllProgress();
  // "In progress" = has a progress entry that's > 0% and < 100%
  const inProgressCount = Object.values(allProgress).filter((p) => p > 0 && p < 100).length;

  animateCountUp('stat-books-read', booksRead);
  animateCountUp('stat-favorites-count', favoritesCount);
  animateCountUp('stat-in-progress', inProgressCount);
}

/* Small count-up animation using requestAnimationFrame — pure JS,
   no CSS animation possible here since the value itself is changing,
   not just a style property. */
function animateCountUp(elementId, target) {
  const el = document.getElementById(elementId);
  if (!el) return;

  if (target === 0) {
    el.textContent = '0';
    return;
  }

  let current = 0;
  const step = Math.max(1, Math.ceil(target / 20)); // ~20 animation frames

  function tick() {
    current = Math.min(current + step, target);
    el.textContent = current;
    if (current < target) requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

/* ---------- READING PROGRESS LIST ---------- */
function renderReadingProgressList(books) {
  const container = document.getElementById('reading-progress-list');
  const emptyText = document.getElementById('progress-empty-text');
  const allProgress = Storage.getAllProgress();

  // Only show books with progress > 0% and < 100% (currently reading)
  const inProgressIds = Object.keys(allProgress)
    .map(Number)
    .filter((id) => allProgress[id] > 0 && allProgress[id] < 100);

  if (inProgressIds.length === 0) {
    emptyText.hidden = false;
    return;
  }

  emptyText.hidden = true;

  const itemsHtml = inProgressIds
    .map((id) => {
      const book = books.find((b) => b.id === id);
      if (!book) return '';
      const percent = allProgress[id];

      return `
        <a href="book.html?id=${book.id}" class="progress-item">
          <img src="${book.image}" alt="Cover of ${book.title}" loading="lazy" />
          <div class="progress-item-info">
            <h3>${book.title}</h3>
            <div class="progress-bar">
              <div class="progress-fill" style="width:${percent}%"></div>
            </div>
          </div>
          <span class="progress-percent">${percent}%</span>
        </a>
      `;
    })
    .join('');

  // Use a dedicated sub-container for the generated items instead of
  // overwriting container.innerHTML wholesale — that would destroy and
  // recreate #progress-empty-text every render, losing its class/content.
  let itemsWrapper = document.getElementById('progress-items-wrapper');
  if (!itemsWrapper) {
    itemsWrapper = document.createElement('div');
    itemsWrapper.id = 'progress-items-wrapper';
    container.appendChild(itemsWrapper);
  }
  itemsWrapper.innerHTML = itemsHtml;
}

/* ---------- RECENTLY VIEWED ---------- */
function renderRecentlyViewed(books) {
  const grid = document.getElementById('recently-viewed-grid');
  const emptyText = document.getElementById('recent-empty-text');
  const recentIds = Storage.getRecentlyViewed();

  if (recentIds.length === 0) {
    emptyText.hidden = false;
    return;
  }

  emptyText.hidden = true;

  // .map() over stored ids, cross-referenced with .find() against the
  // full catalog, then filter out any ids that no longer resolve to a book
  const recentBooks = recentIds
    .map((id) => books.find((b) => b.id === id))
    .filter(Boolean);

  renderBookGrid(grid, recentBooks);
}
