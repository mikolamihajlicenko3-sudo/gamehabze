let allGames = [];

async function loadGames() {
  const res = await fetch('/api/games');
  allGames = await res.json();
  fillGenreFilter();
  render(allGames);
}

function fillGenreFilter() {
  const select = document.getElementById('genreFilter');
  const genres = new Set();
  allGames.forEach(g => (g.genres || []).forEach(x => genres.add(x)));
  genres.forEach(g => {
    const opt = document.createElement('option');
    opt.value = g;
    opt.textContent = g;
    select.appendChild(opt);
  });
}

function render(games) {
  const grid = document.getElementById('grid');
  if (!games.length) {
    grid.innerHTML = `<div class="empty-state">Пока здесь ничего нет — но это только начало.</div>`;
    return;
  }
  grid.innerHTML = games.map(g => `
    <a class="card" href="game.html?id=${encodeURIComponent(g.id)}">
      <div class="cover">${g.cover ? `<img src="${g.cover}" alt="" style="width:100%;height:100%;object-fit:cover;">` : escapeHtml(g.title)}</div>
      <div class="body">
        <h3>${escapeHtml(g.title)}</h3>
        <div class="tags">${(g.genres || []).map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('')}</div>
        <div class="stats mono">
          <span>${escapeHtml(g.version || '')}</span>
          <span>${escapeHtml(g.size || '')}</span>
        </div>
      </div>
    </a>
  `).join('');
}

function applyFilters() {
  const q = document.getElementById('search').value.trim().toLowerCase();
  const genre = document.getElementById('genreFilter').value;
  let filtered = allGames;
  if (q) filtered = filtered.filter(g => g.title.toLowerCase().includes(q));
  if (genre) filtered = filtered.filter(g => (g.genres || []).includes(genre));
  render(filtered);
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

document.getElementById('search').addEventListener('input', applyFilters);
document.getElementById('genreFilter').addEventListener('change', applyFilters);

loadGames();
