# Japanese Learning App 🇯🇵

Your application has been built from the ground up using the requested stack:
- **Frontend**: React + TSX + Vite
- **UI Design**: Modern "Glassmorphism" completely using pure Vanilla CSS.
- **Backend API**: FastAPI (Python)
- **Databases**: PostgreSQL (Users & Auth) + MongoDB (Dictionaries)
- **Containerization**: Full Docker Compose environment (`docker compose up -d`)

## Implemented Features

1. **User Authentication** 🔐
   - Users can register and log in.
   - Passwords are securely hashed.
   - Data stored in **PostgreSQL**.

2. **Personal Dictionary Hub (Můj Slovník)** 📓
   - Four columns as requested: **Kanji**, **Hiragana / Čtení**, **Význam (CZ)**, and **Kontext / Příklad**.
   - Your dictionary is saved exclusively to your authenticated User Profile under **MongoDB**.
   - Words can be deleted easily.

3. **Global Scraped Words (Najít Slovíčka)** 🌍
   - Includes a functional "Scrape" mechanism. Hitting "Spustit Scraper" automatically seeds the global MongoDB collection with pre-translated and rich vocabulary examples.
   - Users can traverse this collection securely and add any words to their personal list in an instant without duplicates.

The app is currently active! Navigate to [http://localhost:5188](http://localhost:5188) in your browser.
