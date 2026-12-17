require('dotenv').config();
const express = require('express');
const Database = require('better-sqlite3');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const TMDB_API_KEY = process.env.TMDB_API_KEY || '';
const TMDB_BASE = 'https://api.themoviedb.org/3';

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Initialisation SQLite
const dbPath = process.env.DB_PATH || path.join(__dirname, 'watchlist.db');
const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS movies (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    week INTEGER,
    quarter TEXT,
    title TEXT NOT NULL,
    year INTEGER,
    director TEXT,
    genre TEXT,
    category TEXT,
    tmdb_id TEXT,
    poster TEXT,
    watched INTEGER DEFAULT 0,
    rating INTEGER DEFAULT 0,
    notes TEXT DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Seed initial des 52 films (1990–2024, sans les titres cochés précédemment)
const count = db.prepare('SELECT COUNT(*) as c FROM movies').get().c;
if (count === 0) {
  const initialMovies = [
    // T1
    [1, 'T1', 'Zodiac', 2007, 'David Fincher', 'Thriller', 'Classique moderne'],
    [2, 'T1', "Anatomie d'une chute", 2023, 'Justine Triet', 'Thriller / Drame', 'Récent'],
    [3, 'T1', 'Le Silence des agneaux', 1991, 'Jonathan Demme', 'Thriller', 'Classique moderne'],
    [4, 'T1', 'Premier Contact (Arrival)', 2016, 'Denis Villeneuve', 'Science-fiction', 'Récent'],
    [5, 'T1', 'La Haine', 1995, 'Mathieu Kassovitz', 'Drame', 'Classique moderne'],
    [6, 'T1', "Past Lives – Nos vies d'avant", 2023, 'Celine Song', 'Romance / Drame', 'Récent'],
    [7, 'T1', 'Matrix', 1999, 'Lana & Lilly Wachowski', 'Sci-fi / Action', 'Classique moderne'],
    [8, 'T1', 'Pauvres Créatures', 2023, 'Yórgos Lánthimos', 'Fantastique / Comédie noire', 'Récent'],
    [9, 'T1', 'Her', 2013, 'Spike Jonze', 'Romance / Sci-fi', 'Classique moderne'],
    [10, 'T1', 'Parasite', 2019, 'Bong Joon-ho', 'Thriller / Satire', 'Récent'],
    [11, 'T1', 'Fargo', 1996, 'Joel & Ethan Coen', 'Policier / Comédie noire', 'Classique moderne'],
    [12, 'T1', 'Whiplash', 2014, 'Damien Chazelle', 'Drame / Musique', 'Récent'],
    [13, 'T1', 'Princesse Mononoké', 1997, 'Hayao Miyazaki', 'Animation / Aventure', 'Classique moderne'],
    // T2
    [14, 'T2', 'Portrait de la jeune fille en feu', 2019, 'Céline Sciamma', 'Drame historique', 'Récent'],
    [15, 'T2', 'Fight Club', 1999, 'David Fincher', 'Thriller / Drame', 'Classique moderne'],
    [16, 'T2', 'Aftersun', 2022, 'Charlotte Wells', 'Drame', 'Récent'],
    [17, 'T2', 'In the Mood for Love', 2000, 'Wong Kar-wai', 'Romance / Drame', 'Classique moderne'],
    [18, 'T2', 'À couteaux tirés (Knives Out)', 2019, 'Rian Johnson', 'Enquête / Comédie', 'Récent'],
    [19, 'T2', 'Mad Max: Fury Road', 2015, 'George Miller', 'Action / Sci-fi', 'Classique moderne'],
    [20, 'T2', 'Le Fils de Saul', 2015, 'László Nemes', 'Drame historique', 'Récent'],
    [21, 'T2', 'La Double Vie de Véronique', 1991, 'Krzysztof Kieślowski', 'Drame', 'Classique moderne'],
    [22, 'T2', "Les Banshees d'Inisherin", 2022, 'Martin McDonagh', 'Tragicomédie', 'Récent'],
    [23, 'T2', 'Les Affranchis', 1990, 'Martin Scorsese', 'Mafia / Drame', 'Classique moderne'],
    [24, 'T2', 'Spider-Man: Across the Spider-Verse', 2023, 'J. Dos Santos, K. Powers, J. K. Thompson', 'Animation / Super-héros', 'Récent'],
    [25, 'T2', 'The Big Lebowski', 1998, 'Joel & Ethan Coen', 'Comédie', 'Classique moderne'],
    [26, 'T2', 'Anora', 2024, 'Sean Baker', 'Comédie dramatique', 'Récent'],
    // T3
    [27, 'T3', 'Jurassic Park', 1993, 'Steven Spielberg', 'Aventure / Sci-fi', 'Classique moderne'],
    [28, 'T3', 'The Holdovers – Winter Break', 2023, 'Alexander Payne', 'Comédie dramatique', 'Récent'],
    [29, 'T3', 'No Country for Old Men', 2007, 'Joel & Ethan Coen', 'Thriller / Néo-western', 'Classique moderne'],
    [30, 'T3', 'La La Land', 2016, 'Damien Chazelle', 'Romance / Musical', 'Récent'],
    [31, 'T3', 'Oldboy', 2003, 'Park Chan-wook', 'Thriller / Action', 'Classique moderne'],
    [32, 'T3', 'Challengers', 2024, 'Luca Guadagnino', 'Drame / Sport', 'Récent'],
    [33, 'T3', 'Les Évadés', 1994, 'Frank Darabont', 'Drame', 'Classique moderne'],
    [34, 'T3', 'Drive My Car', 2021, 'Ryūsuke Hamaguchi', 'Drame', 'Récent'],
    [35, 'T3', 'There Will Be Blood', 2007, 'Paul Thomas Anderson', 'Drame historique', 'Classique moderne'],
    [36, 'T3', "Flow, le chat qui n'avait plus peur de l'eau", 2024, 'Gints Zilbalodis', 'Animation', 'Récent'],
    [37, 'T3', 'Chungking Express', 1994, 'Wong Kar-wai', 'Drame / Romance', 'Classique moderne'],
    [38, 'T3', 'Babylon', 2022, 'Damien Chazelle', 'Comédie dramatique', 'Récent'],
    [39, 'T3', 'Inglourious Basterds', 2009, 'Quentin Tarantino', 'Guerre / Drame', 'Classique moderne'],
    // T4
    [40, 'T4', 'The Substance', 2024, 'Coralie Fargeat', 'Horreur / Satire', 'Récent'],
    [41, 'T4', 'Sixième Sens', 1999, 'M. Night Shyamalan', 'Thriller fantastique', 'Classique moderne'],
    [42, 'T4', 'The Lighthouse', 2019, 'Robert Eggers', 'Horreur / Fantastique', 'Récent'],
    [43, 'T4', 'Memento', 2000, 'Christopher Nolan', 'Thriller', 'Classique moderne'],
    [44, 'T4', 'Midsommar', 2019, 'Ari Aster', 'Horreur / Folk', 'Récent'],
    [45, 'T4', 'Heat', 1995, 'Michael Mann', 'Policier / Action', 'Classique moderne'],
    [46, 'T4', 'Killers of the Flower Moon', 2023, 'Martin Scorsese', 'Drame / Western', 'Récent'],
    [47, 'T4', 'Eternal Sunshine of the Spotless Mind', 2004, 'Michel Gondry', 'Romance / Sci-fi', 'Classique moderne'],
    [48, 'T4', 'Tár', 2022, 'Todd Field', 'Drame psychologique', 'Récent'],
    [49, 'T4', 'Children of Men', 2006, 'Alfonso Cuarón', 'Science-fiction / Thriller', 'Classique moderne'],
    [50, 'T4', 'Perfect Days', 2023, 'Wim Wenders', 'Drame / Tranche de vie', 'Récent'],
    [51, 'T4', 'Le Voyage de Chihiro', 2001, 'Hayao Miyazaki', 'Animation', 'Classique moderne'],
    [52, 'T4', 'Conclave', 2024, 'Edward Berger', 'Thriller dramatique', 'Récent'],
  ];

  const insert = db.prepare(`
    INSERT INTO movies (week, quarter, title, year, director, genre, category)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const seedAll = db.transaction((rows) => {
    for (const r of rows) insert.run(...r);
  });
  seedAll(initialMovies);
  console.log('✅ Base SQLite initialisée avec 52 films.');
}

// --- ROUTES API WATCHLIST ---

app.get('/api/movies', (req, res) => {
  const rows = db.prepare('SELECT * FROM movies ORDER BY COALESCE(week, 999) ASC, id ASC').all();
  res.json(rows.map((r) => ({ ...r, watched: Boolean(r.watched) })));
});

app.post('/api/movies', (req, res) => {
  const { week, quarter, title, year, director, genre, category, tmdb_id, poster } = req.body;
  if (!title) return res.status(400).json({ error: 'Le titre est requis.' });

  const info = db.prepare(`
    INSERT INTO movies (week, quarter, title, year, director, genre, category, tmdb_id, poster)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    week || null,
    quarter || 'T1',
    title,
    year || null,
    director || '',
    genre || '',
    category || 'Classique moderne',
    tmdb_id || '',
    poster || ''
  );
  const created = db.prepare('SELECT * FROM movies WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ ...created, watched: Boolean(created.watched) });
});

app.patch('/api/movies/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM movies WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Film introuvable.' });

  const fields = ['week', 'quarter', 'title', 'year', 'director', 'genre', 'category', 'tmdb_id', 'poster', 'watched', 'rating', 'notes'];
  const updates = [];
  const values = [];

  for (const field of fields) {
    if (req.body[field] !== undefined) {
      updates.push(`${field} = ?`);
      values.push(field === 'watched' ? (req.body[field] ? 1 : 0) : req.body[field]);
    }
  }

  if (updates.length > 0) {
    values.push(id);
    db.prepare(`UPDATE movies SET ${updates.join(', ')} WHERE id = ?`).run(...values);
  }

  const updated = db.prepare('SELECT * FROM movies WHERE id = ?').get(id);
  res.json({ ...updated, watched: Boolean(updated.watched) });
});

app.delete('/api/movies/:id', (req, res) => {
  const info = db.prepare('DELETE FROM movies WHERE id = ?').run(Number(req.params.id));
  if (info.changes === 0) return res.status(404).json({ error: 'Film introuvable.' });
  res.json({ deleted: true });
});

// --- PROXY API TMDB ---

app.get('/api/tmdb/search', async (req, res) => {
  const q = req.query.q;
  if (!q) return res.status(400).json({ error: 'Paramètre q manquant.' });
  if (!TMDB_API_KEY) return res.status(500).json({ error: 'TMDB_API_KEY non configurée dans .env.' });

  try {
    const url = `${TMDB_BASE}/search/movie?api_key=${encodeURIComponent(TMDB_API_KEY)}&language=fr-FR&query=${encodeURIComponent(q)}`;
    const r = await fetch(url);
    const data = await r.json();
    res.json(data);
  } catch (err) {
    res.status(502).json({ error: 'Erreur lors de la requête TMDB.' });
  }
});

app.get('/api/tmdb/detail/:tmdbId', async (req, res) => {
  if (!TMDB_API_KEY) return res.status(500).json({ error: 'TMDB_API_KEY non configurée dans .env.' });

  try {
    const url = `${TMDB_BASE}/movie/${encodeURIComponent(req.params.tmdbId)}?api_key=${encodeURIComponent(TMDB_API_KEY)}&language=fr-FR&append_to_response=credits`;
    const r = await fetch(url);
    const data = await r.json();
    res.json(data);
  } catch (err) {
    res.status(502).json({ error: 'Erreur lors de la récupération des détails TMDB.' });
  }
});

app.listen(PORT, () => {
  console.log(`🎬 CinéTrack 2027 (TMDB + SQLite) lancé sur http://localhost:${PORT}`);
});