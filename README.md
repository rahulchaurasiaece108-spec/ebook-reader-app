# 📚 BookVerse

A digital ebook library to browse, favorite, and track your reading — built with vanilla HTML, CSS, and JavaScript.

> *A quieter corner of the internet — your next book is already on the shelf.*

## Features

- 🔍 **Search & Filter** — Find books by title, author, category, or rating
- ❤️ **Favorites** — Save books to your personal favorites list (stored in localStorage)
- 📖 **Book Details** — View full descriptions, ratings, and related titles
- 📊 **Reading Progress** — Track your progress across in-progress books
- 👤 **Profile Dashboard** — See stats like books read, favorites, and recently viewed
- 🌗 **Dark Mode** — Toggle between light and dark themes
- 📱 **Fully Responsive** — Optimized for desktop, tablet, and mobile

## Tech Stack

- HTML5
- CSS3 (custom properties, Grid, Flexbox)
- Vanilla JavaScript (ES6+, Fetch API, localStorage)
- Google Fonts (Fraunces + Inter)

## Project Structure

```
BookVerse/
├── css/
│   ├── style.css        # Global styles, variables, nav, footer, buttons
│   ├── books.css        # Book grid/cards, toolbar, book detail page
│   ├── profile.css      # Profile page styles
│   └── responsive.css   # All media queries
├── data/
│   └── books.json       # Book catalog data
├── images/               # Book covers and assets
├── js/
│   ├── storage.js       # localStorage helpers
│   ├── components.js    # Navbar/footer rendering
│   ├── theme.js         # Dark/light mode toggle
│   ├── books.js         # Fetches and renders book data
│   ├── search.js        # Search functionality
│   ├── favorites.js     # Favorites logic
│   ├── profile.js       # Profile page logic
│   └── app.js           # Page-specific entry point
├── screenshots/
├── book.html             # Single book detail page
├── books.html            # Browse/search all books
├── favorites.html        # User's favorited books
├── index.html             # Homepage
├── profile.html           # User profile & reading stats
└── README.md
```

## Getting Started

1. Clone the repository
   ```bash
   git clone https://github.com/your-username/ebookverse.git
   ```
2. Open the project folder
   ```bash
   cd ebookverse
   ```
3. Run it with a local server (e.g. VS Code Live Server extension) since the app uses `fetch()` to load `data/books.json`, which requires `http://` rather than opening the file directly.

## License

This project is open source and available for personal or educational use.
