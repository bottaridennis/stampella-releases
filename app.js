// Download page: the files come live from the GitHub releases, the notes from devlog.json.
const REPO = 'bottaridennis/stampella-releases';
// versions before this one are not linked here (they stay on GitHub)
const FIRST = '1.29.2';
const newer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return true; };
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const day = d => new Date(d).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' });
const mb = b => Math.round(b / 1048576) + ' MB';

// theme: Windows' choice, or the one picked here
const sun = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
const moon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
function setTheme(t) { document.documentElement.dataset.theme = t; $('theme').innerHTML = t === 'dark' ? sun : moon; }
setTheme(localStorage.getItem('theme') || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'));
$('theme').onclick = () => { const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; localStorage.setItem('theme', t); setTheme(t); };

const pick = (r, re) => r.assets.find(a => re.test(a.name));
const setupOf = r => pick(r, /setup.*\.exe$/i), portableOf = r => pick(r, /portable.*\.exe$/i);

let notes = [];
function renderLog(all) {
  const shown = all ? notes : notes.slice(0, 6);
  $('devlog').innerHTML = shown.map((n, i) => `<div class="entry"><div><div class="v">${esc(n.version)}${i === 0 ? '<span class="chip">ultima</span>' : ''}</div><div class="d">${day(n.date)}</div></div>
    <div><h3>${esc(n.title)}</h3><ul>${n.notes.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div>`).join('')
    + (!all && notes.length > shown.length ? `<div class="more"><button class="btn sm" id="more">Mostra tutte le ${notes.length} versioni</button></div>` : '');
  $('more')?.addEventListener('click', () => renderLog(true));
}
fetch('devlog.json', { cache: 'no-cache' }).then(r => r.json()).then(d => { notes = d; renderLog(false); }).catch(() => { $('devlog').innerHTML = '<p class="faint">Devlog non disponibile.</p>'; });

fetch(`https://api.github.com/repos/${REPO}/releases?per_page=100`).then(r => { if (!r.ok) throw new Error(); return r.json(); }).then(list => {
  list = list.filter(r => !r.draft && !r.prerelease && setupOf(r) && newer(r.tag_name.replace(/^v/, ''), FIRST));
  const last = list[0];
  if (last) {
    const s = setupOf(last), p = portableOf(last);
    $('dl-setup').href = s.browser_download_url;
    $('dl-setup').textContent = `Scarica Pistakio ${last.name || last.tag_name.slice(1)}`;
    if (p) $('dl-portable').href = p.browser_download_url;
    $('latest-info').textContent = `Versione ${last.name || last.tag_name.slice(1)} · ${day(last.published_at)} · installer ${mb(s.size)}`;
  }
  $('versions').innerHTML = list.map(r => {
    const s = setupOf(r), p = portableOf(r);
    return `<tr><td><b>${esc(r.name || r.tag_name)}</b></td><td class="faint">${day(r.published_at)}</td>
      <td><a href="${esc(s.browser_download_url)}">${esc(s.name)}</a> <span class="faint">${mb(s.size)}</span></td>
      <td>${p ? `<a href="${esc(p.browser_download_url)}">Portatile</a> <span class="faint">${mb(p.size)}</span>` : '—'}</td></tr>`;
  }).join('');
}).catch(() => {
  $('versions').innerHTML = `<tr><td colspan="4">Elenco non disponibile adesso: trovi tutte le versioni su <a href="https://github.com/${REPO}/releases">GitHub</a>.</td></tr>`;
});
