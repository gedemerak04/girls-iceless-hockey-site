/* Girls Iceless Hockey — site script: data loading, schedule, standings, forms */
{
const C = window.GIHA;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad = n => String(n).padStart(2, '0');
const parseDay = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d); };
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fmtDay = s => parseDay(s).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
const teamTag = t => (C.teams[t] ? `<span class="dot" style="background:${esc(C.teams[t])}"></span>` : '') + esc(t);

/* ---------- menu ---------- */
const menu = $('.menu');
if (menu) menu.addEventListener('click', () => {
  const n = $('.nav'); const open = n.classList.toggle('open');
  menu.setAttribute('aria-expanded', open);
});

/* ---------- CSV ---------- */
function csv(text) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows.filter(r => r.some(x => x.trim()));
  return body.map(r => Object.fromEntries(head.map((h, i) => [h.trim(), (r[i] || '').trim()])));
}
async function sheet(key) {
  const url = C.sheets[key];
  if (!url) return null;
  try { const r = await fetch(url); if (!r.ok) throw 0; return csv(await r.text()); } catch { return null; }
}

/* ---------- sample data (used until the Google Sheet is connected) ---------- */
function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }
const sampleTeams = {
  '1st/2nd': ['Barracuda', 'Wolf Pack', 'Firebirds', 'Road Runners'],
  '3rd/4th': ['Barracuda', 'Wolf Pack', 'Firebirds', 'Road Runners', 'Monsters', 'Phantoms'],
  '5th/6th': ['Barracuda', 'Wolf Pack', 'Firebirds', 'Road Runners', 'Monsters', 'Phantoms'],
  '7th/8th': ['Barracuda', 'Wolf Pack', 'Firebirds', 'Road Runners'],
  'High School': ['Barracuda', 'Wolf Pack']
};
const slots = {
  '1st/2nd': { day: 1, gym: 'Lake Villa Township Hall', times: ['9:00 AM', '10:30 AM'] },
  '3rd/4th': { day: 1, gym: 'Grass Lake School', times: ['12:00 PM', '1:30 PM', '3:00 PM'] },
  '5th/6th': { day: 1, gym: 'Palombi Middle School - Old Gym', times: ['9:00 AM', '10:30 AM', '12:00 PM'] },
  '7th/8th': { day: 1, gym: 'Palombi Middle School - New Gym', times: ['9:00 AM', '10:30 AM'] },
  'High School': { day: 0, gym: 'Lake Villa Township Hall', times: ['7:00 PM'] }
};
function sampleGames() {
  const r = rng(2026), out = [], first = new Date(2026, 8, 11); // Fri Sep 11, 2026
  for (const g of C.grades) {
    const t = sampleTeams[g], n = t.length, s = slots[g];
    for (let w = 0; w < 13; w++) {
      const d = new Date(first); d.setDate(first.getDate() + w * 7 + s.day);
      const rot = [t[0], ...t.slice(1).map((_, i, a) => a[(i + w) % a.length])];
      for (let k = 0; k < n / 2; k++) {
        const [h, a] = w % 2 ? [rot[n - 1 - k], rot[k]] : [rot[k], rot[n - 1 - k]];
        out.push({ Grade: g, Date: ymd(d), Time: s.times[k % s.times.length], Gym: s.gym, Home: h, Away: a, HomeScore: '', AwayScore: '' });
      }
    }
  }
  const asOf = sampleToday();
  for (const x of out) if (parseDay(x.Date) <= asOf) { x.HomeScore = String(Math.floor(r() * 6)); x.AwayScore = String(Math.floor(r() * 6)); }
  return out;
}
const sampleToday = () => new Date(2026, 9, 21); // sample season is shown as of Oct 21, 2026
const sampleDates = [
  { Event: 'Early-bird registration open', Date: '', Notes: `$${C.earlyBirdFee} per player` },
  { Event: 'Try-it clinic for new players', Date: '', Notes: 'August, before the draft' },
  { Event: 'Coaches clinic', Date: '', Notes: 'Mandatory for all coaches' },
  { Event: 'Registration closes', Date: '', Notes: 'About one week before the first game' },
  { Event: 'Team draft', Date: '', Notes: 'Coaches contact families about two weeks before the season' },
  { Event: 'First games', Date: '', Notes: 'Early-to-mid September' },
  { Event: 'Picture day', Date: '', Notes: '' },
  { Event: 'Awards ceremony', Date: '', Notes: 'December' }
];
const sampleAnnouncements = [{ Message: `${C.nextSeason} registration is open. Early-bird price is $${C.earlyBirdFee} per player.`, Start: '', End: '' }];

let DATA;
async function load() {
  if (DATA) return DATA;
  const [games, ann, dates] = await Promise.all([sheet('games'), sheet('announcements'), sheet('dates')]);
  const live = !!games;
  DATA = {
    live,
    today: live ? new Date(new Date().toDateString()) : sampleToday(),
    games: (games || sampleGames()).filter(g => g.Grade && g.Date),
    announcements: ann || sampleAnnouncements,
    dates: dates || sampleDates
  };
  return DATA;
}
const played = g => g.HomeScore !== '' && g.AwayScore !== '';

/* ---------- announcement bar ---------- */
load().then(d => {
  const bar = $('.alert'); if (!bar) return;
  const now = d.live ? new Date() : d.today;
  const a = d.announcements.find(x => (!x.Start || parseDay(x.Start) <= now) && (!x.End || parseDay(x.End) >= now));
  if (a) bar.textContent = a.Message;
});

/* ---------- standings ---------- */
function standings(games, grade) {
  const T = {};
  const get = n => T[n] ||= { team: n, gp: 0, w: 0, l: 0, t: 0, gf: 0, ga: 0 };
  for (const g of games.filter(x => x.Grade === grade)) {
    const h = get(g.Home), a = get(g.Away);
    if (!played(g)) continue;
    const hs = +g.HomeScore, as = +g.AwayScore;
    h.gp++; a.gp++; h.gf += hs; h.ga += as; a.gf += as; a.ga += hs;
    if (hs > as) { h.w++; a.l++; } else if (as > hs) { a.w++; h.l++; } else { h.t++; a.t++; }
  }
  const rows = Object.values(T).map(r => ({ ...r, pts: r.w * 2 + r.t, pct: r.gp ? r.w / r.gp : 0 }));
  // League rules: points, then win %, then fewest goals against, then most goals scored, then coin toss
  rows.sort((a, b) => b.pts - a.pts || b.pct - a.pct || a.ga - b.ga || b.gf - a.gf);
  rows.forEach((r, i) => { const p = rows[i - 1]; r.toss = !!p && p.pts === r.pts && p.pct === r.pct && p.ga === r.ga && p.gf === r.gf; if (r.toss) p.toss = true; });
  return rows;
}
function standingsTable(rows) {
  return `<div class="scroll"><table class="standings"><thead><tr><th>#</th><th>Team</th><th>GP</th><th>W</th><th>L</th><th>T</th><th>PTS</th><th>Win %</th><th>GF</th><th>GA</th></tr></thead><tbody>${
    rows.map((r, i) => `<tr><td>${i + 1}</td><td><strong>${teamTag(r.team)}</strong>${r.toss ? ' <span class="note">tied, coin toss</span>' : ''}</td><td>${r.gp}</td><td>${r.w}</td><td>${r.l}</td><td>${r.t}</td><td><strong>${r.pts}</strong></td><td>${r.pct.toFixed(3).replace(/^0/, '')}</td><td>${r.gf}</td><td>${r.ga}</td></tr>`).join('')
  }</tbody></table></div>`;
}

/* ---------- game card ---------- */
function gameRow(g) {
  const p = played(g), hw = p && +g.HomeScore > +g.AwayScore, aw = p && +g.AwayScore > +g.HomeScore;
  return `<div class="game"><div class="gtime">${esc(g.Time)}<span>${esc(g.Gym)}</span></div>
    <div class="gteams"><div class="${hw ? 'win' : ''}"><span>${teamTag(g.Home)}</span><b>${p ? esc(g.HomeScore) : ''}</b></div>
    <div class="${aw ? 'win' : ''}"><span>${teamTag(g.Away)}</span><b>${p ? esc(g.AwayScore) : ''}</b></div></div>
    <div class="ggrade">${esc(g.Grade)}</div></div>`;
}
function byDate(games) {
  const m = {}; for (const g of games) (m[g.Date] ||= []).push(g);
  return Object.entries(m).sort(([a], [b]) => a < b ? -1 : 1);
}

/* ---------- home page widgets ---------- */
const week = $('#this-week');
if (week) load().then(d => {
  const up = d.games.filter(g => !played(g) && parseDay(g.Date) >= d.today).sort((a, b) => a.Date < b.Date ? -1 : 1);
  const done = d.games.filter(played).sort((a, b) => a.Date > b.Date ? -1 : 1);
  const nextDay = up[0] && parseDay(up[0].Date), end = nextDay && new Date(nextDay.getTime() + 3 * 864e5);
  const soon = nextDay ? up.filter(g => parseDay(g.Date) <= end).slice(0, 6) : [];
  const latest = done.length ? done.filter(g => g.Date >= ymd(new Date(parseDay(done[0].Date).getTime() - 3 * 864e5))).slice(0, 6) : [];
  week.innerHTML = `<div class="grid two">
    <div><h3>Coming up</h3>${soon.length ? soon.map(gameRow).join('') : '<p class="note">The schedule is posted in late August.</p>'}</div>
    <div><h3>Latest results</h3>${latest.length ? latest.map(gameRow).join('') : '<p class="note">No games played yet this season.</p>'}</div></div>
    ${d.live ? '' : '<p class="note">Sample schedule and scores, shown as of Oct 21. Real games appear once the league Google Sheet is connected.</p>'}`;
});
const keyDates = $('#key-dates');
if (keyDates) load().then(d => {
  keyDates.innerHTML = d.dates.map(x => `<li><span class="kd">${x.Date ? esc(fmtDay(x.Date)) : 'Date TBA'}</span><div><strong>${esc(x.Event)}</strong>${x.Notes ? `<br><span class="note">${esc(x.Notes)}</span>` : ''}</div></li>`).join('');
});

/* ---------- schedule page ---------- */
const sched = $('#schedule');
if (sched) load().then(d => {
  let grade = C.grades[0], team = '', show = 'upcoming';
  try { grade = localStorage.getItem('giha-grade') || grade; team = localStorage.getItem('giha-team') || ''; } catch {}
  if (!d.games.some(g => parseDay(g.Date) >= d.today)) show = 'all'; // season over: open on the full season
  const gChips = $('#grade-chips'), tSel = $('#team-select'), vChips = $('#view-chips');
  gChips.innerHTML = C.grades.map(g => `<button class="chip" data-g="${esc(g)}">${esc(g)}</button>`).join('');
  function teamsFor(g) { return [...new Set(d.games.filter(x => x.Grade === g).flatMap(x => [x.Home, x.Away]))].sort(); }
  function draw() {
    $$('.chip', gChips).forEach(b => b.setAttribute('aria-pressed', b.dataset.g === grade));
    $$('.chip', vChips).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === show));
    const ts = teamsFor(grade); if (!ts.includes(team)) team = '';
    tSel.innerHTML = `<option value="">All teams</option>` + ts.map(t => `<option ${t === team ? 'selected' : ''}>${esc(t)}</option>`).join('');
    let gs = d.games.filter(g => g.Grade === grade && (!team || g.Home === team || g.Away === team));
    if (show === 'upcoming') gs = gs.filter(g => parseDay(g.Date) >= d.today);
    if (show === 'results') gs = gs.filter(played).reverse();
    sched.innerHTML = gs.length ? byDate(gs).sort(show === 'results' ? ([a], [b]) => a < b ? 1 : -1 : () => 0)
      .map(([day, list]) => `<div class="day"><h3>${esc(fmtDay(day))}</h3>${list.map(gameRow).join('')}</div>`).join('')
      : '<p class="note">No games to show.</p>';
    $('#cal-btn').disabled = !team;
    $('#cal-hint').textContent = team ? `Adds every ${team} (${grade}) game to your calendar.` : 'Pick your team to add its games to your calendar.';
    try { localStorage.setItem('giha-grade', grade); localStorage.setItem('giha-team', team); } catch {}
  }
  gChips.addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) { grade = b.dataset.g; draw(); } });
  vChips.addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) { show = b.dataset.v; draw(); } });
  tSel.addEventListener('change', () => { team = tSel.value; draw(); });
  $('#cal-btn').addEventListener('click', () => {
    const gs = d.games.filter(g => g.Grade === grade && (g.Home === team || g.Away === team));
    const t24 = s => { const [, h, m, ap] = s.match(/(\d+):(\d+)\s*(AM|PM)/i) || [, 9, 0, 'AM']; let H = +h % 12 + (/pm/i.test(ap) ? 12 : 0); return [H, +m]; };
    const stamp = (day, [H, M]) => `${day.replace(/-/g, '')}T${pad(H)}${pad(M)}00`;
    const ev = gs.map((g, i) => { const [H, M] = t24(g.Time); const endM = H * 60 + M + 90;
      return ['BEGIN:VEVENT', `UID:giha-${grade}-${g.Date}-${i}@girlsicelesshockey.org`, `DTSTAMP:${stamp(ymd(new Date()), [0, 0])}`,
        `DTSTART;TZID=America/Chicago:${stamp(g.Date, [H, M])}`, `DTEND;TZID=America/Chicago:${stamp(g.Date, [Math.floor(endM / 60), endM % 60])}`,
        `SUMMARY:${g.Home} vs ${g.Away} (${grade} iceless hockey)`, `LOCATION:${g.Gym}\\, ${(C.gyms[g.Gym] || '').replace(/,/g, '\\,')}`, 'END:VEVENT'].join('\r\n'); });
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Girls Iceless Hockey//Schedule//EN', ...ev, 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = `${team.replace(/\s/g, '-')}-${grade.replace(/\W/g, '')}.ics`; a.click();
  });
  if (!d.live) $('#sample-note').textContent = 'Sample schedule, shown as of Oct 21. Real games appear once the league Google Sheet is connected.';
  draw();
});

/* ---------- standings page ---------- */
const st = $('#standings');
if (st) load().then(d => {
  const skip = C.noStandings || [];
  st.innerHTML = C.grades.map(g => `<section class="card st-card" id="${g.replace(/\W/g, '').toLowerCase()}"><h2>${esc(g)}</h2>${
    skip.includes(g) ? '<p>High school teams are re-drawn every week, so there are no season standings. See the <a href="schedule.html">schedule</a> for each week\'s game.</p>' : standingsTable(standings(d.games, g))}</section>`).join('');
  if (!d.live) $('#sample-note').textContent = 'Sample standings, shown as of Oct 21. Real standings calculate automatically from the scores in the league Google Sheet.';
});

/* ---------- forms (Netlify Forms when live; confirmation only in preview) ---------- */
const liveHost = /netlify\.app$|girlsicelesshockey\.org$/.test(location.hostname);
for (const f of $$('form[data-netlify]')) {
  f.addEventListener('submit', async e => {
    e.preventDefault();
    if (!f.reportValidity()) return;
    const signed = $('[name=signed_on]', f); if (signed) signed.value = new Date().toISOString();
    const btn = $('button[type=submit]', f); btn.disabled = true;
    if (liveHost) {
      try { await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(f)).toString() }); }
      catch { btn.disabled = false; $('.form-error', f.parentNode)?.removeAttribute('hidden'); return; }
    }
    f.hidden = true;
    const done = document.getElementById(f.dataset.done); if (done) { done.hidden = false; done.scrollIntoView({ block: 'start' }); }
    if (f.name === 'player-registration' && C.paymentLink) setTimeout(() => { location.href = C.paymentLink; }, 2500);
  });
}
$$('[data-fee]').forEach(el => el.textContent = `$${C.earlyBirdFee}`);
$$('[data-today]').forEach(el => el.textContent = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }));
$$('[data-season]').forEach(el => el.textContent = C.nextSeason);
}
