const express = require('express');
const session = require('express-session');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'games.json');

// ВАЖНО: смени пароль и секрет перед выкладыванием сайта в интернет!
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'changeme123';
const SESSION_SECRET = process.env.SESSION_SECRET || 'change-this-secret-too';

app.use(express.json());
app.use(session({
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 8, httpOnly: true } // 8 часов
}));
app.use(express.static(path.join(__dirname, 'public')));

function readGames() {
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
}
function writeGames(games) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(games, null, 2));
}
function requireAuth(req, res, next) {
  if (req.session && req.session.isAdmin) return next();
  return res.status(401).json({ error: 'Не авторизован' });
}

// ---------- Публичное API ----------
app.get('/api/games', (req, res) => {
  res.json(readGames());
});

app.get('/api/games/:id', (req, res) => {
  const game = readGames().find(g => g.id === req.params.id);
  if (!game) return res.status(404).json({ error: 'Игра не найдена' });
  res.json(game);
});

// ---------- Авторизация ----------
app.post('/api/admin/login', (req, res) => {
  const { password } = req.body;
  if (password === ADMIN_PASSWORD) {
    req.session.isAdmin = true;
    return res.json({ ok: true });
  }
  res.status(401).json({ error: 'Неверный пароль' });
});

app.post('/api/admin/logout', (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

app.get('/api/admin/check', (req, res) => {
  res.json({ isAdmin: !!(req.session && req.session.isAdmin) });
});

// ---------- Админ CRUD ----------
app.post('/api/admin/games', requireAuth, (req, res) => {
  const games = readGames();
  const game = {
    id: Date.now().toString(36),
    title: req.body.title || 'Без названия',
    description: req.body.description || '',
    cover: req.body.cover || '',
    genres: Array.isArray(req.body.genres) ? req.body.genres : String(req.body.genres || '').split(',').map(s => s.trim()).filter(Boolean),
    version: req.body.version || '1.0',
    size: req.body.size || '',
    platform: req.body.platform || 'Windows',
    directLink: req.body.directLink || '',
    magnetLink: req.body.magnetLink || '',
    createdAt: new Date().toISOString()
  };
  games.unshift(game);
  writeGames(games);
  res.json(game);
});

app.put('/api/admin/games/:id', requireAuth, (req, res) => {
  const games = readGames();
  const idx = games.findIndex(g => g.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Игра не найдена' });
  const body = { ...req.body };
  if (typeof body.genres === 'string') {
    body.genres = body.genres.split(',').map(s => s.trim()).filter(Boolean);
  }
  games[idx] = { ...games[idx], ...body, id: games[idx].id };
  writeGames(games);
  res.json(games[idx]);
});

app.delete('/api/admin/games/:id', requireAuth, (req, res) => {
  let games = readGames();
  games = games.filter(g => g.id !== req.params.id);
  writeGames(games);
  res.json({ ok: true });
});

app.listen(PORT, () => console.log(`Game Vault запущен на порту ${PORT}`));
