const loginView = document.getElementById('loginView');
const adminView = document.getElementById('adminView');
const logoutLink = document.getElementById('logoutLink');

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str || '';
  return div.innerHTML;
}

async function checkAuth() {
  const res = await fetch('/api/admin/check');
  const data = await res.json();
  if (data.isAdmin) {
    loginView.style.display = 'none';
    adminView.style.display = 'block';
    logoutLink.style.display = 'inline';
    loadList();
  } else {
    loginView.style.display = 'block';
    adminView.style.display = 'none';
    logoutLink.style.display = 'none';
  }
}

document.getElementById('loginBtn').addEventListener('click', async () => {
  const password = document.getElementById('password').value;
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password })
  });
  if (res.ok) {
    document.getElementById('loginError').textContent = '';
    checkAuth();
  } else {
    document.getElementById('loginError').textContent = 'Неверный пароль';
  }
});

logoutLink.addEventListener('click', async (e) => {
  e.preventDefault();
  await fetch('/api/admin/logout', { method: 'POST' });
  checkAuth();
});

async function loadList() {
  const res = await fetch('/api/games');
  const games = await res.json();
  const list = document.getElementById('list');
  if (!games.length) {
    list.innerHTML = '<div class="empty-state">Игр пока нет — добавь первую выше.</div>';
    return;
  }
  list.innerHTML = games.map(g => `
    <div class="admin-list-item">
      <div>
        <div class="title">${escapeHtml(g.title)}</div>
        <div class="mono" style="font-size:12px;color:var(--muted);">${escapeHtml(g.version)} · ${escapeHtml(g.size)}</div>
      </div>
      <div class="actions">
        <button class="btn btn-outline" onclick="editGame('${g.id}')">Изменить</button>
        <button class="btn btn-danger" onclick="deleteGame('${g.id}')">Удалить</button>
      </div>
    </div>
  `).join('');
  window._gamesCache = games;
}

function editGame(id) {
  const g = window._gamesCache.find(x => x.id === id);
  if (!g) return;
  document.getElementById('gameId').value = g.id;
  document.getElementById('title').value = g.title || '';
  document.getElementById('version').value = g.version || '';
  document.getElementById('genres').value = (g.genres || []).join(', ');
  document.getElementById('platform').value = g.platform || '';
  document.getElementById('size').value = g.size || '';
  document.getElementById('cover').value = g.cover || '';
  document.getElementById('directLink').value = g.directLink || '';
  document.getElementById('magnetLink').value = g.magnetLink || '';
  document.getElementById('description').value = g.description || '';
  document.getElementById('saveBtn').textContent = 'Сохранить изменения';
  document.getElementById('cancelEdit').style.display = 'inline-block';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.getElementById('cancelEdit').addEventListener('click', () => {
  document.getElementById('gameForm').reset();
  document.getElementById('gameId').value = '';
  document.getElementById('saveBtn').textContent = 'Сохранить игру';
  document.getElementById('cancelEdit').style.display = 'none';
});

async function deleteGame(id) {
  if (!confirm('Удалить эту игру из каталога?')) return;
  await fetch(`/api/admin/games/${id}`, { method: 'DELETE' });
  loadList();
}

document.getElementById('gameForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('gameId').value;
  const payload = {
    title: document.getElementById('title').value,
    version: document.getElementById('version').value,
    genres: document.getElementById('genres').value,
    platform: document.getElementById('platform').value,
    size: document.getElementById('size').value,
    cover: document.getElementById('cover').value,
    directLink: document.getElementById('directLink').value,
    magnetLink: document.getElementById('magnetLink').value,
    description: document.getElementById('description').value
  };

  const url = id ? `/api/admin/games/${id}` : '/api/admin/games';
  const method = id ? 'PUT' : 'POST';

  await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  document.getElementById('gameForm').reset();
  document.getElementById('gameId').value = '';
  document.getElementById('saveBtn').textContent = 'Сохранить игру';
  document.getElementById('cancelEdit').style.display = 'none';
  loadList();
});

checkAuth();
