function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str || '';
  return div.innerHTML;
}

async function loadGame() {
  const id = new URLSearchParams(location.search).get('id');
  const content = document.getElementById('content');
  if (!id) { content.innerHTML = '<div class="empty-state">Игра не указана.</div>'; return; }

  const res = await fetch(`/api/games/${encodeURIComponent(id)}`);
  if (!res.ok) { content.innerHTML = '<div class="empty-state">Игра не найдена.</div>'; return; }
  const g = await res.json();
  document.title = g.title + ' — Game Vault';

  content.innerHTML = `
    <div class="game-hero">
      <div class="cover-lg">${g.cover ? `<img src="${g.cover}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:10px;">` : escapeHtml(g.title)}</div>
      <div class="info">
        <h1>${escapeHtml(g.title)}</h1>
        <div class="tags">${(g.genres || []).map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('')}</div>
        <p class="desc">${escapeHtml(g.description)}</p>
        <dl class="meta-table mono">
          <dt>Версия</dt><dd>${escapeHtml(g.version || '—')}</dd>
          <dt>Размер</dt><dd>${escapeHtml(g.size || '—')}</dd>
          <dt>Платформа</dt><dd>${escapeHtml(g.platform || '—')}</dd>
        </dl>
        <div class="download-row">
          ${g.directLink ? `<a class="btn btn-primary" href="${g.directLink}" target="_blank" rel="noopener">Скачать файл</a>` : ''}
          ${g.magnetLink ? `<a class="btn btn-outline" href="${g.magnetLink}">Открыть magnet-ссылку</a>` : ''}
          ${(!g.directLink && !g.magnetLink) ? `<span style="color:var(--muted);font-size:14px;">Ссылки пока не добавлены</span>` : ''}
        </div>
      </div>
    </div>
  `;
}

loadGame();
