{
const $ = i => document.getElementById(i), still = matchMedia('(prefers-reduced-motion:reduce)').matches;

// Table 1. Best value per column is bold; order: up, down, all, pelvis, hand, hand rotation, ankle.
const rows = [
  ['SONIC', '×××', '0.0 ± 0.0|6.8 ± 0.7|3.4 ± 0.4|16.0 ± 13.1|16.0 ± 13.0|7.0 ± 1.6|15.8 ± 13.0'],
  ['ScaleBFM', '✓✓×', '0.0 ± 0.0|3.1 ± 1.3|1.6 ± 0.6|5.5 ± 2.2|6.0 ± 2.1|7.8 ± 2.0|5.6 ± 2.3'],
  ['Anchor 1', '✓✓✓', '59.4 ± 3.8|40.6 ± 3.8|50.0 ± 1.9|3.4 ± 2.0|2.9 ± 1.3|3.3 ± 1.3|*3.5 ± 2.0'],
  ['SuperMimic + stairs', '✓✓✓', '48.4 ± 1.3|29.7 ± 1.3|39.1 ± 1.3|2.4 ± 1.2|2.5 ± 1.1|1.8 ± 0.8|3.8 ± 1.4'],
  ['Ours', '✓✓✓', '*97.4 ± 0.7|*87.0 ± 1.5|*92.2 ± 0.6|*2.0 ± 1.5|*1.3 ± 0.9|*1.0 ± 0.4|3.8 ± 2.4'],
];
$('t1').innerHTML = rows.map(([n, c, v]) => `<tr${n == 'Ours' ? ' class="us"' : ''}><td>${n == 'Ours' ? '<b>Ours</b>' : n}</td>`
  + [...c].map(x => `<td>${x}</td>`).join('') + v.split('|').map(x => `<td>${x[0] == '*' ? `<b>${x.slice(1)}</b>` : x}</td>`).join('') + '</tr>').join('');

// Real-robot clips: [start second, instruction] for each operator instruction.
const real = [
  {f: 'stairs', n: 'Stairs and grasp', s: [[0, 'Climb the stairs'], [11.6, 'Grasp the apple']], note: 'The background of this clip has been faded for clarity.'},
  {f: 'door', n: 'Open a door', s: [[0, 'Walk to the button'], [4.8, 'Press the button and open the door'], [12.6, 'Leave through the door']]},
  {f: 'bin', n: 'Bed to bin', s: [[0, 'Walk to the apple'], [3, 'Grasp the apple'], [17, 'Throw the apple into the bin']]},
  {f: 'liv', n: 'Living-room floor', s: [[0, 'Walk to the apple'], [6.6, 'Grasp the apple']]},
  {f: 'lab', n: 'Lab floor', s: [[0, 'Grasp the apple']]},
];
const rv = $('rv'), tabs = document.querySelector('.tabs'), steps = $('steps');
let cur = 0;
tabs.innerHTML = real.map((r, i) => `<button type="button" id="tab-${r.f}" data-i="${i}">${r.n}</button>`).join('');
const mark = () => { const k = real[cur].s.filter(x => rv.currentTime >= x[0] - .05).length - 1; [...steps.children].forEach((b, i) => b.classList.toggle('on', i == k)); };
const show = (i, play) => {
  cur = i; const r = real[i];
  [...tabs.children].forEach((b, k) => b.setAttribute('aria-pressed', k == i));
  rv.poster = `static/img/real_${r.f}.jpg`; rv.src = `static/video/real_${r.f}.mp4`; rv.setAttribute('aria-label', 'Real robot: ' + r.n);
  steps.innerHTML = r.s.map(([t, x]) => `<button type="button" data-t="${t}">“${x}”</button>`).join('');
  $('rnote').textContent = r.note || ''; mark();
  if (play) rv.play().catch(() => {});
};
tabs.onclick = e => { const b = e.target.closest('button'); if (b) show(+b.dataset.i, true); };
steps.onclick = e => { const b = e.target.closest('button'); if (b) { rv.currentTime = +b.dataset.t; rv.play().catch(() => {}); } };
rv.ontimeupdate = rv.onseeked = mark;
show(0);

// Muted clips play only while on screen.
if (still) { $('hero').autoplay = false; $('hero').pause(); $('hero').removeAttribute('src'); $('hero').load(); }
else {
  const seen = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause()), {threshold: .35});
  document.querySelectorAll('[data-auto],#rv').forEach(v => seen.observe(v));
}

// The paper video is hosted on YouTube; the player loads only after a click.
$('yt').onclick = e => {
  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  const a = $('yt'), d = document.createElement('div'), f = document.createElement('iframe');
  d.className = 'yt wide on';
  f.src = `https://www.youtube.com/embed/${a.dataset.id}?autoplay=1&rel=0`;
  f.title = 'POINSOT paper video'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
  f.referrerPolicy = 'strict-origin-when-cross-origin';
  d.append(f); a.replaceWith(d);
};

$('copy').onclick = async () => {
  try { await navigator.clipboard.writeText($('bib').textContent); $('copy').textContent = 'Copied'; }
  catch { getSelection().selectAllChildren($('bib')); $('copy').textContent = 'Press Ctrl+C'; }
  setTimeout(() => $('copy').textContent = 'Copy', 2000);
};
}
