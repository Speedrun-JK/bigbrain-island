const fmt = new Intl.NumberFormat('en-US');
const fmtDate = (d) => {
  const dt = new Date(d + 'T12:00:00');
  return isNaN(dt) ? d : dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Bottom sheet that shows what was tapped. */
export function createCard(data) {
  const el = document.createElement('section');
  el.id = 'card';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-live', 'polite');
  el.innerHTML = `<button class="card-close" aria-label="Close">×</button><div class="card-body"></div>`;
  document.body.appendChild(el);
  const body = el.querySelector('.card-body');
  const api = {};
  const close = () => {
    if (!el.classList.contains('open')) return;
    el.classList.remove('open');
    api.onClose && api.onClose();
  };
  el.querySelector('.card-close').addEventListener('click', close);

  function showBuild(b) {
    const r = b.reel;
    const ig = `https://www.instagram.com/${encodeURIComponent(b.owner)}/`;
    body.innerHTML = `
      <div class="card-meta">
        <span class="chip">Reel #${r.number}</span>
        <span class="muted">${esc(fmtDate(r.date))}</span>
        ${r === data.newestReel ? '<span class="chip chip-new">New</span>' : ''}
        ${r.sample ? '<span class="chip chip-sample">Sample</span>' : ''}
      </div>
      <h2>${esc(b.name)}</h2>
      <p class="card-reel">From the Reel: <strong>${esc(r.title)}</strong></p>
      <div class="card-owner">
        <span class="avatar" aria-hidden="true">${esc(b.owner.slice(0, 1).toUpperCase())}</span>
        <div>
          <div class="muted small">Suggested by</div>
          ${r.sample ? `<strong>@${esc(b.owner)}</strong>` : `<a href="${ig}" target="_blank" rel="noopener">@${esc(b.owner)}</a>`}
        </div>
        <div class="likes" title="Likes on the comment">♥ ${fmt.format(b.likes || 0)}</div>
      </div>
      ${b.winningComment ? `<div class="winner">🏆 Most-liked comment${b.comment ? `<q>${esc(b.comment)}</q>` : ''}</div>` : b.comment ? `<q class="plain">${esc(b.comment)}</q>` : ''}
      ${r.url ? `<a class="btn" href="${esc(r.url)}" target="_blank" rel="noopener">Watch Reel #${r.number}</a>` : ''}
    `;
    el.classList.add('open');
  }

  function showSoon(c) {
    const ig = data.channel.instagram;
    body.innerHTML = `
      <div class="card-meta"><span class="chip chip-soon">Coming soon</span></div>
      <h2>Plot for Reel #${c.reelNumber}</h2>
      <p>This plot is waiting for a build. At the end of every Reel, the <strong>most-liked comment</strong> decides what gets built next, and the build is credited to you.</p>
      ${ig ? `<a class="btn" href="${esc(ig)}" target="_blank" rel="noopener">Comment on the latest Reel</a>` : ''}
    `;
    el.classList.add('open');
  }

  function showHub() {
    body.innerHTML = `
      <div class="card-meta"><span class="chip">Island hub</span></div>
      <h2>The BigBrain Lighthouse</h2>
      <p>Every explainer adds one landmark along the spiral path, so walking out from here is walking through the channel's history. ${data.landmarkCount} landmark${data.landmarkCount === 1 ? '' : 's'} so far.</p>
    `;
    el.classList.add('open');
  }

  return Object.assign(api, { el, showBuild, showSoon, showHub, close, isOpen: () => el.classList.contains('open') });
}
