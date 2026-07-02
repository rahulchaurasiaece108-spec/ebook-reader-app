/* =========================================================
   STORAGE.JS
   The ONLY file in this project that touches localStorage
   directly. Every other module calls these functions instead.

   WHY THIS MATTERS (interview answer):
   If BookVerse ever moved from localStorage to a real backend
   API, only this file would change — every other module already
   talks to "Storage.getFavorites()" etc., not to localStorage
   itself. That's the Single Responsibility Principle applied to
   data access, sometimes called a "repository pattern."

   All data is namespaced under keys prefixed "bookverse_" so we
   never collide with other localStorage usage on the same origin.
   ========================================================= */

const STORAGE_KEYS = {
  FAVORITES: 'bookverse_favorites',       // array of book ids
  BOOKMARKS: 'bookverse_bookmarks',       // array of book ids
  PROGRESS: 'bookverse_progress',         // { [bookId]: percent (0-100) }
  BOOKS_READ: 'bookverse_books_read',     // array of book ids marked finished
  RECENTLY_VIEWED: 'bookverse_recent',    // array of book ids, most recent first
  PROFILE_NAME: 'bookverse_profile_name', // string
  THEME: 'bookverse_theme',               // 'light' | 'dark'
};

/* ---------- GENERIC HELPERS ----------
   Wrap JSON.parse/stringify with try/catch so a corrupted or
   missing key never throws and crashes the page. */

function storageGet(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch (error) {
    console.error(`Storage: failed to read "${key}"`, error);
    return fallback;
  }
}

function storageSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Storage: failed to write "${key}"`, error);
    return false;
  }
}

/* ---------- FAVORITES ---------- */
const Storage = {
  getFavorites() {
    return storageGet(STORAGE_KEYS.FAVORITES, []);
  },

  isFavorite(bookId) {
    return this.getFavorites().includes(bookId);
  },

  toggleFavorite(bookId) {
    const favorites = this.getFavorites();
    const index = favorites.indexOf(bookId);

    if (index === -1) {
      favorites.push(bookId);
    } else {
      favorites.splice(index, 1);
    }

    storageSet(STORAGE_KEYS.FAVORITES, favorites);
    return favorites.includes(bookId); // return new state for UI updates
  },

  /* ---------- BOOKMARKS ---------- */
  getBookmarks() {
    return storageGet(STORAGE_KEYS.BOOKMARKS, []);
  },

  isBookmarked(bookId) {
    return this.getBookmarks().includes(bookId);
  },

  toggleBookmark(bookId) {
    const bookmarks = this.getBookmarks();
    const index = bookmarks.indexOf(bookId);

    if (index === -1) {
      bookmarks.push(bookId);
    } else {
      bookmarks.splice(index, 1);
    }

    storageSet(STORAGE_KEYS.BOOKMARKS, bookmarks);
    return bookmarks.includes(bookId);
  },

  /* ---------- READING PROGRESS ---------- */
  getAllProgress() {
    return storageGet(STORAGE_KEYS.PROGRESS, {});
  },

  getProgress(bookId) {
    const all = this.getAllProgress();
    return all[bookId] || 0;
  },

  setProgress(bookId, percent) {
    const all = this.getAllProgress();
    all[bookId] = Math.max(0, Math.min(100, percent)); // clamp 0-100
    storageSet(STORAGE_KEYS.PROGRESS, all);

    // Auto-mark as "read" once progress hits 100%
    if (all[bookId] >= 100) {
      this.markAsRead(bookId);
    }
  },

  /* ---------- BOOKS READ ---------- */
  getBooksRead() {
    return storageGet(STORAGE_KEYS.BOOKS_READ, []);
  },

  markAsRead(bookId) {
    const read = this.getBooksRead();
    if (!read.includes(bookId)) {
      read.push(bookId);
      storageSet(STORAGE_KEYS.BOOKS_READ, read);
    }
  },

  /* ---------- RECENTLY VIEWED ---------- */
  getRecentlyViewed() {
    return storageGet(STORAGE_KEYS.RECENTLY_VIEWED, []);
  },

  addRecentlyViewed(bookId) {
    let recent = this.getRecentlyViewed();
    // Remove the id if it already exists, so it can be re-added at the front
    recent = recent.filter((id) => id !== bookId);
    recent.unshift(bookId); // add to the front (most recent first)
    recent = recent.slice(0, 8); // keep only the 8 most recent
    storageSet(STORAGE_KEYS.RECENTLY_VIEWED, recent);
  },

  /* ---------- PROFILE ---------- */
  getProfileName() {
    return storageGet(STORAGE_KEYS.PROFILE_NAME, 'Reader');
  },

  setProfileName(name) {
    storageSet(STORAGE_KEYS.PROFILE_NAME, name.trim() || 'Reader');
  },

  /* ---------- THEME ---------- */
  getTheme() {
    return storageGet(STORAGE_KEYS.THEME, 'light');
  },

  setTheme(theme) {
    storageSet(STORAGE_KEYS.THEME, theme);
  },
};
