'use strict';
/* The Insider House v6 */
/* ============ helpers ============ */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => (s ?? '').toString().replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const api = async (p, o) => { if (window.staticApi) return window.staticApi(p, o); const r = await fetch(p, o); if (!r.ok) throw new Error(r.status); return r.json(); };
const D = d => new Date(d + 'T12:00:00Z');
const todayISO = () => new Date().toLocaleDateString('en-CA', {timeZone: 'America/New_York'});
const daysAgoISO = n => { const d = D(todayISO()); d.setUTCDate(d.getUTCDate() - n); return d.toISOString().slice(0, 10); };
const yr = new Date().getUTCFullYear();
const fmtD = d => d ? D(d).toLocaleDateString('en-US', {month: 'short', day: 'numeric', year: D(d).getUTCFullYear() === yr ? undefined : 'numeric', timeZone: 'UTC'}) : '—';
const fmtDY = d => d ? D(d).toLocaleDateString('en-US', {month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC'}) : '—';
const fmtUK = iso => new Intl.DateTimeFormat('en-GB', {timeZone: 'Europe/London', hour: '2-digit', minute: '2-digit', timeZoneName: 'short'}).format(new Date(iso));
const fmtUKlong = iso => new Intl.DateTimeFormat('en-GB', {timeZone: 'Europe/London', weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZoneName: 'short'}).format(new Date(iso));
const dayDiff = (a, b) => Math.round((D(b) - D(a)) / 864e5);
function ago(d) {
  if (!d) return '';
  const n = dayDiff(d, todayISO());
  if (n <= 0) return 'Today';
  if (n === 1) return 'Yesterday';
  if (n < 7) return `${n}d ago`;
  if (n < 60) return `${Math.round(n / 7)}w ago`;
  if (n < 730) return `${Math.round(n / 30.4)}mo ago`;
  return `${Math.round(n / 365)}y ago`;
}
const money = n => n == null ? '—' : Math.abs(n) >= 1e9 ? '$' + (n / 1e9).toFixed(2) + 'B' : Math.abs(n) >= 1e6 ? '$' + (n / 1e6).toFixed(Math.abs(n) >= 1e7 ? 1 : 2) + 'M' : Math.abs(n) >= 1e3 ? '$' + Math.round(n / 1e3) + 'K' : '$' + Math.round(n);
const usd = (n, dp = 2) => n == null ? '—' : (n < 0 ? '-' : '') + '$' + Math.abs(n).toLocaleString('en-US', {minimumFractionDigits: dp, maximumFractionDigits: dp});
const usd0 = n => usd(n, 0);
const sgnUsd = n => (n >= 0 ? '+' : '-') + usd(Math.abs(n), Math.abs(n) >= 1e5 ? 0 : 2);
const pct = (p, dp = 2) => p == null ? '—' : `${p >= 0 ? '' : '-'}${Math.abs(p).toLocaleString('en-US', {minimumFractionDigits: dp, maximumFractionDigits: dp})}%`;
const num = n => n == null ? '—' : n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'K' : Math.round(n).toLocaleString('en-US');
const amtShort = t => window.SET && SET.amt === 'mid' && t.amount_low ? '~' + money(mid(t)) : t.amount_low && t.amount_high ? `${money(t.amount_low)}–${money(t.amount_high)}` : t.amount_low ? `${money(t.amount_low - 1)}+` : (t.amount || '—');
const mid = t => t.amount_low ? (t.amount_low + (t.amount_high || t.amount_low)) / 2 : null;
const PARTY = {D: 'Democrat', R: 'Republican', I: 'Independent'};
const PHOTO = {'Donald J. Trump': 'static/img/trump.jpg'};
const ROLE = {'Donald J. Trump': 'President'};
const I = {
  up: '<svg viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
  dn: '<svg viewBox="0 0 24 24"><path d="M12 5v14M19 12l-7 7-7-7"/></svg>',
  swap: '<svg viewBox="0 0 24 24"><path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M19 12H5M11 18l-6-6 6-6"/></svg>',
  bell: '<svg viewBox="0 0 24 24"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
  share: '<svg viewBox="0 0 24 24"><path d="M12 3v13M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>',
  chevd: '<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>',
  clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
  doc: '<svg viewBox="0 0 24 24"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>',
  bank: '<svg viewBox="0 0 24 24"><path d="M3 10h18L12 4zM5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/></svg>',
  bond: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 9h6M7 13h10M7 16h4"/></svg>',
  cap: '<svg viewBox="0 0 24 24"><path d="M12 3v2M9.5 7.5a2.5 2.5 0 0 1 5 0V9h-5zM4 11h16L12 9zM6 11v7M10 11v7M14 11v7M18 11v7M3 21h18M4 18.5h16"/></svg>',
  copy: '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></svg>',
  ext: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
  pie: '<svg viewBox="0 0 24 24"><path d="M21 12A9 9 0 1 1 12 3v9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/></svg>',
};
const isWide = () => matchMedia('(min-width:861px)').matches;
function toast(msg) { if (window.InsiderGlass) { window.InsiderGlass.toast(msg); return; } const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => t.hidden = true, 2600); }
const store = {get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, set: (k, v) => localStorage.setItem(k, JSON.stringify(v))};
const STAR = on => `<svg viewBox="0 0 24 24" width="22" height="22" style="fill:${on ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3.5l2.6 5.3 5.9.9-4.25 4.1 1 5.85L12 16.9l-5.25 2.75 1-5.85L3.5 9.7l5.9-.9z"/></svg>`;

/* new since last visit */
const prevVisit = localStorage.getItem('lastVisit') || new Date(Date.now() - 24 * 3600e3).toISOString();
setTimeout(() => localStorage.setItem('lastVisit', new Date().toISOString()), 4000);
const isNew = t => t.first_seen && t.first_seen > prevVisit;

/* theme */
/* ============ settings (saved on this device) ============ */
const SET_DEF = {mode: 'system', accent: 'red', custom: '#2563eb', ts: 'm', rm: false, hide: [], range: '90', chamber: '', party: '', noEtf: false, amt: 'range'};
const ACCENTS = {red: ['Red', '#b3121b', '#ff4a55'], blue: ['Blue', '#1d4ed8', '#5b8cff'], green: ['Green', '#15803d', '#3ccf7a'], purple: ['Purple', '#6d28d9', '#a78bfa'],
  orange: ['Orange', '#c2410c', '#ff8a3d'], teal: ['Teal', '#0f766e', '#2dd4bf'], pink: ['Pink', '#be185d', '#f472b6'], gold: ['Gold', '#a16207', '#e3b341'], mono: ['Mono', '#121210', '#ecebe6']};
window.SET = {...SET_DEF, ...(() => { try { return JSON.parse(localStorage.getItem('set1')) || {}; } catch (e) { return {}; } })()};
if (!localStorage.getItem('set1') && localStorage.getItem('theme5')) SET.mode = localStorage.getItem('theme5');  // keep the old dark/light choice
const sysDark = matchMedia('(prefers-color-scheme: dark)');
function accentCss() {
  if (SET.accent === 'red') return '';
  let lt, dk;
  if (SET.accent === 'custom') { lt = SET.custom; dk = `color-mix(in srgb,${SET.custom} 78%,white)`; } else [, lt, dk] = ACCENTS[SET.accent] || ACCENTS.red;
  const v = (c, ui, a) => `--brand:${c};--brand-ink:${c};--brand-ui:${ui};--brand-soft:color-mix(in srgb,${c} ${a[0]}%,transparent);--brand-ring:color-mix(in srgb,${c} ${a[1]}%,transparent);--brand-glow:color-mix(in srgb,${c} ${a[2]}%,transparent);`;
  return `:root{${v(lt, lt, [7, 35, 10])}--mark-r:${SET.accent === 'mono' ? '#ecebe6' : dk};}[data-theme=dark]{${v(dk, SET.accent === 'mono' ? dk : `color-mix(in srgb,${dk} 80%,black)`, [10, 45, 14])}}`;
}
function applySettings(save = true) {
  if (save) localStorage.setItem('set1', JSON.stringify(SET));
  const d = document.documentElement;
  const t = SET.mode === 'light' || SET.mode === 'dark' ? SET.mode : sysDark.matches ? 'dark' : 'light';
  d.dataset.theme = t; localStorage.setItem('theme5', t);
  $('meta[name=theme-color]').content = d.classList.contains('boot-on') ? '#000000' : (t === 'dark' ? '#0a0a0a' : '#fafaf8');
  if (SET.ts !== 'm') d.dataset.ts = SET.ts; else delete d.dataset.ts;
  if (SET.rm) d.dataset.rm = '1'; else delete d.dataset.rm;
  if (SET.hide.length) d.dataset.hide = SET.hide.join(' '); else delete d.dataset.hide;
  const css = accentCss(); localStorage.setItem('accentCss', css);
  let st = $('#accentCss'); if (!st) { st = document.createElement('style'); st.id = 'accentCss'; document.head.appendChild(st); }
  st.textContent = css;
  if (typeof dockPlace === 'function' && DK.blob) setTimeout(() => dockPlace(true), 0);
}
sysDark.addEventListener('change', () => SET.mode === 'system' && applySettings(false));
$('#themeBtn').onclick = () => { SET.mode = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; applySettings(); if (route.cur === 'alerts') renderAlerts(); };

/* ============ building blocks ============ */
const initials = n => {
  const w = (n || '?').replace(/\b(Hon|Dr|Mr|Mrs|Ms|Jr|Sr|II|III|IV)\b\.?/g, '').replace(/,/g, '').trim().split(/\s+/).filter(Boolean);
  if (!w.length) return '?';
  // Form 4 names often arrive as "COOK TIMOTHY D" (LAST FIRST M)
  if ((n || '') === (n || '').toUpperCase() && w.length >= 2) return (w[1][0] + w[0][0]).toUpperCase();
  return (w[0][0] + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase();
};
const PHOTOS = window.PHOTOS || {};
const CONGRESS_PHOTOS = window.CONGRESS_PHOTOS || {};
const INSIDER_PHOTOS = window.INSIDER_PHOTOS || {};
const INSIDER_COMPANY = window.INSIDER_COMPANY || {};
const COMPANY_LOGOS = window.COMPANY_LOGOS || {};
const FUND_LOGOS = window.FUND_LOGOS || {};
const isLogoURL = u => /\/(?:funds|companies)\//.test(u || '') || /\.png$/i.test(u || '');
function photoURL(name, bio, big) {
  if (PHOTO[name]) return PHOTO[name];
  if (PHOTOS[name]) return PHOTOS[name] + (big ? '.jpg' : '-s.jpg');
  if (INSIDER_PHOTOS[name]) return INSIDER_PHOTOS[name] + (big ? '.jpg' : '-s.jpg');
  if (bio && CONGRESS_PHOTOS[bio]) return `static/img/congress/${bio}${big ? '' : '-s'}.jpg`;
  if (FUND_LOGOS[name]) return FUND_LOGOS[name];
  const t = INSIDER_COMPANY[name];
  if (t && COMPANY_LOGOS[t]) return COMPANY_LOGOS[t];
  return null;
}
function avatar(name, bio, cls = '') {
  const ph = `<span class="av ${cls}">${esc(initials(name))}</span>`;
  const u = photoURL(name, bio);
  if (!u) return ph;
  const extra = isLogoURL(u) ? ' logoish' : '';
  return `<img class="av ${cls}${extra}" loading="lazy" alt="${esc(name || '')}" src="${esc(u)}" data-ph="${esc(ph)}" onerror="this.outerHTML=this.dataset.ph">`;
}
function portrait(name, bio, cls = '') {
  const u = photoURL(name, bio, true);
  const ini = `<span class="ini">${esc(initials(name))}</span>`;
  if (!u) return ini;
  const extra = isLogoURL(u) ? ' logoish' : '';
  return `<img class="${cls}${extra}" loading="lazy" alt="${esc(name || '')}" src="${esc(u)}" onerror="this.outerHTML='${esc(ini).replace(/'/g, '&#39;')}'">`;
}
/* logos: cached file (static/logos, see logos.js) > parqet > FMP > fund issuer by name > glyph or letters */
const LOGOS = window.LOGOS || {}, ISS = window.ISSUER_LOGOS || {};
const HOLDING_LOGOS = window.HOLDING_LOGOS || {};
const localHoldingLogo = (ticker, name) => HOLDING_LOGOS[ticker] || (ticker && COMPANY_LOGOS[ticker]) || (name && (HOLDING_LOGOS[name] || HOLDING_LOGOS[String(name).toUpperCase()])) || null;
const ISSUER_RE = [[/\bishares\b/i, 'ishares'], [/blackrock/i, 'blackrock'], [/vanguard/i, 'vanguard'], [/\bspdr\b|state street|select sector/i, 'ssga'],
  [/invesco|oppenheimer|powershares/i, 'invesco'], [/schwab/i, 'schwab'], [/fidelity/i, 'fidelity'], [/pimco/i, 'pimco'], [/goldman/i, 'goldman'],
  [/american funds|capital group/i, 'capitalgroup'], [/j\.?\s?p\.?\s?morgan|jpmorgan/i, 'jpmorgan'], [/franklin|templeton/i, 'franklin'], [/t\.?\s?rowe/i, 'troweprice'],
  [/\bmfs\b|massachusetts investors/i, 'mfs'], [/vaneck/i, 'vaneck'], [/\bark\b/i, 'ark'], [/wisdomtree/i, 'wisdomtree'], [/first trust/i, 'firsttrust'],
  [/proshares/i, 'proshares'], [/direxion/i, 'direxion'], [/global x/i, 'globalx'], [/lord abbett/i, 'lordabbett'], [/doubleline/i, 'doubleline'],
  [/blackstone/i, 'blackstone'], [/dimensional|\bdfa\b/i, 'dimensional'], [/yieldmax/i, 'yieldmax'], [/oakmark/i, 'oakmark'], [/eventide/i, 'eventide'],
  [/westwood/i, 'westwood'], [/neuberger/i, 'neuberger'], [/janus/i, 'janus'], [/morgan stanley/i, 'morganstanley'], [/american century|avantis/i, 'americancentury'],
  [/dodge\s*&?\s*cox/i, 'dodgecox'], [/baron/i, 'baron'], [/edgewood/i, 'edgewood'], [/fuller\s*&?\s*thaler/i, 'fullerthaler'], [/icapital/i, 'icapital'], [/nuveen/i, 'nuveen'], [/causeway/i, 'causeway'],
  [/^fs\s+(specialty|credit|energy|kkr|multi)/i, 'fs'], [/^column\s/i, 'column']];
const FUNDISH = /\b(fund|funds|portfolio|trust|etf|shares class|class [a-z0-9-]+ shares|money market)\b/i;
const issuerLogo = n => { if (!n) return null; for (const [re, k] of ISSUER_RE) if (re.test(n) && ISS[k]) return 'static/logos/' + ISS[k]; return null; };
const isTreasury = (kind, n) => /treasur|t-?bills?\b|\bu\.?s\.? (govt?|government)\b/i.test(n || '');
function glyph(kind, name, cls) {
  const n = name || '';
  if (isTreasury(kind, n)) return `<span class="logo ph gl tr ${cls}" title="US Treasury">${I.cap}</span>`;
  if (kind === 'BOND' || kind === 'GS' || /\bbonds?\b|notes? due|municipal|\brev(enue)?\b|\bgo\b|% due/i.test(n)) return `<span class="logo ph gl bd ${cls}" title="Bond">${I.bond}</span>`;
  if (['EF', 'MF', 'OT', 'HN', 'AB', 'OI', 'PS'].includes(kind) || FUNDISH.test(n)) return `<span class="logo ph gl fd ${cls}" title="Fund">${I.pie}</span>`;
  return `<span class="logo ph gl ${cls}">${I.doc}</span>`;
}
function logo(ticker, kind, cls = '', name = '') {
  const local = localHoldingLogo(ticker, name);
  if (local) {
    const letters = esc((ticker && ticker !== '--' ? ticker : (name || '?')).replace(/[$].*$/, '').slice(0, 4));
    const fb = `<span class="logo ph ${cls}">${letters}</span>`;
    return `<span class="logo ${cls}"><img loading="lazy" alt="" src="${esc(local)}" data-ph="${esc(fb)}" onerror="this.parentNode.outerHTML=this.dataset.ph"></span>`;
  }
  if (!ticker || ticker === '--') return glyph(kind, name, cls);
  const fb = ['EF', 'MF', 'OT', 'HN', 'AB'].includes(kind) || FUNDISH.test(name || '') ? glyph(kind, name, cls) : `<span class="logo ph ${cls}">${esc(ticker.replace(/[$].*$/, '').slice(0, 4))}</span>`;
  if (LOGOS[ticker]) return `<span class="logo ${cls}"><img loading="lazy" alt="" src="static/logos/${esc(LOGOS[ticker])}" data-ph="${esc(fb)}" onerror="this.parentNode.outerHTML=this.dataset.ph"></span>`;
  const t = encodeURIComponent(ticker.replace('.', '-'));
  const alts = [`https://financialmodelingprep.com/image-stock/${t}.png`, issuerLogo(name)].filter(Boolean).join('|');
  return `<span class="logo ${cls}"><img loading="lazy" alt="" src="https://assets.parqet.com/logos/symbol/${t}?format=png" data-alt="${esc(alts)}" data-ph="${esc(fb)}" onerror="var a=(this.dataset.alt||'').split('|').filter(Boolean);if(a.length){this.src=a.shift();this.dataset.alt=a.join('|')}else{this.parentNode.outerHTML=this.dataset.ph}"></span>`;
}
const cleanAsset = t => (t.asset || '').replace(/\s*\[[A-Z]{2}\]\s*$/, '').replace(/\s*\(([A-Z0-9.\-\/$]{1,10})\)\s*$/, '').replace(/\s+-\s+/g, ' – ').replace(/\s+/g, ' ').trim();
const assetName = t => t.company || cleanAsset(t);
function loc(p) {
  if (p.chamber === 'Executive') return ROLE[p.politician] || p.district || 'Executive';
  if (p.chamber === 'Insider') return p.district || p.state || 'Corporate insider';
  if (p.chamber === 'Institution') return p.district || 'Institutional 13F';
  if (p.chamber === 'House' && p.district) {
    const m = p.district.match(/^([A-Z]{2})0*(\d+)$/);
    if (m) return m[2] === '0' ? `${m[1]}-AL` : `${m[1]}-${m[2]}`;
  }
  return p.state || '';
}
const chamberLbl = c => ({Executive: 'White House', Insider: 'Insiders', Institution: 'Funds'})[c] || c;
const isPol = p => !p || !p.chamber || p.chamber === 'House' || p.chamber === 'Senate' || p.chamber === 'Executive';
const metaShort = p => {
  if (p.chamber === 'Insider' || p.chamber === 'Institution') return `${chamberLbl(p.chamber)} · ${loc(p)}`;
  return `${p.party || '?'} · ${loc(p)}${p.chamber !== 'Executive' ? ' · ' + p.chamber : ''}`;
};
function sideTag(t) {
  if (/^13F /i.test(t.tx_type || '') || t.source === 'sec_13f') return `<span class="side other">${I.swap}${esc(t.tx_type || '13F change')}</span>`;
  if (t.side === 'buy') return `<span class="side buy">${I.up}Buy</span>`;
  if (t.side === 'sell') return `<span class="side sell">${I.dn}${/partial/i.test(t.tx_type || '') ? 'Partial sell' : 'Sell'}</span>`;
  return `<span class="side other">${I.swap}${esc(t.tx_type || 'Other')}</span>`;
}
const lagTag = t => {
  if (t.source === 'sec_13f' || t.chamber === 'Institution') {
    return `<span class="lag" title="Form 13F is a quarterly snapshot, filed up to 45 days after quarter-end. This is an inferred change, not a disclosed trade.">13F snapshot</span>`;
  }
  if (t.source === 'sec_form4') {
    return t.lag_days == null || t.lag_days < 0 ? '' : `<span class="lag" title="Form 4 is due within two business days of the trade">${t.lag_days === 0 ? 'same day' : t.lag_days + 'd lag'}</span>`;
  }
  return t.lag_days == null || t.lag_days < 0 ? '' : `<span class="lag${t.lag_days > 45 ? ' late' : ''}" title="Days between the trade and its public disclosure">${t.lag_days === 0 ? 'same day' : t.lag_days + 'd lag'}</span>`;
};
const chgTxt = p => p == null ? '' : `<span class="${p >= 0 ? 'up' : 'dn'}">${p >= 0 ? '▲' : '▼'} ${Math.abs(p).toFixed(1)}%</span>`;

/* Trade row, styled like Insiderwave's "Trades in this update" list */
/* ---- committee context (committees.py): "possible overlap" between a member's current committees and the stock's sector ---- */
let CTX = store.get('ctx', null);
function overlap(t) {
  if (!CTX || !t || !t.bioguide || !t.ticker || (t.tx_date || '') < CTX.since) return null;
  const cs = CTX.m[t.bioguide], tk = CTX.t[(t.ticker || '').toUpperCase()];
  if (!cs || !tk) return null;
  const tags = tk.slice(1), hit = cs.map(k => { const lead = k.endsWith('*'), id = k.replace('*', ''), c = CTX.c[id]; const m = c && c.tags.filter(x => tags.includes(x)); return m && m.length ? {id, lead, n: c.n, tags: m} : null; }).filter(Boolean);
  return hit.length ? {industry: tk[0], hit} : null;
}
const ovKey = t => `${t.bioguide}|${(t.ticker || '').toUpperCase()}|${t.tx_date || ''}|${t.politician}`;
const ovTag = t => CTX ? (overlap(t) ? `<span class="ovtag" data-ov="${esc(ovKey(t))}" title="Possible committee overlap">Possible overlap</span>` : '') : `<span class="ovslot" data-ovk="${esc(ovKey(t))}"></span>`;
const ovFromKey = k => { const [bioguide, ticker, tx_date, politician] = k.split('|'); return {bioguide, ticker, tx_date, politician}; };
function ovExplain(t, o) {
  const L = CTX.labels;
  return `<div class="ovx"><div class="ovx-h"><span class="ovtag">Possible overlap</span></div>
    ${o.hit.map(h => `<p><b>${esc(t.politician)}</b> ${h.lead ? 'is a leader (chair or ranking member) of' : 'sits on'} the <b>${esc(h.n)}</b>, which oversees ${h.tags.map(x => esc(L[x] || x)).join(' and ')}.</p>`).join('')}
    <p><b>${esc(t.ticker)}</b> is classed as <b>${esc(o.industry)}</b> by Yahoo Finance.</p>
    <p class="mute">This only means the committee's area and the company's sector line up. It is not evidence of wrongdoing or of inside information. Committee seats are current assignments from the congress-legislators project, so they are only matched to trades made since ${fmtDY(CTX.since)}; seats can change during a Congress. Broad committees (Appropriations, Ways and Means, Finance, Budget) are not counted.</p></div>`;
}
function openOverlap(k) { const t = ovFromKey(k), o = overlap(t); if (!o) return; openSheet(`<div class="td-head">${logo(t.ticker)}<div style="min-width:0"><h2>${esc(t.ticker)}</h2><div class="an">Committee context</div></div></div>${ovExplain(t, o)}`); }
async function loadCtx() {
  try { const d = await api('/api/context'); CTX = d; try { store.set('ctx', d); } catch (e) {} } catch (e) { return; }
  $$('.ovslot').forEach(el => { const t = ovFromKey(el.dataset.ovk); el.outerHTML = overlap(t) ? `<span class="ovtag" data-ov="${esc(el.dataset.ovk)}" title="Possible committee overlap">Possible overlap</span>` : ''; });
}
/* earnings (earnings.py): tag trades made 1-14 days before the company reported */
const EARN = {m: {}};
EARN.p = api('/api/earnings').then(d => { EARN.m = d || {}; }).catch(() => {});
function earnAfter(tk, from, max = 14) {
  const ds = EARN.m[(tk || '').toUpperCase().replace('-', '.')]; if (!ds || !from) return null;
  for (const d of ds) { const n = dayDiff(from, d); if (n > 0 && n <= max) return {d, n}; if (n > max) break; }
  return null;
}
function earnTag(t) {
  if (!t.ticker || (t.side !== 'buy' && t.side !== 'sell')) return '';
  const e = earnAfter(t.ticker, t.tx_date); if (!e) return '';
  return `<span class="lag atag etag" title="${esc(t.ticker)} reported earnings on ${fmtDY(e.d)}, ${e.n} day${e.n === 1 ? '' : 's'} after this trade">Earnings in ${e.n}d</span>`;
}
function tradeRow(t, showWho = true) {
  const sh = t.est_price && t.amount_low ? mid(t) / t.est_price : null;
  const title = t.ticker || cleanAsset(t) || 'Undisclosed asset';
  const sub = t.ticker ? esc(assetName(t)) : esc(t.asset_type === 'BOND' ? 'Bond · no market price' : 'Not exchange-listed');
  const px = t.est_price != null ? `<span class="px">${usd(t.est_price)}${sh ? ` · ~${num(sh)} sh` : ''}</span>` : '';
  const whoMeta = (t.chamber === 'Insider' || t.chamber === 'Institution') ? loc(t) : `${t.party || ''}${t.party ? '-' : ''}${loc(t)}`;
  const who = `<span class="who-mini">${avatar(t.politician, t.bioguide, 'round')}<span class="wn">${esc(t.politician)}</span><span class="pl">${esc(whoMeta)}</span></span>`;
  const f4tag = t.source === 'sec_form4' ? '<span class="lag atag" title="SEC Form 4 open-market transaction">Form 4</span>' : '';
  const f13tag = (t.source === 'sec_13f' || /^13F /i.test(t.tx_type || '')) ? '<span class="lag atag" title="Inferred from a delayed 13F holdings snapshot, not a disclosed trade">Inferred</span>' : '';
  return `<button class="trow" data-trade="${esc(t.uid)}">
    ${logo(t.ticker, t.asset_type, '', assetName(t) || t.asset || title)}
    <div class="mid">
      <div class="l1"><span class="tk">${esc(title)}</span>${sideTag(t)}${earnTag(t)}${isNew(t) ? '<span class="newtag">New</span>' : ''}${/^From the OGE 278e/.test(t.description || '') ? '<span class="lag atag" title="From an annual OGE 278e financial disclosure report">278e</span>' : ''}${f4tag}${f13tag}${ovTag(t)}</div>
      <div class="l2">${showWho ? who : `<span class="an">${sub}</span>`}</div>
    </div>
    <div class="r">
      <div class="amt">${amtShort(t)}</div>
      ${t.pct_since != null ? `<div class="pc" title="Price move from the trade-date close to the latest close">${chgTxt(t.pct_since)}</div>` : t.owner && t.owner !== 'Self' ? `<div class="sh">${esc(t.owner)}</div>` : ''}
    </div>
    <div class="l3"><span class="dates" title="Trade date → disclosure date">${fmtD(t.tx_date)} → ${fmtD(t.disclosure_date)}</span>${lagTag(t)}${px}<span class="ago">${ago(t.disclosure_date).replace("Yesterday", "1d ago")}</span></div>
  </button>`;
}
const skRows = n => Array(n).fill('<div class="sk-row" aria-hidden="true"><i class="sk-av"></i><span class="sk-l"><i></i><i></i><i></i></span><i class="sk-r"></i></div>').join('');
const skNews = n => Array(n).fill('<div class="sk-row sk-news" aria-hidden="true"><i class="sk-t"></i><span class="sk-l"><i></i><i></i></span></div>').join('');
const empty = (a, b) => `<div class="empty"><b>${a}</b>${b}</div>`;

/* ============ charts ============ */
function smoothPath(pts) {
  if (pts.length < 2) return '';
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const p0 = pts[i - 2] || pts[i - 1], p1 = pts[i - 1], p2 = pts[i], p3 = pts[i + 1] || p2;
    const t = 0.18;
    const c1 = [p1[0] + (p2[0] - p0[0]) * t, p1[1] + (p2[1] - p0[1]) * t];
    const c2 = [p2[0] - (p3[0] - p1[0]) * t, p2[1] - (p3[1] - p1[1]) * t];
    d += `C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}
function sparkSVG(vals, up) {
  if (!vals || vals.length < 2) return '';
  const W = 300, H = 62, mn = Math.min(...vals), mx = Math.max(...vals), r = mx - mn || 1;
  const pts = vals.map((v, i) => [i / (vals.length - 1) * W, H - 6 - (v - mn) / r * (H - 14)]);
  const col = up ? 'var(--up-l)' : 'var(--dn)';
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><path d="${smoothPath(pts)}" stroke="${col}" stroke-width="1.8" fill="none" vector-effect="non-scaling-stroke"/></svg>`;
}

/* ============ routing ============ */
let baseView = 'home', statusData = null, lastSeen = null;
const VIEWS = ['home', 'trades', 'people', 'news', 'alerts', 'pol', 'mb', 'stock', 'un', 'und', 'gm', 'rc'];
function showView(v) {
  const prevV = VIEWS.find(x => !$('#v-' + x).hidden);
  VIEWS.forEach(x => { $('#v-' + x).hidden = x !== v; });
  if (prevV && prevV !== v) { const nv = $('#v-' + v); nv.classList.remove('v-in'); void nv.offsetWidth; nv.classList.add('v-in'); }
  tabsInd();
  document.body.classList.toggle('on-pol', v === 'pol');
  const nav = v === 'pol' || v === 'stock' || v === 'rc' ? null : v === 'mb' || v === 'gm' ? 'home' : v;
  $$('#tabs a, #dock a').forEach(a => a.classList.toggle('on', a.dataset.v === nav));
  dockSync(nav);
}
function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  if (h.startsWith('x=')) { openTrade(h.slice(2)); return; }
  if (h.startsWith('m=')) { history.replaceState(null, '', '#p=' + encodeURIComponent(h.slice(2))); route.after = 'mirror'; }
  if (h.startsWith('f=')) { history.replaceState(null, '', '#p=' + encodeURIComponent(h.slice(2))); route.after = 'follow'; }
  const h2 = decodeURIComponent(location.hash.slice(1));
  if (h2 !== h) return route();
  closeSheet(false);
  let v = 'home';
  const CAT_HASH = {insiders:'Insider', funds:'Institution', 'trades:House':'House', 'trades:Senate':'Senate', 'trades:Executive':'Executive', 'trades:President':'Executive', 'trades:Insider':'Insider', 'trades:Insiders':'Insider', 'trades:Institution':'Institution', 'trades:Funds':'Institution', 'trades:all':''};
  if (h.startsWith('p=')) v = 'pol';
  else if (Object.prototype.hasOwnProperty.call(CAT_HASH, h)) { v = 'trades'; applyTradeChamber(CAT_HASH[h]); }
  else if (['trades', 'people', 'news', 'alerts'].includes(h)) v = h;
  else if (h === 'favourites' || h === 'favorites' || h === 'favs') { history.replaceState(null, '', '#people'); v = 'people'; }
  else if (h === 'settings') v = 'alerts';
  else if (h === 'trades:flow') v = 'trades';
  else if (h === 'trades:targets') v = 'trades';
  else if (h === 'news:calendar' || h === 'news:updates') v = 'news';
  else if (h === 'trades:new') { v = 'trades'; F.newSince = prevVisit; F.loaded = false; }
  else if (h === 'mostbought') v = 'mb';
  else if (h === 'unusual') v = 'un';
  else if (h === 'gems') v = 'gm';
  else if (h.startsWith('recap')) v = 'rc';
  else if (h.startsWith('unusual=')) v = 'und';
  else if (h.startsWith('t=')) v = 'stock';
  else if (h.startsWith('people:')) { const [, s, per] = h.split(':'); if (s) P.sort = s; if (per) P.period = per; P.dir = -1; v = 'people'; }
  else if (h === 'info') v = 'alerts';
  const changed = v !== route.cur || ((v === 'pol' || v === 'stock' || v === 'und') && h !== route.h);
  showView(v); route.cur = v; route.h = h;
  if (!['pol', 'mb', 'stock', 'un', 'und', 'gm', 'rc'].includes(v)) baseView = v;
  if (changed) window.scrollTo({top: 0, behavior: 'instant'});
  if (v === 'home') loadHome(); renderHomeFlow();
  if (v === 'mb' && !MB.loaded) loadMostBought();
  if (v === 'trades' && !F.loaded) { F.loaded = true; loadKpis(); loadFeed(); }
  if (v === 'trades') ofMode(h === 'trades:flow' ? 'flow' : h === 'trades:targets' ? 'targets' : 'trades');
  if (v === 'people') loadPeople();
  if (v === 'news') { newsMode(h === 'news:calendar'); if (h !== 'news:calendar') loadNews(false); } else stopNews();
  if (v === 'alerts') renderAlerts();
  if (v === 'pol' && changed) openPolitician(h.slice(2));
  if (v === 'stock' && changed) openStock(h.slice(2));
  if (v === 'un') renderUnusualAll();
  if (v === 'gm') loadGems();
  if (v === 'rc') openRecap(h.split('=')[1] || 'daily');
  if (v === 'und' && changed) openUnusual(h.slice(8));
}
addEventListener('hashchange', route);
addEventListener('scroll', () => $('#top').classList.toggle('scrolled', scrollY > 4), {passive: true});

/* ============ status ============ */
async function loadStatus() {
  try {
    const s = await api('/api/status');
    statusData = s;
    const live = $('#live');
    live.classList.toggle('busy', s.running);
    $('#liveTxt').textContent = s.running ? 'Checking…' : s.last_refresh ? `Updated ${fmtUK(s.last_refresh)}` : 'Live';
    const newest = s.sources.map(x => x.newest_disclosure).sort().pop();
    live.title = `Last checked ${s.last_refresh ? fmtUKlong(s.last_refresh) : 'never'}. Newest filing ${fmtDY(newest)}. Click to check now.`;
    const seen = s.sources.map(x => x.newest_seen).sort().pop();
    if (lastSeen && seen > lastSeen) { F.loaded && loadFeed(); toast('New trades just came in'); }
    lastSeen = seen;
    if (route.cur === 'alerts') renderAlerts();
  } catch (e) { /* offline */ }
}
$('#live').onclick = async () => {
  const r = await api('/api/refresh', {method: 'POST'}).catch(() => ({message: 'Could not start a check'}));
  toast(r.started ? 'Checking for new filings…' : r.message);
  setTimeout(loadStatus, 1500);
};

/* ============ portfolios (shared) ============ */
let PF = null;
async function portfolios() {
  if (!PF) PF = api('/api/portfolios').then(rows => { const m = new Map(); rows.forEach(r => m.set(r.politician, r)); return m; }).catch(() => new Map());
  return PF;
}
function portfolioCard(p, pf, o = {}) {
  const all = pf && pf.periods ? pf.periods[o.period || 'ALL'] : null;
  const up = !all || all[1] == null || all[1] >= 0;
  const val = pf && pf.source === 'sec_13f' && !pf.value ? '—' : (pf ? money(pf.value) : null);
  const starOn = isFav(p.politician);
  return `<div class="pcard-wrap"><a class="pcard${o.rank ? ' ranked' : ''}" href="#p=${encodeURIComponent(p.politician)}">
    ${o.rank ? `<span class="rank">${String(o.rank).padStart(2, '0')}</span>` : ''}${avatar(p.politician, p.bioguide, 'round')}
    <div class="pm"><div class="nm">${esc(p.politician)}</div><div class="mt">${isPol(p) ? `<i class="pty pty-${esc(p.party || '')}"></i>${esc(p.party || '?')} · ${esc(loc(p))}${p.chamber && p.chamber !== 'Executive' ? ' · ' + esc(p.chamber) : ''}` : esc(metaShort(p))}</div></div>
    ${pf ? `<div class="spark">${sparkSVG(pf.spark, up)}</div>
      <div class="r"><div class="v" title="${val === '—' ? 'No substantial 13F-HR table in the latest filings' : esc(usd0(pf.value))}">${val}</div><div class="d">${all && all[1] != null ? `<span class="${up ? 'up' : 'dn'}">${up ? '+' : '−'}${pct(Math.abs(all[1]))}</span>` : (val === '—' ? `<span class="per">no usable 13F</span>` : '')}${o.period && val !== '—' ? `<span class="per">${esc(o.period)}</span>` : ''}</div></div>`
    : `<div class="spark"></div><div class="r"><div class="v mute">—</div><div class="d mute">${num(p.n)} trades</div></div>`}
  </a>${favBtn(p.politician, starOn)}</div>`;
}

/* ============ home ============ */
const H = {period: '1Y', loaded: false};
const MB = {days: '90', loaded: false, items: [], seq: 0};
const MB_NOTE = {'30': '30 days', '90': '90 days', '365': 'year'};
async function loadMostBought() {
  MB.loaded = true;
  const seq = ++MB.seq;
  if (!MB.items.length) { $('#mbList').innerHTML = skRows(5); $('#mbFull').innerHTML = skRows(8); }
  $$('#mbPills button, #mbPills2 button').forEach(x => x.classList.toggle('on', x.dataset.v === MB.days));
  try {
    const d = await api(`/api/most_bought?days=${MB.days}&etf=1`);
    if (seq !== MB.seq) return;
    MB.items = d.items || [];
    const note = `${SET.noEtf ? 'Stocks' : 'Stocks and funds'} ranked by how many politicians bought · last ${MB_NOTE[MB.days]}`;
    $('#mbNote').textContent = note; $('#mbNote2').textContent = note;
    renderMostBought();
  } catch (e) { MB.loaded = false; $('#mbList').innerHTML = $('#mbFull').innerHTML = empty('Could not load', String(e.message || e)); }
}

/* ---- hidden gems (gems.py): buys of lesser-known listed companies; Home top 5, full list #gems ---- */
const GM = {loaded: false, items: []};
const capTxt = c => c >= 1e9 ? '$' + (c / 1e9).toFixed(c >= 1e10 ? 0 : 1) + 'B cap' : '$' + Math.round(c / 1e6) + 'M cap';
function gmRows(it, start = 0) {
  if (!it.length) return empty('No hidden gems right now', 'Nothing lesser-known was bought in the last 90 days.');
  return it.map((x, i) => {
    const av = x.pols.slice(0, 4).map(p => avatar(p.name, p.bioguide, 'round')).join('');
    const last = x.last || x.pols[0] || {};
    const who = x.n_pols === 1 ? `${esc(last.name || '')}` : `${x.n_pols} politicians · latest ${esc(lastNm(last.name))}`;
    return `<button class="mbrow gmrow" data-tick="${esc(x.ticker)}" title="${esc(x.pols.map(p => p.name).join(', '))}"><span class="rk">${String(start + i + 1).padStart(2, '0')}</span>${logo(x.ticker, '', '', x.name || '')}
      <div class="mbmid"><div class="tk">${esc(x.name || x.ticker)}</div><div class="nm"><b>${esc(x.ticker)}</b>${x.industry ? ' · ' + esc(x.industry) : ''} · ${capTxt(x.cap)}</div></div>
      <div class="r"><div class="val">${money(x.est_total)}</div><div class="g mute">${fmtD(x.disclosed)}</div></div>
      <div class="mbwho"><span class="mbstack">${av}</span><span>${who} · ${x.n_buys} buy${x.n_buys === 1 ? '' : 's'}</span></div></button>`;
  }).join('');
}
async function loadGems() {
  if (GM.loaded) { $('#gmFull').innerHTML = gmRows(GM.items); return; }
  GM.loaded = true;
  if ($('#gmFull')) $('#gmFull').innerHTML = skRows(8);
  let d; try { d = await api('/api/gems'); } catch (e) { GM.loaded = false; return; }
  GM.items = d.items || [];
  const on = GM.items.length > 0;
  ['#gmHead', '#gmSub', '#gmList', '#gmMore'].forEach(s => { $(s).hidden = !on; });
  $('#gmMore').hidden = GM.items.length <= 5;
  $('#gmList').innerHTML = gmRows(GM.items.slice(0, 5));
  $('#gmFull').innerHTML = gmRows(GM.items);
}
/* ---- recap page (recap.py): #recap=daily | #recap=weekly ---- */
async function openRecap(kind) {
  const el = $('#v-rc');
  el.innerHTML = `<div class="mbp-top"><button class="ib" data-back aria-label="Back">${I.back}</button></div><div class="sk-card" style="height:240px;margin-top:16px"></div>`;
  let d; try { d = await api('/api/recap'); } catch (e) { el.innerHTML += empty('Recap not available', 'Try again after the next refresh.'); return; }
  const rc = d[kind] || d.daily, label = rc.kind === 'weekly' ? 'Weekly recap' : 'Daily recap';
  const tr = (t, i) => `<button class="mbrow" data-trade="${esc(t.uid)}"><span class="rk">${String(i + 1).padStart(2, '0')}</span>${logo(t.ticker, '', '', t.name || '')}
    <div class="mbmid"><div class="tk">${esc(t.ticker || t.name || '—')}</div><div class="nm">${esc(t.name || '')}</div></div>
    <div class="r"><div class="val">${amtShort(t)}</div><div class="g mute">${fmtD(t.tx_date)}</div></div>
    <div class="mbwho"><span class="mbstack">${avatar(t.politician, t.bioguide, 'round')}</span><span>${esc(t.politician)}${t.party ? ' · ' + esc(t.party) : ''}</span></div></button>`;
  const sec = (h, items, f, none) => `<div class="sec-h"><h2>${h}</h2><small class="mute">${items.length}</small></div><div class="tlist card">${items.length ? items.map(f).join('') : empty(none, '')}</div>`;
  el.innerHTML = `<div class="mbp-top"><button class="ib" data-back aria-label="Back">${I.back}</button></div>
    <div class="page-h"><div class="eyebrow">${rc.kind === 'weekly' ? 'Last 7 days' : 'Last 24 hours'} · as of ${fmtUK(rc.generated_at)}</div><h1>${label}</h1></div>
    <div class="pills mbp-pills" id="rcSeg"><button data-v="daily" class="${rc.kind === 'daily' ? 'on' : ''}">Daily</button><button data-v="weekly" class="${rc.kind === 'weekly' ? 'on' : ''}">Weekly</button></div>
    <p class="mb-sub"><span><b>${rc.n}</b> new trade${rc.n === 1 ? '' : 's'} from <b>${rc.n_pols}</b> politician${rc.n_pols === 1 ? '' : 's'}</span></p>
    ${sec('Biggest buys', rc.buys, tr, 'No new buys')}
    ${sec('Biggest sells', rc.sells, tr, 'No new sells')}
    ${sec('Hidden gems', rc.gems, (g, i) => `<button class="mbrow gmrow" data-tick="${esc(g.ticker)}"><span class="rk">${String(i + 1).padStart(2, '0')}</span>${logo(g.ticker, '', '', g.name || '')}<div class="mbmid"><div class="tk">${esc(g.name || g.ticker)}</div><div class="nm"><b>${esc(g.ticker)}</b>${g.industry ? ' · ' + esc(g.industry) : ''}</div></div><div class="r"><div class="val">${money(g.est_total)}</div></div><div class="mbwho"><span>${esc(g.who || '')}</span></div></button>`, 'No hidden gems in this period')}
    <p class="mb-foot">Built from trades first found in the period (older back-filed reports are left out). Amounts are disclosed ranges.</p>`;  $$('#rcSeg button').forEach(b => b.onclick = () => { history.replaceState(null, '', '#recap=' + b.dataset.v); openRecap(b.dataset.v); });
}
/* ---- unusual activity (unusual.py): every type, ranked; Home top 5, full list #unusual, detail #unusual=<id> ---- */
const UT = {cluster_buy: ['Cluster buy', 'cl'], bipartisan: ['Bipartisan', 'bp'], cluster_sell: ['Cluster sell', 'cs'], large: ['Large', 'lg'],
  committee: ['Committee', 'cm'], first_buy: ['First buy', 'fb'], options: ['Options', 'op'], burst: ['Burst', 'bu'], late: ['Late filing', 'lt'], hindsight: ['Hindsight', 'hs']};
const UT_HELP = {
  cluster_buy: 'Three or more different politicians bought the same stock or fund within 14 days of each other.',
  bipartisan: 'A buying cluster (3+ politicians within 14 days) that includes both Democrats and Republicans.',
  cluster_sell: 'Three or more different politicians sold the same stock or fund within 14 days of each other.',
  large: 'A trade with a disclosed range starting at $250,000 or more, or one in the top 1% of that person’s own trades by size.',
  committee: 'A $50K+ trade in a sector overseen by one of the member’s current committees. Possible overlap only: it does not show the trade was related to committee work.',
  first_buy: 'A heavy trader (100+ disclosed trades) bought $50K+ of a stock they had never traded before in the disclosures.',
  options: 'An options trade. Options are leveraged bets on a price move by a certain date.',
  burst: 'Far more trades in one week than this politician usually makes (5x or more their weekly average over the prior year).',
  late: 'Disclosed more than 45 days after the trade, past the STOCK Act deadline. Usually paperwork, sometimes not.',
  hindsight: 'The price moved 15% or more in the trade’s favour within 30 days. This is hindsight: it shows timing, not intent or inside information.'};
const UN = {loaded: false, all: [], win: '30', type: ''};
const lastNm = n => { const w = String(n || '').replace(/,/g, ' ').split(/\s+/).filter(x => x && !/^(Jr|Sr|II|III|IV)\.?$/.test(x)); return w[w.length - 1] || n; };
const unTag = t => `<span class="unb ${(UT[t] || [, 'lg'])[1]}">${esc((UT[t] || [t])[0])}</span>`;
function unRow(e) {
  const lead = e.ticker ? logo(e.ticker) : avatar(e.pols[0] && e.pols[0].name, e.pols[0] && e.pols[0].bioguide, 'round');
  const stack = e.n_pols > 1 ? `<div class="mbwho"><span class="mbstack">${e.pols.slice(0, 4).map(p => avatar(p.name, p.bioguide, 'round')).join('')}</span><span>${esc(e.pols.map(p => lastNm(p.name)).slice(0, 3).join(', '))}${e.n_pols > 3 ? ` +${e.n_pols - 3}` : ''}</span></div>` : '';
  return `<button class="unrow" data-un="${esc(e.id)}">${lead}
    <div class="um"><div class="ut">${unTag(e.type)}<span class="mute">${fmtD(e.disclosed)}</span></div><div class="t"><b>${esc(e.title)}</b></div><div class="s why">${esc(e.why)}</div>${stack}</div></button>`;
}
async function loadUnusual(force) {
  if (UN.loaded && !force) return;
  UN.loaded = true;
  let d; try { d = await api('/api/unusual'); } catch (e) { UN.loaded = false; return; }
  UN.all = d.events || [];
  const cut = daysAgoISO(30), home = UN.all.filter(e => e.disclosed >= cut).slice(0, 5);
  if (home.length) {
    $('#unHead').hidden = false; $('#unList').hidden = false; $('#unMore').hidden = false;
    $('#unList').innerHTML = home.map(unRow).join('');
  }
  if (route.cur === 'un') renderUnusualAll();
}
function renderUnusualAll() {
  if (!UN.loaded) { loadUnusual(); $('#unFull').innerHTML = skRows(6); return; }
  const cut = daysAgoISO(+UN.win), inWin = UN.all.filter(e => e.disclosed >= cut);
  const n = {}; inWin.forEach(e => n[e.type] = (n[e.type] || 0) + 1);
  if (UN.type && !n[UN.type]) UN.type = '';
  $('#unTypes').innerHTML = `<button class="chip-btn ${UN.type ? '' : 'on'}" data-ut="">All <small>${inWin.length}</small></button>`
    + Object.keys(UT).filter(k => n[k]).map(k => `<button class="chip-btn ${UN.type === k ? 'on' : ''}" data-ut="${k}"><i class="dot ${UT[k][1]}"></i>${UT[k][0]} <small>${n[k]}</small></button>`).join('');
  const list = inWin.filter(e => !UN.type || e.type === UN.type);
  $('#unNote').textContent = UN.type ? UT_HELP[UN.type] : `${list.length} item${list.length === 1 ? '' : 's'} disclosed in the last ${UN.win} days, strongest first`;
  $('#unFull').innerHTML = list.map(unRow).join('') || empty('Nothing unusual in this window', 'Try a longer window.');
  $$('#unTypes [data-ut]').forEach(b => b.onclick = () => { UN.type = b.dataset.ut; renderUnusualAll(); });
}
$$('#unWin button').forEach(b => b.onclick = () => { UN.win = b.dataset.v; $$('#unWin button').forEach(x => x.classList.toggle('on', x === b)); renderUnusualAll(); });
async function openUnusual(id) {
  const el = $('#v-und');
  el.innerHTML = `<div class="mbp-top"><button class="ib" data-back aria-label="Back">${I.back}</button></div><div class="sk-card" style="height:120px;margin-top:16px"></div><div class="sk-card" style="height:240px;margin-top:16px"></div>`;
  let e; try { e = await api('/api/unusual_event?id=' + encodeURIComponent(id)); }
  catch (x) { el.innerHTML = `<div class="mbp-top"><button class="ib" data-back aria-label="Back">${I.back}</button></div>` + empty('This item is no longer listed', 'Unusual activity covers the last 90 days.'); return; }
  if (route.h !== 'unusual=' + id) return;
  e.trades.forEach(t => trades.set(t.uid, t));
  const T = [...e.trades].sort((a, b) => (b.tx_date || '') < (a.tx_date || '') ? -1 : 1);
  const first = [...e.trades].filter(t => t.est_price).sort((a, b) => a.tx_date < b.tx_date ? -1 : 1)[0];
  const cur = e.trades.find(t => t.cur_price != null);
  const mv = e.ticker && first && cur ? (cur.cur_price / first.est_price - 1) * 100 : null;
  const ticks = [...new Set(e.trades.map(t => t.ticker).filter(Boolean))];
  const days = Math.max(1, Math.round((D(e.to) - D(e.from)) / 864e5) + 1);
  el.innerHTML = `<div class="mbp-top"><button class="ib" data-back aria-label="Back">${I.back}</button></div>
    <div class="und-h">${e.ticker ? logo(e.ticker) : avatar(e.pols[0].name, e.pols[0].bioguide, 'round')}<div class="und-t">${unTag(e.type)}<h1>${esc(e.title)}</h1>${e.name && e.ticker ? `<div class="mute">${esc(e.name)}</div>` : ''}</div></div>
    <p class="und-why">${esc(e.why)}</p>
    ${(() => { if (!e.ticker) return ''; const tx = e.trades.map(t => t.tx_date).filter(Boolean).sort(); const er = earnAfter(e.ticker, tx[0]); return er ? `<p class="und-earn">${esc(e.ticker)} reported earnings on <b>${fmtDY(er.d)}</b>, ${er.n} day${er.n === 1 ? '' : 's'} after the first trade here.</p>` : ''; })()}
    ${e.type === 'hindsight' ? '<p class="und-warn">Hindsight: this looks back at what the price did after the trade. It says nothing about why they traded.</p>' : ''}
    <div class="st-stats">
      <div class="card"><div class="k">Politicians</div><b>${e.n_pols}</b><span>${e.pols.map(p => p.party).filter(Boolean).sort().join(' · ') || ''}</span></div>
      <div class="card"><div class="k">Trades</div><b>${e.n_trades}</b><span>${e.from === e.to ? fmtDY(e.from) : `${fmtD(e.from)} – ${fmtD(e.to)} · ${days} days`}</span></div>
      <div class="card"><div class="k">Est. amount</div><b>${money(e.est_total)}</b><span>range midpoints</span></div>
      <div class="card"><div class="k">${e.ticker ? `${esc(e.ticker)} since` : 'Disclosed'}</div>${e.ticker ? `<b class="${mv == null ? '' : mv >= 0 ? 'up' : 'dn'}">${mv == null ? '—' : (mv >= 0 ? '+' : '') + mv.toFixed(1) + '%'}</b><span>${first ? `from ${usd(first.est_price)} on ${fmtD(first.tx_date)}` : 'no price'}</span>` : `<b>${fmtD(e.disclosed)}</b><span>${ticks.length} ticker${ticks.length === 1 ? '' : 's'}</span>`}</div>
    </div>
    ${e.ticker ? `<div class="card st-chart" style="margin-top:14px"><div id="unChart"><div class="sk-card" style="height:230px"></div></div><div class="st-pop card" id="unPop" hidden></div>
      <div class="st-leg"><span><i class="b"></i>Buy</span><span><i class="s"></i>Sell</span><span class="mute">Only the trades in this item</span></div></div>
      <a class="viewall more-btn" href="#t=${encodeURIComponent(e.ticker)}">Open ${esc(e.ticker)} stock page</a>`
      : ticks.length ? `<div class="und-ticks">${ticks.slice(0, 24).map(t => `<button class="chip-btn" data-tick="${esc(t)}">${esc(t)}</button>`).join('')}</div>` : ''}
    <div class="sec-h"><h2>Politicians</h2><small class="mute">tap for profile</small></div>
    <div class="und-pols">${e.pols.map(p => `<button class="chip-btn und-p" data-pol="${esc(p.name)}">${avatar(p.name, p.bioguide, 'round')}${esc(p.name)}${p.party ? `<small class="mute">${esc(p.party)}</small>` : ''}</button>`).join('')}</div>
    <div class="sec-h"><h2>Trades involved</h2><small class="mute">${e.n_trades}${e.n_trades > e.trades.length ? ` · first ${e.trades.length} shown` : ''}</small></div>
    <div class="card tlist">${T.map(t => tradeRow(t)).join('')}</div>
    <p class="fine"><b>${esc((UT[e.type] || [e.type])[0])}.</b> ${UT_HELP[e.type] || ''} Amounts are disclosed ranges; prices are estimated from Yahoo daily closes.</p>`;
  if (e.ticker) {
    let st; try { st = await api('/api/stock?ticker=' + encodeURIComponent(e.ticker)); } catch (x) { st = null; }
    if (route.h !== 'unusual=' + id) return;
    ST.t = e.ticker; ST.s = st || {}; ST.rows = e.trades; ST.pts = [];
    if (st && st.px) { let ms = D(st.px.d0).getTime(); st.px.dd.forEach((x, i) => { ms += x * 864e5; ST.pts.push([new Date(ms).toISOString().slice(0, 10), st.px.c[i]]); }); }
    ST_RANGES.EV = Math.max(90, Math.round((Date.now() - D(e.from)) / 864e5) + 45); ST.range = 'EV';
    const c = $('#unChart'); c.innerHTML = stockChart(Math.max(280, c.clientWidth));
    c.onclick = x => { const m = x.target.closest('[data-mk]'); if (m) stockPop(+m.dataset.mk, '#unPop'); };
  }
}
function mbRows(it) {
  if (!it.length) return empty('No purchases in this window', 'Try a longer window.');
  return it.map((x, i) => {
    const av = x.pols.slice(0, 4).map(p => avatar(p.name, p.bioguide, 'round')).join('');
    const more = x.n_pols > 4 ? `<span class="av round more">+${x.n_pols - 4}</span>` : '';
    const who = x.n_pols === 1 ? x.pols[0].name.split(' ').slice(-1)[0] : `${x.n_pols} politicians`;
    return `<button class="mbrow" data-tick="${esc(x.ticker)}" title="${esc(x.pols.map(p => p.name).join(', '))}"><span class="rk">${String(i + 1).padStart(2, '0')}</span>${logo(x.ticker, x.kind === 'etf' ? 'EF' : '', '', x.name || '')}
      <div class="mbmid"><div class="tk">${esc(x.ticker)}${x.kind === 'etf' ? ' <span class="tag">ETF</span>' : ''}</div><div class="nm">${esc(x.name || '')}</div></div>
      <div class="r"><div class="val">${money(x.est_total)}</div><div class="g ${x.chg == null ? '' : x.chg >= 0 ? 'up' : 'dn'}">${x.chg == null ? '' : (x.chg >= 0 ? '+' : '') + x.chg.toFixed(1) + '%'}</div></div>
      <div class="mbwho"><span class="mbstack">${av}${more}</span><span>${esc(who)} · ${x.n_buys} buy${x.n_buys === 1 ? '' : 's'}</span></div></button>`;
  }).join('');
}
function renderMostBought() {
  const it = SET.noEtf ? MB.items.filter(x => x.kind !== 'etf') : MB.items;
  $('#mbList').innerHTML = mbRows(it.slice(0, 5));
  $('#mbFull').innerHTML = mbRows(it);
}
$$('#mbPills button, #mbPills2 button').forEach(b => b.onclick = () => { MB.days = b.dataset.v; loadMostBought(); });

async function loadIntro() {
  if (loadIntro.done) return; loadIntro.done = true;
  let d; try { d = await api('/api/intro'); } catch (e) { loadIntro.done = false; return; }
  const sg = v => (v >= 0 ? '+' : '') + v.toFixed(1) + '%';
  const cards = [
    d.late && d.late.trades ? [d.late.trades.toLocaleString('en-US'), `congressional trades filed past the 45-day deadline in the last year, by ${d.late.members} members`, '#unusual'] : null,
    d.best_1y != null && d.spy_1y != null ? [sg(d.best_1y), `best 1-year portfolio return. The S&P 500 did ${sg(d.spy_1y)}`, '#people:ret:1Y'] : null,
    d.eligible ? [`${d.beat}<small> of ${d.eligible}</small>`, 'tracked portfolios beat the S&P 500 over the past year', '#people:ret:1Y'] : null,
    [d.trades.toLocaleString('en-US'), `trades disclosed · ${d.portfolios} portfolios tracked`, '#trades']].filter(Boolean);
  $('#heroCards').innerHTML = cards.map(c => `<a class="hcard" href="${c[2]}"><b>${c[0]}</b><span>${c[1]}</span></a>`).join('');
}
async function loadToday() {
  const el = $('#today'); if (!el) return;
  try {
    const q = x => api('/api/trades?limit=1&sort=amount&' + x);
    let day = todayISO(), td = await q('date_from=' + day);
    if (!td.total) { const l = await api('/api/trades?limit=1&sort=disclosure_date'); if (l.trades[0]) { day = l.trades[0].disclosure_date; td = await q('date_from=' + day); } }
    const nw = await q('date_from=' + daysAgoISO(90) + '&new_since=' + encodeURIComponent(prevVisit));
    const top = td.trades[0], isToday = day === todayISO();
    el.innerHTML = `<div class="td-k">${isToday ? 'Today' : 'Latest filings · ' + fmtD(day)}</div>
      <div class="td-g"><div><b>${num(nw.total)}</b><span>new since your last visit</span></div><div><b>${num(td.total)}</b><span>trades disclosed ${isToday ? 'today' : 'on ' + fmtD(day)}</span></div></div>
      ${top ? `<div class="td-top">${logo(top.ticker, top.asset_type, 'sm', assetName(top))}<span><small>Biggest</small><b>${esc(top.ticker || (cleanAsset(top) || 'Asset').replace(/\s+CUSIP.*$/i, '').slice(0, 26))}</b> ${sideTag(top)} ${esc(amtShort(top))} · ${esc(lastNm(top.politician))}</span></div>` : ''}
      <div class="td-go">${nw.total ? 'See what’s new' : 'See recent trades'} →</div>`;
    el.href = nw.total ? '#trades:new' : '#trades';
    el.hidden = false;
  } catch (e) { el.hidden = true; }
}
async function loadHome() {
  loadCaoHome();
  loadIntro();
  if (!loadToday.done) { loadToday.done = true; loadToday(); }
  if (!MB.loaded) loadMostBought();
  if (!GM.loaded) loadGems();
  if (!UN.loaded) loadUnusual();
  const pfs = await portfolios();
  const list = [...pfs.values()];
  // top performers: meaningful portfolios only
  const k = H.period;
  const elig = list.filter(p => isPol(p) && p.value >= 50000 && p.n_priced >= 5 && p.periods[k] && p.periods[k][1] != null);
  elig.sort((a, b) => b.periods[k][1] - a.periods[k][1]);
  $('#perfRail').innerHTML = elig.slice(0, 12).map((p, i) => {
    const r = p.periods[k][1], up = r >= 0;
    return `<a class="pcard-s" href="#p=${encodeURIComponent(p.politician)}" data-pol="${esc(p.politician)}"><div class="top"><span class="rank">${String(i + 1).padStart(2, '0')}</span>${avatar(p.politician, p.bioguide, 'round')}</div>
      <div class="ret ${up ? 'up' : 'dn'}">${up ? '+' : '−'}${pct(Math.abs(r), 1)}</div><div class="nm">${esc(p.politician)}</div><div class="mt">${esc(metaShort(p))}</div></a>`;
  }).join('') || empty('No data yet', '');
  if (!H.loaded) {
    H.loaded = true;
    const tot = list.reduce((a, p) => a + p.value, 0);
    const f = list.filter(p => isPol(p) && p.n_priced >= 5 && p.periods.ALL && p.periods.ALL[1] > 0 && p.politician !== 'Donald J. Trump').sort((a, b) => b.value - a.value)[0];
    if (f && isWide()) {
      const all = f.periods.ALL;
      $('#heroPhone').innerHTML = `<div class="scr" data-pol="${esc(f.politician)}"><span class="notch"></span><div class="ph">${portrait(f.politician, f.bioguide)}<span class="hb" style="left:14px">${I.back}</span><span class="hb" style="right:54px">${I.bell}</span><span class="hb" style="right:14px">${I.share}</span><div class="nm">${esc(f.politician.split(' ')[0])}</div></div>
        <div class="bd"><div class="k">Portfolio Value</div><div class="v">${usd(f.value)}</div><div class="d"><span>${sgnUsd(all[0])}</span><span class="up">▲ ${pct(all[1])}</span></div></div>
        <div class="sp">${sparkSVG(f.spark, true)}</div><div class="tb"><span>1W</span><span>1M</span><span>3M</span><span>YTD</span><span>1Y</span><span>5Y</span><span class="on">ALL</span></div></div>`;
    }
    const top = list.filter(p => isPol(p) && p.n_priced >= 5).sort((a, b) => b.value - a.value).slice(0, isWide() ? 8 : 6);
    $('#homeGrid').innerHTML = top.map(p => portfolioCard(p, p)).join('');
    $('#homeTrades').innerHTML = skRows(5);
    try {
      const d = await api('/api/trades?limit=5&sort=disclosure_date');
      $('#homeTrades').innerHTML = d.trades.map(t => tradeRow(t)).join('') || empty('No recent trades yet', 'New disclosures show up here after the next refresh.');
    } catch (e) { $('#homeTrades').innerHTML = empty('Couldn\'t load recent trades', 'Check your connection, then reopen the app.'); }
  }
}
$$('#perfPills button').forEach(b => b.onclick = () => { $$('#perfPills button').forEach(x => x.classList.toggle('on', x === b)); H.period = b.dataset.v; $('#perfAll').href = '#people:ret:' + H.period; loadHome(); });

/* ============ trades feed ============ */
function applyTradeChamber(c) {
  const ch = c || '';
  if (F.chamber !== ch) F.loaded = false;
  F.chamber = ch;
  $$('#chamberSeg button').forEach(b => b.classList.toggle('on', b.dataset.v === ch));
}
function chamberHash(c) {
  return ({Insider:'insiders', Institution:'funds', House:'trades:House', Senate:'trades:Senate', Executive:'trades:Executive'})[c] || 'trades:all';
}
const F = {offset: 0, range: '90', side: '', chamber: '', ticker: null, total: 0, PAGE: 40, seq: 0, loaded: false};
const trades = new Map();
function rangeDates() {
  if (F.range === 'custom') return [$('#from').value || null, $('#to').value || null];
  if (F.range === 'all') return [null, null];
  return [daysAgoISO(+F.range), null];
}
function feedParams() {
  const p = new URLSearchParams();
  const set = (k, v) => v && p.set(k, v);
  const [a, b] = rangeDates();
  set('q', $('#q').value.trim()); set('chamber', F.chamber); set('party', $('#party').value); set('side', F.side);
  set('date_field', $('#dateField').value); set('date_from', a); set('date_to', b); set('asset', $('#assetSel').value);
  set('sort', $('#sort').value); set('ticker', F.ticker); set('new_since', F.newSince);
  p.set('limit', F.PAGE); p.set('offset', F.offset);
  return p;
}
async function loadFeed(append = false) {
  if (!append) { F.offset = 0; $('#feed').innerHTML = skRows(8); }
  const seq = ++F.seq;
  let d;
  try { d = await api('/api/trades?' + feedParams()); }
  catch (e) { if (seq === F.seq && !append) { $('#feed').innerHTML = empty('Couldn\'t load trades', 'Check your connection and try again. <button type="button" class="lnk" data-retry-feed>Retry</button>'); $('#more').hidden = true; } return; }
  if (seq !== F.seq) return;
  d.trades.forEach(t => trades.set(t.uid, t));
  F.total = d.total;
  const html = d.trades.map(t => tradeRow(t)).join('');
  if (append) $('#feed').insertAdjacentHTML('beforeend', html);
  const lbl = {0: 'today', 7: 'in the past week', 30: 'in the past month', 90: 'in the past 3 months', 365: 'in the past year', all: 'all time', custom: 'in the chosen dates'}[F.range];
  const qv = $('#q').value.trim();
  const cave = F.chamber === 'Insider'
    ? `<p class="set-note feed-caveat">SEC Form 4 open-market buys and sells by officers and directors of a mega-cap watchlist. Usually disclosed within 0–2 business days. Awards, option exercises and tax withholding are omitted. Not investment advice.</p>`
    : F.chamber === 'Institution'
    ? `<p class="set-note feed-caveat">Inferred quarter-over-quarter changes from SEC Form 13F — a delayed snapshot of US-listed long positions only (no shorts, most private or non-US assets, or actual trade tickets), filed up to 45 days after quarter-end. The Public Investment Fund 13F is not PIF’s whole book and not MBS’s personal account. Not investment advice.</p>`
    : '';
  if (!append) $('#feed').innerHTML = cave + (html || (qv ? empty(`No trades match “${esc(qv)}” ${F.range === 'all' ? 'at all' : lbl}`, (F.range === 'all' ? 'Try a ticker (GOOGL), a company (Google) or a person’s or fund’s name. ' : 'Try a wider date range like 1 year or All, or fewer filters. ') + '<button type="button" class="lnk" data-reset-feed>Reset filters</button>') : empty('No trades match these filters', 'Try a wider date range or fewer filters. <button type="button" class="lnk" data-reset-feed>Reset filters</button>')));
  const newN = d.trades.filter(isNew).length;
  $('#feedCount').innerHTML = `<span><b>${d.total.toLocaleString()}</b> trades ${$('#dateField').value === 'tx_date' ? 'made' : 'disclosed'} ${lbl}${newN && !append ? ` · <span style="color:var(--blue);font-weight:600">${newN} new since your last visit</span>` : ''}</span>`;
  $('#tickChip').innerHTML = (F.ticker ? `<button class="chip-btn" id="clrTick">${esc(F.ticker)} ✕</button>` : '') + (F.newSince ? `<button class="chip-btn" id="clrNew">New since last visit ✕</button>` : '');
  $('#more').hidden = F.offset + F.PAGE >= d.total;
}
async function loadKpis() {
  const days = F.range === 'all' ? 3650 : F.range === 'custom' ? 365 : Math.max(+F.range, 1);
  const p = new URLSearchParams({days});
  if (F.chamber) p.set('chamber', F.chamber);
  if ($('#party').value) p.set('party', $('#party').value);
  const s = await api('/api/stats?' + p);
  const t = s.totals, top = s.top_tickers[0], tp = s.top_politicians[0];
  $('#kpis').innerHTML = `
    <div class="kpi"><div class="k">Trades disclosed</div><div class="v">${(t.n || 0).toLocaleString()}</div><div class="f">${money(t.vol_low)}–${money(t.vol_high)}</div></div>
    <div class="kpi"><div class="k">Buys / sells</div><div class="v"><span class="up">${num(t.buys || 0)}</span> <span class="mute" style="font-weight:400">/</span> <span style="color:var(--sell)">${num(t.sells || 0)}</span></div><div class="f">${t.pols || 0} people trading</div></div>
    <div class="kpi"><div class="k">Most traded</div>${top ? `<button class="who-k" data-tick="${esc(top.ticker)}">${logo(top.ticker, null, 'sm')}<span>${esc(top.ticker)}<br><small class="mute" style="font-weight:500">${top.n} trades</small></span></button>` : '—'}</div>
    <div class="kpi"><div class="k">Most active</div>${tp ? `<button class="who-k" data-pol="${esc(tp.politician)}">${avatar(tp.politician, tp.bioguide)}<span>${esc(tp.politician)}<br><small class="mute" style="font-weight:500">${num(tp.n)} trades</small></span></button>` : '—'}</div>`;
}

/* ============ politicians ============ */
const P = {sort: 'value', dir: -1, chamber: '', list: null, period: '1Y'};
// same eligibility as Home > Top performers, so "See all" continues that ranking
const perfOK = (pf, k) => !!(pf && pf.value >= 50000 && pf.n_priced >= 5 && pf.periods && pf.periods[k] && pf.periods[k][1] != null);
function syncPolPills() {
  $$('#polSort button').forEach(x => x.classList.toggle('on', x.dataset.v === P.sort));
  $$('#polPeriod button').forEach(x => x.classList.toggle('on', x.dataset.v === P.period));
  $('#polPeriod').hidden = P.sort !== 'ret';
}
const LB = {k: '1Y'};
async function renderLB() {
  const pfs = [...(await portfolios()).values()], k = LB.k;
  const el = pfs.filter(p => isPol(p) && p.value >= 50000 && p.n_priced >= 5 && p.periods[k] && p.periods[k][1] != null);
  const grp = [['Democrats', p => p.party === 'D', 'pty-D'], ['Republicans', p => p.party === 'R', 'pty-R'], ['House', p => p.chamber === 'House', ''], ['Senate', p => p.chamber === 'Senate', '']];
  const rows = grp.map(([n, f, c]) => { const xs = el.filter(f).map(p => p.periods[k][1]); return {n, c, cnt: xs.length, avg: xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null}; });
  const mx = Math.max(1, ...rows.map(r => Math.abs(r.avg || 0)));
  const line = r => `<div class="lb-r"><span class="lb-n">${r.c ? `<i class="pty ${r.c}"></i>` : ''}${r.n}<small>${r.cnt}</small></span><span class="lb-bar"><i class="${(r.avg || 0) >= 0 ? 'up' : 'dn'}" style="width:${r.avg == null ? 0 : Math.max(2, Math.abs(r.avg) / mx * 100)}%"></i></span><b class="${r.avg == null ? 'mute' : r.avg >= 0 ? 'up' : 'dn'}">${r.avg == null ? '—' : (r.avg >= 0 ? '+' : '−') + Math.abs(r.avg).toFixed(1) + '%'}</b></div>`;
  $('#lb').innerHTML = `<div class="lb-g"><div class="lb-k">Party</div>${rows.slice(0, 2).map(line).join('')}</div><div class="lb-g"><div class="lb-k">Chamber</div>${rows.slice(2).map(line).join('')}</div>`;
}
$$('#lbPills button').forEach(b => b.onclick = () => { $$('#lbPills button').forEach(x => x.classList.toggle('on', x === b)); LB.k = b.dataset.v; renderLB(); });
async function loadPeople() {
  renderLB();
  if (!P.list) {
    $('#polGrid').innerHTML = Array(8).fill('<div class="sk-card"></div>').join('');
    const [people, pfs] = await Promise.all([api('/api/politicians'), portfolios()]);
    P.list = people.map(p => ({...p, pf: pfs.get(p.politician) || null}));
  }
  const q = $('#pq').value.trim(), m = window.BHSearch ? BHSearch.compilePeople(q) : (p => p.politician.toLowerCase().includes(q.toLowerCase()));
  let L = P.list.filter(p => (!P.chamber || p.chamber === P.chamber) && (!q || m(p)));
  const key = {
    value: p => p.pf ? p.pf.value : -1, ret: p => perfOK(p.pf, P.period) ? p.pf.periods[P.period][1] : -1e9,
    n: p => p.n, volume: p => p.volume || 0, latest: p => p.latest || '', name: p => p.politician,
  }[P.sort];
  L.sort((a, b) => { const x = key(a), y = key(b); const c = x < y ? -1 : x > y ? 1 : 0; return P.sort === 'name' ? c * -P.dir : c * P.dir; });
  if (P.sort === 'ret' && P.dir === 1) L = L.filter(p => key(p) > -1e9).concat(L.filter(p => key(p) <= -1e9));
  $('#polDir span').textContent = P.sort === 'name' ? (P.dir === -1 ? 'A → Z' : 'Z → A') : (P.dir === -1 ? 'High → low' : 'Low → high');
  syncPolPills();
  const ret = P.sort === 'ret', nOK = ret ? L.filter(p => key(p) > -1e9).length : 0;
  const favSet = new Set(favourites());
  const starred = L.filter(p => favSet.has(p.politician));
  const rest = L.filter(p => !favSet.has(p.politician));
  const card = (p, i, arr) => ret
    ? portfolioCard(p, p.pf, {period: P.period, rank: key(p) > -1e9 ? (P.dir === -1 ? i + 1 : (arr.filter(x => key(x) > -1e9).length - i) ) : 0})
    : portfolioCard(p, p.pf);
  const none = q ? empty(`Nobody matches “${esc(q)}”`, 'Search by name, fund, party or state.') : empty('Nobody found', '');
  const starWrap = $('#polStarWrap'), allH = $('#polAllH');
  if (starWrap) {
    starWrap.hidden = !starred.length;
    if (starred.length) {
      $('#polStarN').textContent = String(starred.length);
      $('#polStar').innerHTML = starred.map((p, i) => card(p, i, starred)).join('');
    } else if ($('#polStar')) $('#polStar').innerHTML = '';
  }
  if (allH) {
    allH.querySelector('h2').textContent = starred.length ? 'Everyone else' : 'All people';
    allH.hidden = !!(starred.length && rest.length === 0);
  }
  $('#polGrid').innerHTML = (starred.length ? rest : L).map((p, i, arr) => card(p, i, arr)).join('') || (starred.length ? '' : none);
}

/* ============ politician page ============ */
const POL = {name: null, data: null, period: 'ALL', offset: 0, showAll: false};
const PERIOD_DAYS = {'1W': 7, '1M': 30, '3M': 91, '1Y': 365, '5Y': 1826, 'ALL': 36500};
function periodSlice(s, key) {
  const d = s.d, n = d.length;
  const last = d[n - 1];
  let since;
  if (key === 'YTD') since = last.slice(0, 4) + '-01-01';
  else { const x = D(last); x.setUTCDate(x.getUTCDate() - PERIOD_DAYS[key]); since = x.toISOString().slice(0, 10); }
  let j = d.findIndex(x => x >= since);
  if (j < 0) j = n - 1;
  const base = j > 0 ? j - 1 : -1;
  return {start: Math.max(base, 0), bi: base >= 0 ? s.i[base] : 1, bp: base >= 0 ? s.p[base] : 0};
}
const following = () => store.get('follows', []);
const isFollowing = n => following().includes(n);
const favourites = () => store.get('favs', []);
const isFav = n => favourites().includes(n);
function setFav(n, on) { const f = favourites().filter(x => x !== n); if (on) f.push(n); store.set('favs', f); }
function favBtn(name, on = isFav(name)) {
  return `<button type="button" class="fav-btn${on ? ' on' : ''}" data-fav="${esc(name)}" aria-pressed="${on}" aria-label="${on ? 'Remove' : 'Add'} ${esc(name)} ${on ? 'from' : 'to'} favourites">${STAR(on)}</button>`;
}
function toggleFav(name) {
  const on = !isFav(name);
  setFav(name, on);
  $$('[data-fav]').forEach(b => {
    if (b.dataset.fav !== name) return;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', on);
    b.setAttribute('aria-label', `${on ? 'Remove' : 'Add'} ${name} ${on ? 'from' : 'to'} favourites`);
    b.innerHTML = STAR(on);
  });
  if (route.cur === 'people') loadPeople();
  toast(on ? 'Starred — pinned to the top of People' : 'Removed from starred');
}
// names are normalised server-side (clean_name in app.py); migrate follows saved under the old spelling
(() => { const H = new Set(['mr', 'mrs', 'ms', 'miss', 'dr', 'hon', 'rep', 'sen', 'honorable', 'md', 'facs', 'phd', 'dds', 'dvm', 'cpa', 'esq']);
  const clean = n => { const o = []; for (const w of n.split(/\s+/)) { const k = w.toLowerCase().replace(/^[.,]+|[.,]+$/g, ''); if (!w || H.has(k)) continue; if (o.length && k === o[o.length - 1].toLowerCase().replace(/^[.,]+|[.,]+$/g, '')) continue; o.push(w); } return o.join(' ') || n; };
  try { const f = following(), g = [...new Set(f.map(clean))]; if (g.join('|') !== f.join('|')) store.set('follows', g); } catch (e) {} })();
function setFollow(n, on) { const f = following().filter(x => x !== n); if (on) f.push(n); store.set('follows', f); if (typeof pushRefresh === 'function') pushRefresh(true); }

async function openPolitician(name) {
  POL.name = name; POL.period = 'ALL'; POL.showAll = false; POL.offset = 0;
  const el = $('#v-pol');
  el.innerHTML = `<div class="pbar"><button class="ib" data-back aria-label="Back">${I.back}</button></div><div class="pbody"><div class="sk-card" style="height:160px"></div></div>`;
  let d;
  try { d = await api('/api/portfolio?name=' + encodeURIComponent(name)); } catch (e) { el.innerHTML = empty('Not found', `<a href="#people">Browse people</a>`); return; }
  if (POL.name !== name) return;
  POL.data = d;
  const p = {...d, politician: name};
  const isInst = d.chamber === 'Institution' || d.source === 'sec_13f';
  const isInsider = d.chamber === 'Insider';
  const has = !isInst && !isInsider && d.series && d.series.d.length > 1;
  const fol = isFollowing(name);
  const subline = isInst
    ? `<span>${esc(d.note ? 'SEC Form 13F' : 'Institution')}</span>${d.period_end ? `<span>Holdings as of ${fmtDY(d.period_end)}</span>` : ''}${d.filed ? `<span>Filed ${fmtDY(d.filed)}</span>` : ''}`
    : isInsider
    ? `<span>${esc(loc(p))}</span>`
    : `<span><i class="pty pty-${esc(d.party || '')}"></i>${esc(PARTY[d.party] || 'Unknown party')}</span>${d.chamber === 'Executive' ? `<span>${esc(loc(p))}</span>` : ''}`;
  const valueLabel = isInst ? `13F value ${d.period_end ? '<span class="est">as of ' + fmtDY(d.period_end) + '</span>' : '<span class="est">reported</span>'}` : 'Portfolio Value <span class="est">Estimate</span>';
  const noBook = isInst && !d.value;
  const valueAmt = isInst ? (d.value ? usd(d.value) : '—') : (has ? usd(d.value) : '—');
  const valueSub = isInst
    ? `<span class="when">${noBook ? (d.thin_note || 'No substantial 13F-HR table in the latest filings — a recent file was empty or a placeholder, not a $0 portfolio.') : (d.note ? esc(d.note) : 'US-listed long positions only, filed up to 45 days after quarter-end. Not a complete portfolio and not a personal account.')}</span>`
    : (has ? '' : '<span class="when">No priced stock trades to build a portfolio from.</span>');
  el.innerHTML = `
    <div class="pbar"><button class="ib" data-back aria-label="Back">${I.back}</button>
      <button class="ib fav${isFav(name) ? ' on' : ''}" id="favBtn" data-fav="${esc(name)}" aria-pressed="${isFav(name)}" aria-label="${isFav(name) ? 'Remove from' : 'Add to'} favourites">${STAR(isFav(name))}</button>
      <button class="ib bell${fol ? ' on' : ''}" id="bellBtn" aria-label="Follow">${I.bell}</button>
      <button class="ib share" id="shareBtn" aria-label="Share">${I.share}</button></div>
    <div class="phero"><div class="pimg">${portrait(name, d.bioguide, 'portrait')}</div>
      <div class="nm"><div class="eyebrow">${esc(chamberLbl(d.chamber))}${d.chamber === 'Executive' || isInst || isInsider ? '' : ' · ' + esc(loc(p))}</div><h1>${esc(name)}</h1><div class="sub">${subline}</div></div>
    </div>
    <div class="pbody">
      <div class="pv-k">${valueLabel}</div>
      <div class="pv-v" id="pvV">${valueAmt}</div>
      <div class="pv-d" id="pvD">${valueSub}</div>
      ${has ? `<div class="chart" id="chart"></div>
      <div class="rtabs" id="rtabs">${['1W', '1M', '3M', 'YTD', '1Y', '5Y', 'ALL'].map(k => `<button data-v="${k}"${k === POL.period ? ' class="on"' : ''}>${k}</button>`).join('')}</div>` : ''}
      <div class="stats">
        <div class="stat"><div class="k">Win Rate</div><div class="v">${d.win_rate != null ? d.win_rate.toFixed(1) + '%' : '—'}</div><div class="f">${d.win_n ? `${num(d.win_n)} trades, ${d.win_days}d later` : 'Needs trades 30+ days old'}</div></div>
        <div class="stat"><div class="k">Expectancy</div><div class="v ${d.edge == null ? '' : d.edge >= 0 ? 'up' : 'dn'}">${d.edge != null ? (d.edge >= 0 ? '+' : '') + d.edge.toFixed(2) + '%' : '—'}</div><div class="f">Avg move their way, ${d.win_days}d</div></div>
        <div class="stat"><div class="k">Avg Delay</div><div class="v">${d.avg_delay != null ? Math.round(d.avg_delay) + ' days' : '—'}</div><div class="f">Trade → disclosure</div></div>
        <div class="stat"><div class="k">Trades</div><div class="v">${num(d.n)}</div><div class="f"><span class="up">${num(d.buys)} buys</span> · <span style="color:var(--sell)">${num(d.sells)} sells</span></div></div>
        <div class="stat"><div class="k">Holdings</div><div class="v">${num(d.n_holdings)}</div><div class="f">Since ${fmtDY(d.first_tx)}</div></div>
      </div>
      ${has ? `<div class="h2s"><h2>If you’d copied ${esc(name.split(' ').slice(-1)[0])}</h2><small>Estimate</small></div><div class="card cpy" id="copySim">${skRows(2)}</div>` : ''}
      ${d.holdings.length && !isInst ? `<button class="btn mirror-btn" id="mirrorBtn">${I.copy}Mirror portfolio</button>` : ''}
      ${d.holdings.length ? `<div class="h2s"><h2>Current Holdings</h2><small>${num(d.n_holdings)} positions${isInst ? (d.period_end ? ' · 13F as of ' + fmtDY(d.period_end) : ' · 13F') : ' · est.'}</small></div>
      <div class="card hlist" id="holdings"></div>` : ''}
      <div class="h2s"><h2>Trades</h2><small>Newest disclosed first</small></div>
      <div class="card tlist" id="polTrades">${skRows(4)}</div>
      <button class="btn ghost full" id="polMore" hidden>Show more trades</button>
      <div class="h2s"><h2>Disclosures</h2><small id="filN"></small></div>
      <div class="card flist" id="polFilings">${skRows(2)}</div>
      <p class="note">${I.info}<span>${isInst ? 'Holdings are the fund’s latest SEC Form 13F snapshot of US-listed long positions only, filed up to 45 days after quarter-end. No shorts, most private or non-US assets, or actual trade tickets. The Public Investment Fund 13F is not PIF’s whole book and not Mohammed bin Salman’s personal account. Inferred trades are quarter-over-quarter changes only. Not investment advice.' : isInsider ? 'These are SEC Form 4 open-market buys and sells by an officer, director or 10% owner, usually disclosed within 0–2 business days. Awards, option exercises, tax withholding and derivative rows are omitted, so this is not a complete position. Not investment advice.' : `Portfolio value, holdings and returns are <b>estimates</b> rebuilt only from disclosed trades: each trade's range midpoint is turned into shares at that day's Yahoo close, and sells reduce the position. Stock held before ${fmtDY(d.first_tx)} or never disclosed isn't included. Returns are time-weighted, so new money doesn't count as a gain. Not investment advice.${d.politician === 'Donald J. Trump' ? " The President's reports are scanned PDFs read with OCR, so some trades are missing." : ''}`}</span></p>
    </div>`;
  if (has) { renderPeriod(); POL.cp = POL.cp || '1Y'; renderCopy(); }
  renderHoldings();
  loadPolTrades();
  loadFilings(name);
  renderXPosts(name);
  $('#bellBtn').onclick = () => toggleFollow(name);
  $('#shareBtn').onclick = async () => {
    const url = location.href.split('#')[0] + '#p=' + encodeURIComponent(name);
    if (navigator.share) { try { await navigator.share({title: `${name} · The Insider House`, url}); } catch (e) { /* cancelled */ } }
    else { await navigator.clipboard.writeText(url).catch(() => {}); toast('Link copied'); }
  };
  if ($('#mirrorBtn')) $('#mirrorBtn').onclick = () => openMirror();
  if (route.after === 'mirror' && d.holdings.length) openMirror();
  if (route.after === 'follow') openFollowSheet(name);
  route.after = null;
  if ($('#rtabs')) $$('#rtabs button').forEach(b => b.onclick = () => { POL.period = b.dataset.v; $$('#rtabs button').forEach(x => x.classList.toggle('on', x === b)); renderPeriod(); });
}
/* ---- copy-trade simulator: the portfolio's time-weighted index vs SPY over the same dates ---- */
let BENCH = null;
const decodePx = px => { const out = []; if (!px) return out; let ms = D(px.d0).getTime(); px.dd.forEach((x, i) => { ms += x * 864e5; out.push([new Date(ms).toISOString().slice(0, 10), px.c[i]]); }); return out; };
const CP_DAYS = {'3M': 91, '1Y': 365, '3Y': 1095, '5Y': 1826, 'ALL': 1e5};
async function renderCopy() {
  const el = $('#copySim'); if (!el) return;
  const name = POL.name, s = POL.data.series, n = s.d.length, last = s.d[n - 1];
  if (!BENCH) { try { BENCH = decodePx((await api('/api/bench')).SPY); } catch (e) { BENCH = []; } }
  if (POL.name !== name || !$('#copySim')) return;
  const k = POL.cp, since = D(last); since.setUTCDate(since.getUTCDate() - CP_DAYS[k]);
  const sIso = since.toISOString().slice(0, 10);
  let j = s.d.findIndex(x => x >= sIso); if (j < 0) j = n - 1;
  const base = j > 0 ? j - 1 : 0, startD = s.d[base], bi = j > 0 ? s.i[base] : 1;
  const amt = 10000, me = amt * s.i[n - 1] / bi;
  const at = d => { let v = null; for (const p of BENCH) { if (p[0] <= d) v = p[1]; else break; } return v; };
  const b0 = at(startD), b1 = BENCH.length ? BENCH[BENCH.length - 1][1] : null, spy = b0 && b1 ? amt * b1 / b0 : null;
  const r1 = (me / amt - 1) * 100, r2 = spy ? (spy / amt - 1) * 100 : null, diff = r2 == null ? null : r1 - r2;
  // two normalised lines
  const idx = []; for (let q = base; q < n; q++) idx.push(q);
  const step = Math.max(1, Math.floor(idx.length / 300)), pick = idx.filter((_, q) => q % step === 0 || q === idx.length - 1);
  const A = pick.map(q => amt * s.i[q] / bi), B = pick.map(q => { const v = at(s.d[q]); return v && b0 ? amt * v / b0 : null; });
  const all = A.concat(B.filter(x => x != null)), mn = Math.min(...all), mx = Math.max(...all), rr = mx - mn || 1, W = 1000, Hh = 140;
  const X = q => pick.length === 1 ? W : q / (pick.length - 1) * W, Y = v => Hh - 8 - (v - mn) / rr * (Hh - 16);
  const path = vals => vals.map((v, q) => v == null ? '' : `${q && vals[q - 1] != null ? 'L' : 'M'}${X(q).toFixed(1)},${Y(v).toFixed(1)}`).join('');
  const before = startD < s.d[0] || j === 0;
  el.innerHTML = `<div class="cp-tabs pills">${Object.keys(CP_DAYS).map(x => `<button data-v="${x}" class="${x === k ? 'on' : ''}">${x}</button>`).join('')}</div>
    <div class="cp-q">$10,000 copied ${before ? 'from their first priced trade' : 'on'} <b>${fmtDY(before ? s.d[0] : startD)}</b> would now be about</div>
    <div class="cp-rows">
      <div class="cp-r"><span class="sw me"></span><span class="l">Copying ${esc(name)}</span><b>${usd(me, 0)}</b><span class="${r1 >= 0 ? 'up' : 'dn'}">${r1 >= 0 ? '+' : ''}${pct(r1)}</span></div>
      <div class="cp-r"><span class="sw spy"></span><span class="l">S&amp;P 500 (SPY)</span><b>${spy ? usd(spy, 0) : '—'}</b><span class="${r2 == null ? '' : r2 >= 0 ? 'up' : 'dn'}">${r2 == null ? '' : (r2 >= 0 ? '+' : '') + pct(r2)}</span></div>
    </div>
    <svg class="cp-ch" viewBox="0 0 ${W} ${Hh}" preserveAspectRatio="none"><path d="${path(B)}" class="spy" vector-effect="non-scaling-stroke"/><path d="${path(A)}" class="me" vector-effect="non-scaling-stroke"/></svg>
    ${diff != null ? `<div class="cp-v ${diff >= 0 ? 'up' : 'dn'}">${diff >= 0 ? 'Beat' : 'Trailed'} the S&amp;P 500 by ${Math.abs(diff).toFixed(1)} points</div>` : ''}
    <p class="cp-f">Estimate. Each disclosed trade is copied on its trade date at the estimated price (range midpoint ÷ that day's close), using the same time-weighted return as the chart above. In reality you'd only see trades after disclosure (avg ${POL.data.avg_delay != null ? Math.round(POL.data.avg_delay) : '?'} days later); fees, taxes and dividends are ignored.</p>`;
  $$('#copySim .cp-tabs button').forEach(b => b.onclick = () => { POL.cp = b.dataset.v; renderCopy(); });
}
function headerAt(s, sl, idx) {
  const pnl = s.p[idx] - sl.bp, r = (s.i[idx] / sl.bi - 1) * 100, up = pnl >= 0;
  $('#pvV').textContent = usd(s.v[idx]);
  const label = idx === s.d.length - 1 ? ({'1W': 'Past week', '1M': 'Past month', '3M': 'Past 3 months', 'YTD': 'Year to date', '1Y': 'Past year', '5Y': 'Past 5 years', 'ALL': 'All time'}[POL.period]) : fmtDY(s.d[idx]);
  $('#pvD').innerHTML = `<span>${sgnUsd(pnl)}</span><span class="pct ${r >= 0 ? 'up' : 'dn'}">${r >= 0 ? '▲' : '▼'} ${pct(Math.abs(r))}</span><span class="when">${label}</span>`;
  return up;
}
function renderPeriod() {
  const s = POL.data.series, sl = periodSlice(s, POL.period);
  const n = s.d.length, idx = [];
  for (let k = sl.start; k < n; k++) idx.push(k);
  const step = Math.max(1, Math.floor(idx.length / 600));
  const pick = idx.filter((_, j) => j % step === 0 || j === idx.length - 1);
  const vals = pick.map(k => s.v[k]);
  const up = headerAt(s, sl, n - 1);
  const W = 1000, Hh = 260, mn = Math.min(...vals), mx = Math.max(...vals), rr = mx - mn || mx || 1;
  const X = j => pick.length === 1 ? W : j / (pick.length - 1) * W, Y = v => Hh - 14 - (v - mn) / rr * (Hh - 34);
  const pts = vals.map((v, j) => [X(j), Y(v)]);
  const col = up ? 'var(--up-l)' : 'var(--dn)';
  const ch = $('#chart');
  ch.innerHTML = `<svg viewBox="0 0 ${W} ${Hh}" preserveAspectRatio="none"><path d="${smoothPath(pts)}" stroke="${col}" stroke-width="2.2" fill="none" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>
    <span class="cdot" id="cdot" style="left:100%;top:${(pts[pts.length - 1][1] / Hh * 100).toFixed(2)}%;background:${col}"></span><span class="cursor" id="ccur" hidden></span>`;
  const move = e => {
    const r = ch.getBoundingClientRect();
    const fx = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    const j = Math.round(fx * (pick.length - 1));
    $('#cdot').style.left = (X(j) / W * 100) + '%'; $('#cdot').style.top = (pts[j][1] / Hh * 100) + '%';
    $('#ccur').hidden = false; $('#ccur').style.left = (X(j) / W * 100) + '%';
    headerAt(s, sl, pick[j]);
  };
  const leave = () => { $('#ccur').hidden = true; $('#cdot').style.left = '100%'; $('#cdot').style.top = (pts[pts.length - 1][1] / Hh * 100) + '%'; headerAt(s, sl, n - 1); };
  ch.onpointermove = move; ch.onpointerdown = move; ch.onpointerleave = leave; ch.onpointerup = e => e.pointerType !== 'mouse' && leave();
}
function renderHoldings() {
  const el = $('#holdings'); if (!el) return;
  const H = POL.data.holdings, n = POL.showAll ? Math.min(H.length, 100) : 5;
  el.innerHTML = H.slice(0, n).map(h => {
      const unlisted = h.unlisted || !h.ticker;
      const label = unlisted ? (h.name || h.title || 'Unlisted holding') : h.ticker;
      const sub = unlisted ? 'No public ticker · reported 13F value' : ((h.weight || 0).toFixed(2) + '%');
      const inner = `${logo(h.ticker, '', '', h.name || h.title || '')}
      <div><div class="tk">${esc(label)}</div><div class="w">${esc(sub)}</div></div>
      <div class="r"><div class="val">${usd(h.value)}</div><div class="g ${h.gain_pct == null ? '' : h.gain_pct >= 0 ? 'up' : 'dn'}">${h.gain_pct == null ? '' : (h.gain_pct >= 0 ? '+' : '') + pct(h.gain_pct)}</div></div>`;
      return unlisted ? `<div class="hrow">${inner}</div>` : `<button class="hrow" data-tick="${esc(h.ticker)}">${inner}</button>`;
    }).join('')
    + (H.length > 5 ? `<button class="viewall${POL.showAll ? ' open' : ''}" id="viewAll">${POL.showAll ? 'Show less' : 'View All'} ${I.chevd}</button>` : '');
  if ($('#viewAll')) $('#viewAll').onclick = () => { POL.showAll = !POL.showAll; renderHoldings(); };
}
async function loadPolTrades(append = false) {
  const name = POL.name;
  const d = await api(`/api/trades?politician=${encodeURIComponent(name)}&limit=25&offset=${POL.offset}`);
  if (POL.name !== name) return;
  d.trades.forEach(t => trades.set(t.uid, t));
  const html = d.trades.map(t => tradeRow(t, false)).join('');
  if (append) $('#polTrades').insertAdjacentHTML('beforeend', html); else $('#polTrades').innerHTML = html || empty('No trades', '');
  $('#polMore').hidden = POL.offset + 25 >= d.total;
  $('#polMore').onclick = () => { POL.offset += 25; loadPolTrades(true); };
}
async function loadFilings(name) {
  const d = await api('/api/politician?name=' + encodeURIComponent(name)).catch(() => null);
  if (!d || POL.name !== name) return;
  const F2 = d.filings.filter(f => f.url);
  $('#filN').textContent = `${F2.length} filing${F2.length === 1 ? '' : 's'}`;
  $('#polFilings').innerHTML = F2.slice(0, 8).map(f => `<a href="${esc(f.url)}" target="_blank" rel="noopener">${I.doc}<span>${esc(f.status === 'amendment' || /AMENDED/i.test(f.url) ? 'Amended report' : f.source === 'oge' ? (/annual/i.test(f.url) ? 'OGE 278e annual report' : /termination/i.test(f.url) ? 'OGE 278e termination report' : 'OGE 278-T report') : 'Periodic transaction report')}${f.n_tx ? ` · ${f.n_tx} trades` : ''}</span><span class="f">${fmtDY(f.filing_date)}</span></a>`).join('') || empty('No filing links', 'Senate trades link to the eFD search portal.');
}
function toggleFollow(name) {
  const on = !isFollowing(name);
  setFollow(name, on);
  $('#bellBtn').classList.toggle('on', on);
  if (on) openFollowSheet(name); else toast(`Unfollowed ${name}`);
}
async function openFollowSheet(name) {
  const d = POL.data && POL.data.politician === name ? POL.data : null;
  const sub = await pushSub().catch(() => null), on = !!sub && Notification.permission === 'granted';
  openSheet(`<div class="td-head">${avatar(name, d && d.bioguide)}<div><h2 style="font-size:22px">Following ${esc(name)}</h2><div class="an">Saved on this device</div></div></div>
    <div class="lock" style="margin-bottom:16px;padding:18px 14px 20px"><div class="noti"><span class="ic">${I.cap}</span><div style="flex:1;min-width:0"><div class="app"><span>The Insider House</span><span>now</span></div><div class="t">${esc(name)} disclosed new trades.</div><div class="s">Tap to see what they bought and sold.</div></div></div></div>
    ${on ? `<p class="prose">You’ll get a notification on this device when ${esc(name)} discloses new trades.${store.get('pushAll', true) ? ' (You also get every new trade; turn that off in Alerts to hear only about people you follow.)' : ''}</p>`
      : `<p class="prose">Turn on notifications to hear about ${esc(name)}’s new trades on this device.</p><button class="sbtn pc-on" id="sheetPushOn" style="height:40px;padding:0 18px">Enable notifications</button>`}`);
  if ($('#sheetPushOn')) $('#sheetPushOn').onclick = async () => { await pushEnable(); closeSheet(); };
}

/* ============ mirror calculator (screenshot 03) ============ */
function openMirror() {
  const d = POL.data; if (!d) return;
  const top = d.holdings.slice(0, 10), tw = top.reduce((a, h) => a + h.weight, 0) || 1;
  const amt0 = store.get('mirrorAmt', 1000);
  openSheet(`<div class="mir-h"><div class="k">Mirror amount</div>
      <div class="mir-amt">$<input id="mirAmt" type="text" inputmode="decimal" value="${amt0.toFixed(2)}" aria-label="Amount in dollars"></div>
      <div class="mir-who">${avatar(d.politician, d.bioguide, 'round')}${esc(d.politician)}</div></div>
    <div class="quick">${[100, 500, 1000, 5000].map(v => `<button data-amt="${v}">$${v.toLocaleString()}</button>`).join('')}</div>
    <div class="h2s" style="margin-top:8px"><h2 style="font-size:18px">Top holdings</h2><small>${top.length} of ${num(d.n_holdings)}</small></div>
    <div id="mirList"></div>
    <div class="infobox">${I.info}<span><b>Hypothetical illustration, not advice.</b> Splits your amount across their ${top.length} largest <i>estimated</i> holdings in proportion to estimated weight. Holdings are rebuilt from disclosed trade ranges and are delayed by up to 45 days. No orders are placed.</span></div>`);
  const fit = () => { const el = $('#mirAmt'); el.style.width = Math.max(3, el.value.length + 0.4) + 'ch'; };
  const draw = () => {
    fit();
    const a = Math.max(0, parseFloat(($('#mirAmt').value || '0').replace(/[^0-9.]/g, '')) || 0);
    store.set('mirrorAmt', a);
    $('#mirList').innerHTML = top.map(h => { const w = h.weight / tw; return `<div class="mrow">${logo(h.ticker)}<div style="min-width:0"><div class="tk">${esc(h.ticker)}</div><div class="hrs">${I.clock}9:30 AM – 4:00 PM ET</div></div><div class="r"><div class="a">${usd(a * w)}</div><div class="w">${(w * 100).toFixed(2)}%</div></div></div>`; }).join('');
  };
  $('#mirAmt').oninput = draw;
  $('#mirAmt').onblur = () => { const a = parseFloat($('#mirAmt').value.replace(/[^0-9.]/g, '')) || 0; $('#mirAmt').value = a.toFixed(2); fit(); };
  $$('[data-amt]').forEach(b => b.onclick = () => { $('#mirAmt').value = (+b.dataset.amt).toFixed(2); draw(); });
  draw();
}

/* ============ sheets ============ */
const SH = {closing: false, timer: 0, hash: true, drag: null};
const shRM = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.rm === '1';
function openSheet(html) {
  const w = $('#sheet'), sh = w.querySelector('.sheet');
  $('#sheetBody').innerHTML = html;
  clearTimeout(SH.timer); SH.closing = false;
  sh.style.transition = ''; sh.style.transform = ''; w.style.transition = ''; w.style.opacity = '';
  document.body.style.overflow = 'hidden';
  if (w.hidden) {  // fresh open: start off-screen, then spring in (reopening mid-close reverses from where it is)
    w.classList.remove('open'); w.hidden = false; void sh.offsetHeight;
    if (shRM()) w.classList.add('open'); else requestAnimationFrame(() => requestAnimationFrame(() => { if (!SH.closing) w.classList.add('open'); }));
  } else w.classList.add('open');
  sh.scrollTop = 0;
}
function closeSheet(updateHash = true) {
  const w = $('#sheet');
  if (w.hidden || SH.closing) return;
  SH.closing = true; SH.hash = updateHash;
  const sh = w.querySelector('.sheet');
  sh.style.transition = ''; sh.style.transform = ''; w.style.transition = ''; w.style.opacity = '';
  w.classList.remove('open');
  const fin = () => { if (!SH.closing) return; SH.closing = false; sheetFinish(); };
  if (shRM()) fin(); else { clearTimeout(SH.timer); SH.timer = setTimeout(fin, 420); }
}
function sheetFinish() {
  const w = $('#sheet');
  w.hidden = true; document.body.style.overflow = '';
  const h = decodeURIComponent(location.hash.slice(1));
  if (SH.hash && (h.startsWith('t=') || h.startsWith('x='))) history.back();
}
/* drag-to-dismiss from the grab handle / top of the sheet */
(() => {
  const w = $('#sheet'), sh = w.querySelector('.sheet');
  sh.addEventListener('pointerdown', e => {
    if (e.button || SH.closing || !w.classList.contains('open')) return;
    const r = sh.getBoundingClientRect();
    const onHandle = e.target.closest('.grab') || (e.clientY - r.top < 44 && !e.target.closest('button,a,input,select'));
    if (!onHandle || sh.scrollTop > 0) return;
    SH.drag = {id: e.pointerId, y0: e.clientY, y: e.clientY, t: performance.now(), v: 0, dy: 0, on: false};
  });
  sh.addEventListener('pointermove', e => {
    const g = SH.drag; if (!g || g.id !== e.pointerId) return;
    const dy = e.clientY - g.y0;
    if (!g.on) {
      if (dy < 6) { if (dy < -6) SH.drag = null; return; }
      g.on = true; try { sh.setPointerCapture(e.pointerId); } catch (_) {}
      sh.style.transition = 'none'; w.style.transition = 'none'; sh.classList.add('dragging');
    }
    const now = performance.now(), dt = now - g.t;
    if (dt > 0) g.v = (e.clientY - g.y) / dt;
    g.y = e.clientY; g.t = now;
    g.dy = Math.max(0, dy);
    sh.style.transform = 'translateY(' + g.dy + 'px)';
    w.style.opacity = String(Math.max(0.15, 1 - g.dy / (sh.offsetHeight || 1)));
    if (e.cancelable) e.preventDefault();
  }, {passive: false});
  const end = (e, cancel) => {
    const g = SH.drag; if (!g || g.id !== e.pointerId) return;
    SH.drag = null; if (!g.on) return;
    sh.classList.remove('dragging');
    sh.style.transition = ''; w.style.transition = '';
    const stale = performance.now() - g.t > 80;
    if (!cancel && (g.dy > sh.offsetHeight * 0.25 || (!stale && g.v > 0.6 && g.dy > 24))) {
      // close, continuing from where the finger left the sheet
      const from = g.dy, op = w.style.opacity;
      sh.style.transform = ''; w.style.opacity = '';
      closeSheet();
      sh.style.transition = 'none'; sh.style.transform = 'translateY(' + from + 'px)'; w.style.transition = 'none'; w.style.opacity = op;
      void sh.offsetHeight;
      sh.style.transition = ''; sh.style.transform = ''; w.style.transition = ''; w.style.opacity = '';
    } else {  // snap back
      sh.style.transform = ''; w.style.opacity = '';
    }
  };
  sh.addEventListener('pointerup', e => end(e, false));
  sh.addEventListener('pointercancel', e => end(e, true));
})();
function rangeBar(t) {
  const close = t.est_price;
  if (close == null) return `<div class="rng none">${!t.ticker ? (t.asset_type === 'BOND' ? 'Bond, no market price' : 'Not exchange-listed') : 'No price for that day'}</div>`;
  const lo = t.day_low ?? close, hi = t.day_high ?? close;
  const nowT = t.cur_price != null && t.pct_since != null ? close * (1 + t.pct_since / 100) : null;
  const pts = [lo, hi, close].concat(nowT != null ? [nowT] : []);
  let mn = Math.min(...pts), mx = Math.max(...pts);
  const pad = (mx - mn) * 0.08 || close * 0.01; mn -= pad; mx += pad;
  const x = v => ((v - mn) / (mx - mn) * 100).toFixed(2) + '%';
  const dir = t.pct_since != null ? (t.pct_since >= 0 ? 'up' : 'dn') : '';
  return `<div class="rng"><div class="vals"><span><b>${usd(close)}</b>close${t.est_date && t.est_date !== t.tx_date ? ` · ${fmtD(t.est_date)}` : ''}</span>${nowT != null ? `<span>now ${usd(t.cur_price)}</span>` : ''}</div>
    <div class="bar"><span class="day" style="left:${x(lo)};width:calc(${x(hi)} - ${x(lo)})"></span>${nowT != null ? `<span class="link ${dir}" style="left:${x(Math.min(close, nowT))};width:calc(${x(Math.max(close, nowT))} - ${x(Math.min(close, nowT))})"></span><span class="now" style="left:${x(nowT)}"></span>` : ''}<span class="cl" style="left:${x(close)}"></span></div>
    <div class="lh"><span>Day low ${usd(lo)}</span><span>Day high ${usd(hi)}</span></div></div>`;
}
async function openTrade(uid) {
  let t = trades.get(uid);
  if (!t) { try { t = await api('/api/trade?uid=' + encodeURIComponent(uid)); trades.set(uid, t); } catch (e) { location.hash = ''; return; } }
  if (!route.cur) { showView('home'); route.cur = 'home'; loadHome(); }
  const close = t.est_price, lo = t.day_low ?? close, hi = t.day_high ?? close;
  const sh = close != null && t.amount_low ? [t.amount_low / hi, (t.amount_high || t.amount_low) / lo] : null;
  const k = t.pct_since != null ? 1 + t.pct_since / 100 : null;
  openSheet(`<div class="td-head">${logo(t.ticker, t.asset_type, '', assetName(t))}<div style="min-width:0"><h2>${esc(t.ticker || cleanAsset(t).slice(0, 34))}</h2><div class="an">${esc(t.ticker ? assetName(t) : t.tx_type)}</div></div><div style="margin-left:auto">${sideTag(t)}</div></div>
    <button class="who" data-pol="${esc(t.politician)}">${avatar(t.politician, t.bioguide)}<span><div class="nm">${esc(t.politician)}</div><div class="mt">${esc(metaShort(t))}</div></span></button>
    ${overlap(t) ? `<div class="card ovcard">${ovExplain(t, overlap(t))}</div>` : ''}
    <div class="card" style="padding:16px;margin-top:16px"><div class="mute" style="font-size:13px">Estimated price on ${fmtDY(t.tx_date)}</div>${rangeBar(t)}</div>
    <div class="kv">
      <div><div class="k">Amount disclosed</div><div class="v">${esc(amtShort(t))}</div><div class="f">Midpoint ${money(mid(t))}</div></div>
      <div><div class="k">Implied shares</div><div class="v">${sh ? `${num(sh[0])}–${num(sh[1])}` : '—'}</div><div class="f">${sh ? 'Range ÷ day high / low' : 'Needs a trade-day price'}</div></div>
      <div><div class="k">Since the trade</div><div class="v ${t.pct_since == null ? '' : t.pct_since >= 0 ? 'up' : 'dn'}">${t.pct_since != null ? (t.pct_since >= 0 ? '+' : '') + t.pct_since.toFixed(2) + '%' : '—'}</div><div class="f">${t.cur_price != null ? `Now ${usd(t.cur_price)}` : ''}</div></div>
      <div><div class="k">Same shares today</div><div class="v">${k && t.amount_low ? `${money(t.amount_low * k)}–${money((t.amount_high || t.amount_low) * k)}` : '—'}</div><div class="f">Estimate</div></div>
      <div><div class="k">Traded</div><div class="v">${fmtDY(t.tx_date)}</div><div class="f">${ago(t.tx_date)}</div></div>
      <div><div class="k">Disclosed</div><div class="v">${fmtDY(t.disclosure_date)}</div><div class="f">${t.lag_days != null ? `${t.lag_days} days later${t.lag_days > 45 ? ' (late)' : ''}` : ''}</div></div>
      <div><div class="k">Owner</div><div class="v">${esc(t.owner || 'Self')}</div><div class="f">${esc(t.tx_type || '')}</div></div>
      <div><div class="k">Day open / close</div><div class="v">${t.day_open != null ? `${usd(t.day_open)} / ${usd(close)}` : '—'}</div><div class="f">Yahoo daily bar</div></div>
    </div>
    ${t.ticker ? '' : `<p class="note">${esc(cleanAsset(t))}</p>`}
    ${t.description ? `<p class="note">${esc(t.description)}</p>` : ''}
    <div class="infobox">${I.info}<span>Prices are estimates from Yahoo Finance daily data for the trade date: any fill that day was between the low and high, and the close is our single best guess. Disclosures only give dollar ranges.</span></div>
    <div class="btns"><a class="btn" href="${esc(t.url || '#')}" target="_blank" rel="noopener">${I.doc}Original filing</a>${t.ticker ? `<button class="btn ghost" data-tick="${esc(t.ticker)}">All ${esc(t.ticker)} trades</button>` : ''}</div>`);
}
/* ============ stock page ============ */
const ST = {t: null, s: null, rows: [], total: 0, range: '1Y', pts: [], shown: 15, mb: {}};
const openTicker = tk => { location.hash = 't=' + encodeURIComponent(tk); };
async function openStock(tk) {
  tk = decodeURIComponent(tk).toUpperCase(); ST.t = tk; ST.shown = 15; ST.range = '1Y';
  const el = $('#v-stock'), enc = encodeURIComponent(tk);
  el.innerHTML = `<div class="mbp-top"><button class="ib" data-back aria-label="Back">${I.back}</button></div>
    <div class="st-head">${logo(tk)}<div><h1>${esc(tk)}</h1><div class="mute" id="stName">Loading…</div></div></div><div class="sk-card" style="height:260px;margin-top:16px"></div>`;
  let s, d;
  try { [s, d] = await Promise.all([api('/api/stock?ticker=' + enc), api(`/api/trades?ticker=${enc}&limit=2000`)]); }
  catch (e) { el.innerHTML += empty('Could not load', esc(String(e.message || e))); if (ST.t === tk && CAO_TICKERS.has(tk)) { el.insertAdjacentHTML('beforeend', '<section class="cao-detail" id="stCao"></section>'); fillCao($('#stCao'), tk); } return; }
  if (ST.t !== tk) return;
  d.trades.forEach(t => trades.set(t.uid, t));
  ST.s = s; ST.rows = d.trades; ST.total = d.total; ST.pts = [];
  if (s.px) { let ms = D(s.px.d0).getTime(); s.px.dd.forEach((x, i) => { ms += x * 864e5; ST.pts.push([new Date(ms).toISOString().slice(0, 10), s.px.c[i]]); }); }
  ST.mb = {};
  await Promise.all(['90', '365'].map(async w => { try { const m = await api(`/api/most_bought?days=${w}&etf=1`); const i = m.items.findIndex(x => x.ticker === tk); if (i >= 0) ST.mb[w] = {rank: i + 1, ...m.items[i]}; } catch (e) {} }));
  if (ST.t === tk) renderStock();
  atLoad().then(() => {  // subtle consensus target pill -> opens the in-app analyst targets sheet
    const box = $('#stAt'); if (!box || ST.t !== tk) return;
    const x = ((AT.d && AT.d.items) || []).find(i => i.t === tk);
    if (x) box.innerHTML = `<button type="button" class="at-pill" data-at="${esc(tk)}">Analyst avg target <b>${atPx(x.mean)}</b> <span class="${x.up >= 0 ? 'c' : 'p'}">${atPct(x.up)}</span></button>`;
  });
}
const ST_RANGES = {'3M': 91, '1Y': 365, '3Y': 1095, 'ALL': 1e5};
function stRange() {
  const P = ST.pts; if (!P.length) return [];
  const since = daysAgoISO(ST_RANGES[ST.range]);
  const r = P.filter(p => p[0] >= since);
  return r.length > 1 ? r : P.slice(-2);
}
function stockChart(w) {
  const P = stRange(), h = 230, pt = 14, pb = 24, pl = 4, pr = 46;
  if (P.length < 2) return `<div class="empty"><b>No price history</b>Yahoo has no daily prices for this ticker.</div>`;
  const t0 = D(P[0][0]).getTime(), t1 = D(P[P.length - 1][0]).getTime();
  const lo = Math.min(...P.map(p => p[1])), hi = Math.max(...P.map(p => p[1])), pad = (hi - lo) * 0.08 || hi * 0.05;
  const X = d => pl + (D(d).getTime() - t0) / Math.max(1, t1 - t0) * (w - pl - pr), Y = v => pt + (1 - (v - lo + pad) / (hi - lo + 2 * pad)) * (h - pt - pb);
  const up = P[P.length - 1][1] >= P[0][1], col = up ? 'var(--up)' : 'var(--dn)';
  const line = P.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join('');
  const area = `${line}L${X(P[P.length - 1][0]).toFixed(1)},${h - pb}L${X(P[0][0]).toFixed(1)},${h - pb}Z`;
  const idx = new Map(P.map(p => [p[0], p[1]]));
  const near = d => { if (idx.has(d)) return idx.get(d); let best = null; for (const p of P) { if (p[0] <= d) best = p[1]; else break; } return best ?? P[0][1]; };
  const g = new Map();
  ST.rows.forEach(t => { if (!t.tx_date || t.tx_date < P[0][0] || t.tx_date > P[P.length - 1][0] || (t.side !== 'buy' && t.side !== 'sell')) return;
    const k = t.tx_date + '|' + t.side; if (!g.has(k)) g.set(k, {d: t.tx_date, side: t.side, rows: []}); g.get(k).rows.push(t); });
  ST.groups = [...g.values()].sort((a, b) => a.d < b.d ? -1 : 1);
  const mk = ST.groups.map((m, i) => { const v = m.rows[0].est_price || near(m.d), r = 4.5 + Math.min(4, Math.log2(m.rows.length));
    return `<circle class="mk ${m.side}" data-mk="${i}" cx="${X(m.d).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="${r.toFixed(1)}"/>`; }).join('');
  const ticks = [0, 0.33, 0.66, 1].map(f => { const t = new Date(t0 + f * (t1 - t0)), iso = t.toISOString().slice(0, 10);
    return `<text x="${(pl + f * (w - pl - pr)).toFixed(1)}" y="${h - 6}" text-anchor="${f === 0 ? 'start' : f === 1 ? 'end' : 'middle'}">${ST.range === '3M' ? fmtD(iso) : D(iso).toLocaleDateString('en-US', {month: 'short', year: '2-digit', timeZone: 'UTC'})}</text>`; }).join('');
  const yl = [hi, (hi + lo) / 2, lo].map(v => `<text x="${w - 2}" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end">${usd(v, v >= 1000 ? 0 : 2)}</text><line x1="${pl}" x2="${w - pr + 4}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}"/>`).join('');
  return `<svg class="stc" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><defs><linearGradient id="stg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${up ? '#22c55e' : '#ef4444'}" stop-opacity=".22"/><stop offset="1" stop-color="${up ? '#22c55e' : '#ef4444'}" stop-opacity="0"/></linearGradient></defs>
    <g class="grid">${yl}</g><path d="${area}" fill="url(#stg)"/><path d="${line}" fill="none" stroke="${col}" stroke-width="2" stroke-linejoin="round"/>${mk}<g class="ax">${ticks}</g></svg>`;
}
function stockPop(i, pop = '#stPop') {
  const m = ST.groups[i]; if (!m) return;
  const rows = m.rows.slice(0, 6);
  $(pop).innerHTML = `<div class="sp-h"><span class="side ${m.side}">${m.side === 'buy' ? 'Bought' : 'Sold'}</span> ${fmtDY(m.d)}${m.rows.length > 1 ? ` · ${m.rows.length} trades` : ''}<button class="sp-x" aria-label="Close">×</button></div>`
    + rows.map(t => `<button class="sp-r" data-trade="${esc(t.uid)}">${avatar(t.politician, t.bioguide, 'round')}<span class="n">${esc(t.politician)}</span><span class="a">${amtShort(t)}</span></button>`).join('')
    + (m.rows.length > 6 ? `<div class="sp-more">+${m.rows.length - 6} more in the list below</div>` : '');
  $(pop).hidden = false;
  $(pop + ' .sp-x').onclick = () => { $(pop).hidden = true; };
}
const watching = () => store.get('watch', []);
function setWatch(tk, on) {
  const w = watching().filter(x => x !== tk); if (on) w.unshift(tk);
  store.set('watch', w); pushRefresh(true);
  toast(on ? `Watching ${tk}` : `Removed ${tk} from watchlist`);
}
/* ============ Cheif Analysis Officer's Analysis ============ */
const CAO_TICKERS = new Set(["IESC","POWL","VICR","STRL","NVT","ERO","HBM","MP","USAR","CRML","PEGA","PATH","DRS","CW","KGC","AGI","TER","CGNX","TEM","CRSP","ENS","ESI","BWXT","CCJ","INFY","MMYT","PODD","GMED","XYL","WMS","FSLR","NXT","AMSC","GFUZ","AAF.L","VEON"]);
let caoData = null;
function loadCao() {
  if (!caoData) {
    const src = document.querySelector('script[src^="static/app.js"]');
    const v = src ? new URL(src.src, location.href).search : '';
    caoData = fetch('./static/cao-recommendations.json' + v, {cache:'no-cache'}).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(d => (caoData = d)).catch(() => { caoData = null; return null; });
  }
  return Promise.resolve(caoData);
}
function caoHtml(d, tk) {
  const s = d && Object.prototype.hasOwnProperty.call(d.stocks, tk) ? d.stocks[tk] : null;
  if (!s) return '';
  const t = d.themes.find(x => x.id === s.themeId) || {};
  const has = v => v !== undefined && v !== null && v !== '';
  const row = (label, value) => has(value) ? '<div><dt>' + esc(label) + '</dt><dd>' + esc(value) + '</dd></div>' : '';
  const block = (label, value) => has(value) ? '<div class="cao-block"><h3>' + esc(label) + '</h3>' +
    (Array.isArray(value) ? '<ul>' + value.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '<p>' + esc(value) + '</p>') + '</div>' : '';
  return '<div class="sec-h"><h2>Cheif Analysis Officer\'s Analysis</h2></div>' +
    '<div class="card cao-analysis">' +
    '<p class="cao-sub">' + esc(s.name + ' (' + s.ticker + (s.exchange ? ' · ' + s.exchange : '') + ')') + ' · Report prices from ' + esc(d.asOf) + '</p>' +
    '<dl class="cao-facts">' +
    row('Theme', t.title || s.themeName) + row('Time horizon', s.horizon) +
    row('Risk-adjusted rank', s.topRank ? '#' + s.topRank + ' of the top 10' : '') +
    row('Risk rating', s.risk) +
    row('Price (' + d.asOf + ')', has(s.price) ? s.price + (has(s.pctBelowHigh) ? ' (' + s.pctBelowHigh + ' vs 52w high ' + s.high52 + ')' : '') : '') +
    row('Market cap', s.marketCap) +
    row('Revenue & YoY growth', has(s.revenue) ? s.revenue + ' (' + s.revGrowth + ' YoY)' : '') +
    row('Profit & net margin', has(s.netIncome) ? s.netIncome + ' (' + s.profitMargin + ')' : '') +
    row('Valuation', s.valuation || s.valuationShort) +
    row('Balance sheet', s.cashVsDebt) + row('Free cash flow (TTM)', s.fcf) + '</dl>' +
    block('What it does', s.whatItDoes) + block('Future projects & upcoming catalysts', s.catalysts) +
    '<div class="cao-cases"><div>' + block('Why it could rise a lot', s.whyItCouldRise && s.whyItCouldRise.length ? s.whyItCouldRise : '') + '</div>' +
    '<div>' + block('Main risks', s.risks && s.risks.length ? s.risks : '') + '</div></div>' +
    '<div class="cao-estimate">' + block('Simple worked example (my own estimate)', s.estNote) +
    '<dl class="cao-facts">' + row('Recorded estimate range (low–high)', has(s.estLow) && has(s.estHigh) ? '£' + s.estLow + '–£' + s.estHigh : '') +
    row('Midpoint estimate', has(s.estMid) ? '£' + s.estMid : '') + '</dl></div>' +
    block('Theme outlook' + (t.horizon ? ' · expected boom window: ' + t.horizon : ''), t.intro) +
    '<div class="cao-links"><a class="cao-report" href="' + esc(d.report) + '" target="_blank" rel="noopener noreferrer">Open full report <span aria-hidden="true">↗</span></a>' +
    (s.url ? '<a class="more-link" href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">Research on StockAnalysis</a>' : '') + '</div>' +
    '</div>';
}
function fillCao(box, tk) {
  if (!box) return;
  const put = d => {
    if (!box.isConnected || ST.t !== tk || !d) return;
    if (!box.firstChild) box.innerHTML = caoHtml(d, tk);
    const s = d.stocks[tk], n = $('#v-stock .st-t .mute');
    if (s && n && !n.textContent.trim()) n.textContent = s.name;
  };
  if (caoData && typeof caoData.then !== 'function') put(caoData);
  else loadCao().then(put);
}

function caoRow(s, n) {
  const mid = s.estMid != null ? '£' + esc(s.estMid) : '';
  return '<button type="button" class="mbrow" data-tick="' + esc(s.ticker) + '"><span class="rk">' + String(n).padStart(2, '0') + '</span>' + logo(s.ticker, '', '', s.name || '') +
    '<div class="mbmid"><div class="tk">' + esc(s.ticker) + '</div><div class="nm">' + esc(s.name || '') + '</div></div>' +
    '<div class="r"><div class="val">' + mid + '</div><div class="g mute">' + (mid ? '3Y est.' : esc(s.risk || '')) + '</div></div>' +
    '<div class="mbwho"><span>' + esc(s.themeName || '') + '</span></div></button>';
}
async function loadCaoHome() {
  const list = $('#caoList');
  if (list.dataset.loaded) return;
  const d = await loadCao();
  if (!d) { list.innerHTML = empty('Could not load', 'The report could not be loaded. Try again later.'); return; }
  const stocks = Object.values(d.stocks);
  const ranked = stocks.filter(s => s.topRank).sort((a, b) => a.topRank - b.topRank);
  const ordered = ranked.concat(stocks.filter(s => !s.topRank));
  const rank = new Map(ordered.map((s, i) => [s.ticker, i + 1]));
  const top = ranked.slice(0, 5), topSet = new Set(top.map(s => s.ticker));
  list.innerHTML = top.map(s => caoRow(s, rank.get(s.ticker))).join('');
  $('#caoAll').innerHTML = d.themes.map(t => {
    const rest = ordered.filter(s => s.themeId === t.id && !topSet.has(s.ticker));
    if (!rest.length) return '';
    return '<div class="cao-group"><h3 class="mb-sub">' + esc(t.title) + '</h3><div class="tlist card mblist">' +
      rest.map(s => caoRow(s, rank.get(s.ticker))).join('') + '</div></div>';
  }).join('');
  list.dataset.loaded = '1';
}
$('#caoMore').onclick = () => {
  const all = $('#caoAll'), open = all.hidden;
  all.hidden = !open;
  $('#caoMore').textContent = open ? 'Show top 5' : 'See all 36 picks';
  $('#caoMore').setAttribute('aria-expanded', String(open));
};

function renderStock() {
  const s = ST.s, tk = ST.t, R = ST.rows, t0 = R[0] || {};
  const name = t0.company || cleanAsset(t0) || '', P = stRange(), cur = t0.cur_price ?? (ST.pts.length ? ST.pts[ST.pts.length - 1][1] : null);
  const ch = P.length > 1 ? (P[P.length - 1][1] / P[0][1] - 1) * 100 : null;
  const yr = daysAgoISO(365), R1 = R.filter(t => (t.tx_date || '') >= yr);
  const buyers = new Set(R1.filter(t => t.side === 'buy').map(t => t.politician)).size, sellers = new Set(R1.filter(t => t.side === 'sell').map(t => t.politician)).size;
  const H = s.holders || [], hv = H.reduce((a, h) => a + h.value, 0);
  const mb = w => ST.mb[w] ? `<b>#${ST.mb[w].rank}</b><span>${ST.mb[w].n_pols} politician${ST.mb[w].n_pols === 1 ? '' : 's'} · ${ST.mb[w].n_buys} buys</span>` : `<b>—</b><span>not bought</span>`;
  $('#v-stock').innerHTML = `<div class="mbp-top"><button class="ib" data-back aria-label="Back">${I.back}</button></div>
    <div class="st-head">${logo(tk, '', '', name)}<div class="st-t"><h1>${esc(tk)}</h1><div class="mute">${esc(name)}</div></div><button class="st-star ${watching().includes(tk) ? 'on' : ''}" id="stStar" aria-label="Watch ${esc(tk)}">${STAR(watching().includes(tk))}<span>${watching().includes(tk) ? 'Watching' : 'Watch'}</span></button></div>
    <div id="stAt"></div>
    <div class="st-px"><b>${cur != null ? usd(cur) : '—'}</b>${ch != null ? `<span class="${ch >= 0 ? 'up' : 'dn'}">${ch >= 0 ? '▲' : '▼'} ${Math.abs(ch).toFixed(2)}% <small class="mute">${ST.range === 'ALL' ? 'all' : ST.range}</small></span>` : ''}</div>
    ${(() => { const ds = EARN.m[tk.replace('-', '.')] || [], td = todayISO(), past = ds.filter(d => d <= td), next = ds.find(d => d > td); return ds.length ? `<p class="st-earn"><span>Earnings</span>${past.length ? `last ${fmtDY(past[past.length - 1])}` : ''}${past.length && next ? ' · ' : ''}${next ? `next <b>${fmtDY(next)}</b>` : ''}</p>` : ''; })()}
    <div class="card st-chart"><div id="stChart"></div><div class="st-pop card" id="stPop" hidden></div>
      <div class="st-leg"><span><i class="b"></i>Politician buy</span><span><i class="s"></i>Sell</span><span class="mute">Tap a dot</span></div></div>
    <div class="pills st-rng" id="stRange">${Object.keys(ST_RANGES).filter(k => k !== 'EV').map(k => `<button data-v="${k}" class="${k === ST.range ? 'on' : ''}">${k}</button>`).join('')}</div>
    <div class="st-stats">
      <div class="card"><div class="k">Most bought 90D</div>${mb('90')}</div>
      <div class="card"><div class="k">Most bought 1Y</div>${mb('365')}</div>
      <div class="card"><div class="k">Trades · last 1Y</div><b>${num(R1.length)}</b><span>${buyers} buying · ${sellers} selling</span></div>
      <div class="card"><div class="k">Est. held by</div><b>${H.length}</b><span>${H.length ? money(hv) + ' est.' : 'nobody (from disclosures)'}</span></div>
    </div>
    <div class="sec-h"><h2>Estimated holders</h2><small class="mute">${H.length}</small></div>
    <div class="card tlist">${H.length ? H.slice(0, 12).map(h => `<button class="hrow" data-pol="${esc(h.politician)}">${avatar(h.politician, h.bioguide, 'round')}
      <div><div class="tk" style="font-size:15px">${esc(h.politician)}</div><div class="w">${esc(h.party || '')}${h.chamber ? ' · ' + esc(h.chamber) : ''} · ${num(h.shares)} sh</div></div>
      <div class="r"><div class="val">${money(h.value)}</div><div class="g ${h.gain_pct == null ? '' : h.gain_pct >= 0 ? 'up' : 'dn'}">${h.gain_pct == null ? '' : (h.gain_pct >= 0 ? '+' : '') + pct(h.gain_pct)}</div></div></button>`).join('')
      : empty('No estimated holders', 'Nobody holds it according to the disclosed trades.')}</div>
    <div class="sec-h"><h2>Recent trades</h2><small class="mute">${num(ST.total)}</small></div>
    <div class="card tlist" id="stTrades">${R.slice(0, ST.shown).map(t => tradeRow(t)).join('') || empty('No trades', '')}</div>
    ${R.length > ST.shown ? `<button class="viewall more-btn" id="stMore">See more trades</button>` : ''}
    ${CAO_TICKERS.has(tk) ? '<section class="cao-detail" id="stCao"></section>' : ''}<p class="fine">Prices are Yahoo Finance daily closes. Dots are politicians' trades by trade date at the estimated price; holdings are estimates rebuilt from disclosed ranges.</p>`;
  const draw = () => { const el = $('#stChart'); if (el) el.innerHTML = stockChart(Math.max(280, el.clientWidth)); };
  draw();
  $('#stChart').onclick = e => { const c = e.target.closest('[data-mk]'); if (c) stockPop(+c.dataset.mk); };
  $$('#stRange button').forEach(b => b.onclick = () => { ST.range = b.dataset.v; renderStock(); });
  if ($('#stMore')) $('#stMore').onclick = () => { ST.shown += 30; renderStock(); };
  $('#stStar').onclick = () => { setWatch(tk, !watching().includes(tk)); renderStock(); };
  if (CAO_TICKERS.has(tk)) fillCao($('#stCao'), tk);
}
addEventListener('resize', () => { if (route.cur === 'stock' && ST.s && $('#stChart')) $('#stChart').innerHTML = stockChart(Math.max(280, $('#stChart').clientWidth)); });

/* ============ alerts (screenshot 06) ============ */
/* ============ native Web Push (see webpush.py) ============ */
const PUSH_KEY = 'BFR_8mhNgGoPpD-5cQIyJmoyC5dCsW3gk38_4cUh0h9MJhxZ7_bn9Hj3uwKVALUsrX1j80doKWHMJmZ3cVivd9Y';
const PUSH_TOPIC = 'https://ntfy.sh/bh-subs-0ddc01105a955b4f';
const pushOK = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const b64u = s => { const p = '='.repeat((4 - s.length % 4) % 4), b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(b, c => c.charCodeAt(0)); };
async function pushSub() { if (!pushOK()) return null; const r = await navigator.serviceWorker.getRegistration(); return r ? r.pushManager.getSubscription() : null; }
async function pushPublish(sub, off, test) {
  const body = {v: 1, test: !!test, sub: sub.toJSON(), all: store.get('pushAll', true), daily: store.get('pushDaily', true), weekly: store.get('pushWeekly', true), follows: following(), watch: store.get('watch', []), unusual: store.get('pushUnusual', true), off: !!off};
  const r = await fetch(PUSH_TOPIC, {method: 'POST', body: JSON.stringify(body)});
  if (!r.ok) throw new Error('register ' + r.status);
  store.set('pushPub', Date.now());
}
async function pushEnable() {
  if (!pushOK()) return toast('This browser can’t receive notifications');
  const reg = await navigator.serviceWorker.getRegistration();
  if (!reg) return toast('Install the app from wajeehk.github.io/congress-trades first');
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') { toast('Notifications are blocked. Allow them in site settings.'); renderAlerts(); return; }
  try {
    const sub = (await reg.pushManager.getSubscription()) || await reg.pushManager.subscribe({userVisibleOnly: true, applicationServerKey: b64u(PUSH_KEY)});
    await pushPublish(sub);
    toast('Notifications on');
  } catch (e) { toast('Could not enable: ' + (e.message || e)); }
  renderAlerts();
}
async function pushDisable() {
  const sub = await pushSub();
  if (sub) { try { await pushPublish(sub, true); } catch (e) {} await sub.unsubscribe(); }
  toast('Notifications off'); renderAlerts();
}
async function pushRefresh(force) {  // keep the server-side list current (follows changed, or daily heartbeat)
  try { const sub = await pushSub(); if (sub && Notification.permission === 'granted' && (force || Date.now() - store.get('pushPub', 0) > 6 * 3600e3)) await pushPublish(sub); } catch (e) {}
}
async function pushTest() {  // local notification now (permission + service worker), then a real server push within the hour
  let step = 'start';
  const T = (p, ms) => Promise.race([p, new Promise((_, rj) => setTimeout(() => rj(new Error('timed out after ' + ms / 1000 + 's')), ms))]);
  try {
    step = 'browser support'; if (!pushOK()) throw new Error('this browser has no push support');
    step = 'notification permission'; if (Notification.permission !== 'granted') throw new Error('not allowed: Chrome → Site settings → Notifications → allow wajeehk.github.io, then tap Enable notifications');
    step = 'service worker'; const reg = await T(navigator.serviceWorker.ready, 8000);
    step = 'push subscription'; const sub = await reg.pushManager.getSubscription(); if (!sub) throw new Error('no subscription: tap Turn off then Enable notifications');
    step = 'local notification'; await T(reg.showNotification('The Insider House', {body: 'Test: this device can show notifications. A real push from the server follows within the hour.', icon: './static/icon-192.png', badge: './static/badge-96.png', tag: 'localtest'}), 8000);
    step = 'registering with the alert server'; await T(pushPublish(sub, false, true), 20000);
    toast('Test shown ✓ and registered ✓. A server push follows with the next refresh (within an hour).');
  } catch (e) { toast('Test failed at "' + step + '": ' + (e.message || e)); }
}
async function pushCard() {
  if (!pushOK()) return `<div class="card pushcard"><div class="pc-t"><b>Phone notifications</b><p>This browser can’t receive web notifications. On iPhone you need iOS 16.4+ and must add the app to your Home Screen first.</p></div></div>`;
  const reg = await navigator.serviceWorker.getRegistration();
  if (!reg) return `<div class="card pushcard"><div class="pc-t"><b>Phone notifications</b><p>Open <a href="https://wajeehk.github.io/congress-trades/" style="text-decoration:underline">wajeehk.github.io/congress-trades</a> and install it to get notifications.</p></div></div>`;
  const sub = await reg.pushManager.getSubscription(), perm = Notification.permission, on = !!sub && perm === 'granted', all = store.get('pushAll', true), n = following().length;
  if (!on) return `<div class="card pushcard"><div class="pc-t"><b>Phone notifications</b><p>${perm === 'denied' ? 'Notifications are blocked for this site. Allow them in your browser’s site settings, then tap Enable.' : 'Get a notification on this device the moment new trades are disclosed. No extra app needed.'}</p></div><button class="sbtn pc-on" id="pushOn">Enable notifications</button></div>`;
  return `<div class="card pushcard on"><div class="pc-t"><b>Notifications are on</b><p>${all ? 'Every new trade' : (n || watching().length) ? `Only ${[n ? `the ${n} ${n === 1 ? 'person' : 'people'} you follow` : '', watching().length ? `trades in your ${watching().length} watched ticker${watching().length === 1 ? '' : 's'}` : ''].filter(Boolean).join(' and ')}` : 'Nothing yet: follow someone, watch a stock or turn on all trades'} · this device</p></div>
    <label class="pc-row"><span>All new trades</span><input type="checkbox" id="pushAll" ${all ? 'checked' : ''}></label>
    <label class="pc-row"><span>Daily recap<small class="mute">Around 18:00 UK: biggest buys, sells and hidden gems</small></span><input type="checkbox" id="pushDaily" ${store.get('pushDaily', true) ? 'checked' : ''}></label>
    <label class="pc-row"><span>Weekly recap<small class="mute">Sundays around 18:00 UK</small></span><input type="checkbox" id="pushWeekly" ${store.get('pushWeekly', true) ? 'checked' : ''}></label>
    <label class="pc-row"><span>Unusual activity<small class="mute">Clusters of 3+ buyers and $250K+ trades</small></span><input type="checkbox" id="pushUnusual" ${store.get('pushUnusual', true) ? 'checked' : ''}></label>
    <div class="pc-row"><span>People you follow</span><span class="mute">${n} ${n === 1 ? 'person' : 'people'} · tap the bell on a politician</span></div>
    <div class="pc-row"><span>Watchlist</span><span class="mute">${watching().length} ticker${watching().length === 1 ? '' : 's'} · tap the star on a stock</span></div>
    <div class="pc-btns"><button class="chip-btn" id="pushTest">Send test notification</button><button class="chip-btn" id="pushOff">Turn off</button></div></div>`;
}
async function renderAlerts() {
  const s = statusData || {};
  const fol = following();
  const pfs = await portfolios();
  const now = new Date();
  const newest = (s.sources || []).map(x => x.newest_disclosure).sort().pop();
  const by = c => (s.sources || []).filter(x => x.chamber === c).reduce((a, x) => a + x.n, 0);
  const sample = fol[0] || 'Nancy Pelosi';
  const seg = (k, opts) => `<div class="pills set-seg" data-set="${k}">${opts.map(([v, l]) => `<button data-v="${esc(v)}"${String(SET[k]) === String(v) ? ' class="on"' : ''}>${esc(l)}</button>`).join('')}</div>`;
  const tog = (k, l, sub, val, attr = '') => `<label class="pc-row set-row"><span>${esc(l)}${sub ? `<small class="mute">${esc(sub)}</small>` : ''}</span><input type="checkbox" ${attr || `data-tog="${k}"`} ${val ? 'checked' : ''}></label>`;
  const HS = [['today', 'Today card'], ['intro', 'Intro'], ['mb', 'Most bought'], ['gems', 'Hidden gems'], ['unusual', 'Unusual activity'], ['recent', 'Recent trades'], ['portfolios', 'Portfolios'], ['performers', 'Top performers']];
  const ver = (($('script[src*="app.js"]') || {}).src || '').split('v=')[1] || 'dev';
  $('#v-alerts').innerHTML = `
    <div class="page-h"><div class="eyebrow">Saved on this device</div><h1>Settings</h1></div>
    <div class="h2s"><h2>Theme</h2><small>Accent colour</small></div>
    <div class="set-sw">${Object.entries(ACCENTS).map(([k, [l, lt, dk]]) => `<button class="sw${SET.accent === k ? ' on' : ''}" data-accent="${k}" style="--c:${lt};--c2:${dk}" aria-label="${l}"><i></i><span>${l}</span></button>`).join('')}
      <label class="sw${SET.accent === 'custom' ? ' on' : ''}" style="--c:${esc(SET.custom)};--c2:${esc(SET.custom)}"><i><input type="color" id="setCustom" value="${esc(SET.custom)}" aria-label="Custom colour"></i><span>Custom</span></label></div>
    <p class="set-note">Changes the brand colour everywhere: the name, tab highlight, section numbers, links and the White House drawing. Buys and gains stay green, sells and losses stay orange.</p>
    <div class="h2s"><h2>Appearance</h2></div>
    <div class="set-g"><div class="pc-row set-row"><span>Mode</span>${seg('mode', [['system', 'System'], ['light', 'Light'], ['dark', 'Dark']])}</div>
      <div class="pc-row set-row"><span>Text size</span>${seg('ts', [['s', 'S'], ['m', 'M'], ['l', 'L']])}</div>
      ${tog('rm', 'Reduce motion', 'No springy tab glide or animations', SET.rm)}</div>
    <div class="h2s"><h2>Home sections</h2></div>
    <div class="set-g">${HS.map(([k, l]) => tog('', l, '', !SET.hide.includes(k), `data-sec-tog="${k}"`)).join('')}</div>
    <div class="h2s"><h2>Data</h2><small>Defaults</small></div>
    <div class="set-g"><div class="pc-row set-row"><span>Trades date range</span>${seg('range', [['7', '1W'], ['30', '1M'], ['90', '3M'], ['365', '1Y'], ['all', 'ALL']])}</div>
      <div class="pc-row set-row"><span>Category</span>${seg('chamber', [['', 'All'], ['House', 'House'], ['Senate', 'Senate'], ['Executive', 'Pres.'], ['Insider', 'Insiders'], ['Institution', 'Funds']])}</div>
      <div class="pc-row set-row"><span>Party</span>${seg('party', [['', 'Any'], ['D', 'Dem'], ['R', 'Rep'], ['I', 'Ind']])}</div>
      ${tog('noEtf', 'Hide ETFs and funds', 'In Most bought', SET.noEtf)}
      <div class="pc-row set-row"><span>Amounts<small class="mute">Disclosed range or its midpoint</small></span>${seg('amt', [['range', 'Range'], ['mid', 'Midpoint']])}</div></div>
    <div class="h2s"><h2>Alerts</h2><small>Notifications</small></div>
    <div class="lock"><div class="time">${now.toLocaleDateString('en-US', {weekday: 'long', month: 'long', day: 'numeric'})}</div>
      <div class="clock">${now.toLocaleTimeString('en-US', {hour: 'numeric', minute: '2-digit', hour12: false})}</div>
      <div class="noti"><span class="ic">${I.cap}</span><div style="flex:1;min-width:0"><div class="app"><span>The Insider House</span><span>now</span></div><div class="t">${esc(sample)} disclosed new trades.</div><div class="s">Tap to see what they bought and sold.</div></div></div></div>
    <div class="h2s" style="margin-top:8px"><h2>Notifications</h2></div>${await pushCard()}
    <div class="h2s"><h2>Following</h2><small>${fol.length} ${fol.length === 1 ? 'person' : 'people'}</small></div>
    <div class="card">${fol.length ? fol.map(n => { const p = pfs.get(n) || {}; return `<div class="frow">${avatar(n, p.bioguide)}<div class="t"><b>${esc(n)}</b><small class="mute">${esc(p.party ? metaShort(p) : '')}</small></div><button class="sbtn ghost" data-unfollow="${esc(n)}">Remove</button></div>`; }).join('')
      : `<div class="empty"><b>You're not following anyone yet</b>Open a politician and tap the ${I.bell.replace('<svg', '<svg style="width:15px;height:15px;vertical-align:-2px"')} bell.</div>`}</div>
    <div class="h2s"><h2>Watchlist</h2><small>${watching().length} ticker${watching().length === 1 ? '' : 's'}</small></div>
    <div class="card">${watching().length ? watching().map(t => `<div class="frow wrow" data-tick="${esc(t)}">${logo(t)}<div class="t"><b>${esc(t)}</b><small class="mute">Alert on any politician trade</small></div><button class="sbtn ghost" data-unwatch="${esc(t)}">Remove</button></div>`).join('')
      : `<div class="empty"><b>No watched stocks yet</b>Open a stock and tap ${STAR(false).replace('<svg', '<svg style="width:15px;height:15px;vertical-align:-2px"')} Watch to get notified whenever a politician trades it.</div>`}</div>
    <div class="h2s"><h2>How it works</h2></div>
    <div class="steps">
      <div class="step card"><div><b>Turn on notifications</b><p>Tap Enable notifications above and allow them. Works in the installed app on Android and desktop, and on iPhone (iOS 16.4+) once it’s added to your Home Screen.</p></div></div>
      <div class="step card"><div><b>Choose what you hear about</b><p>Every new trade, or only the people you follow and the stocks you watch: tap the bell on a politician or the star on a stock.</p></div></div>
      <div class="step card"><div><b>Get “Name disclosed new trades.”</b><p>Filings are checked every hour. New trades arrive as one notification with the tickers and amounts; tap it to open their page.</p></div></div>
    </div>
    <div class="h2s"><h2>About</h2><small>Checked ${s.last_refresh ? fmtUKlong(s.last_refresh) : '—'}</small></div>
    <div class="card prose" style="padding:4px 18px 18px">
      <p><b>${by('House').toLocaleString()}</b> House trades from official <a href="https://disclosures-clerk.house.gov/FinancialDisclosure" target="_blank" rel="noopener">House Clerk</a> filings, <b>${by('Senate').toLocaleString()}</b> Senate trades from the Senate's own <a href="https://efdsearch.senate.gov/search/" target="_blank" rel="noopener">eFD</a> reports (plus <a href="https://www.bargo.ai/free-apis/congress" target="_blank" rel="noopener">Bargo</a> for the newest), <b>${by('Executive').toLocaleString()}</b> trades from <a href="https://extapps2.oge.gov/201/Presiden.nsf/President%20and%20Vice%20President%20Index?OpenView&Count=1000" target="_blank" rel="noopener">OGE reports</a> of the President, Vice President and Cabinet, <b>${by('Insider').toLocaleString()}</b> company insider trades from <a href="https://www.sec.gov/search-filings" target="_blank" rel="noopener">SEC Form 4</a> (open-market buys and sells by officers and directors of a mega-cap watchlist), and <b>${by('Institution').toLocaleString()}</b> inferred changes from <a href="https://www.sec.gov/data-research/sec-markets-data/form-13f-data-sets" target="_blank" rel="noopener">SEC Form 13F</a> holdings of selected funds. Scanned paper filings are read with OCR. Newest filing ${fmtDY(newest)}.</p>
    <p class="set-note">Form 4 insider trades are usually disclosed within 0–2 business days. Form 13F is a quarterly snapshot of US-listed long positions only, filed up to 45 days after quarter-end — no shorts, most private or non-US assets, or actual trade tickets. Sells appear only as a position shrinking or disappearing versus the prior quarter. The Public Investment Fund 13F is not PIF’s whole book and not Mohammed bin Salman’s personal account; inferred 13F “buys” and “sells” are quarter-over-quarter changes only. None of this is investment advice. Insider push alerts default to large trades only ($1M+), so routine Form 4s are not sent.</p>
      <p>Prices come from Yahoo Finance daily data. Photos come from the public-domain congress-legislators project; officials without one use free-licensed Wikimedia Commons images (<a href="https://github.com/WajeehK/congress-trades/blob/main/web/static/img/people/SOURCES.md" target="_blank" rel="noopener">credits</a>). Logos are their owners' trademarks. Politicians have up to 45 days to disclose, so trades appear when they're filed, not when they're made.</p>
      <p><b>How estimates work.</b> Each disclosed amount range becomes its midpoint, which is turned into shares at that day's close. Buys add to a position and sells reduce it (a full sale closes it). Portfolio value is those shares at today's price. Returns are time-weighted, so new money doesn't count as a gain. Win rate is the share of trades where the price moved their way within 30 days. Only disclosed trades count, so these are rough estimates, not advice.</p>
      <p>Built from public disclosures. Not investment advice, and not a claim that any individual broke the law. Version ${esc(ver)} · last refresh ${s.last_refresh ? fmtUKlong(s.last_refresh) : '—'}.</p>
      <p><button class="chip-btn" id="setReset">Reset all settings</button></p>
    </div>`;
  const redo = () => { const y = scrollY; renderAlerts().then(() => scrollTo(0, y)); };
  $$('[data-accent]').forEach(b => b.onclick = () => { SET.accent = b.dataset.accent; applySettings(); redo(); });
  const cc = $('#setCustom'); cc.oninput = () => { SET.accent = 'custom'; SET.custom = cc.value; applySettings(); cc.closest('.sw').style.setProperty('--c', cc.value); $$('.set-sw .sw').forEach(x => x.classList.toggle('on', x.contains(cc))); }; cc.onchange = redo;
  $$('.set-seg').forEach(g => g.querySelectorAll('button').forEach(b => b.onclick = () => {
    const k = g.dataset.set; SET[k] = b.dataset.v; applySettings(); g.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    if (['range', 'chamber', 'party'].includes(k)) { tradeDefaults(); F.loaded = false; }
    if (k === 'amt') { F.loaded = false; H.loaded = false; }
    if (k === 'mode') redo();
  }));
  $$('[data-tog]').forEach(c => c.onchange = () => { SET[c.dataset.tog] = c.checked; applySettings(); if (c.dataset.tog === 'noEtf' && MB.items.length) { renderMostBought(); MB.loaded = false; } });
  $$('[data-sec-tog]').forEach(c => c.onchange = () => { const k = c.dataset.secTog; SET.hide = SET.hide.filter(x => x !== k).concat(c.checked ? [] : [k]); applySettings(); });
  $('#setReset').onclick = () => { if (!confirm('Reset all settings to their defaults? Follows, watchlist and notifications are kept.')) return; window.SET = {...SET_DEF}; applySettings(); tradeDefaults(); F.loaded = false; H.loaded = false; MB.loaded = false; redo(); toast('Settings reset'); };
  $$('[data-unfollow]').forEach(b => b.onclick = () => { setFollow(b.dataset.unfollow, false); renderAlerts(); });
  $$('[data-unwatch]').forEach(b => b.onclick = e => { e.stopPropagation(); setWatch(b.dataset.unwatch, false); renderAlerts(); });
  if ($('#pushOn')) $('#pushOn').onclick = pushEnable;
  if ($('#pushOff')) $('#pushOff').onclick = pushDisable;
  if ($('#pushTest')) $('#pushTest').onclick = pushTest;
  if ($('#pushAll')) $('#pushAll').onchange = e => { store.set('pushAll', e.target.checked); pushRefresh(true); renderAlerts(); };
  ['Daily', 'Weekly'].forEach(k => { if ($('#push' + k)) $('#push' + k).onchange = e => { store.set('push' + k, e.target.checked); pushRefresh(true); }; });
  if ($('#pushUnusual')) $('#pushUnusual').onchange = e => { store.set('pushUnusual', e.target.checked); pushRefresh(true); };

}




/* ============ X disclosures (static file; public posts only) ============ */
let XDISC = null;
async function xDisclosures() {
  if (!XDISC) {
    try { XDISC = await fetch('static/x-disclosures.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }); }
    catch (e) { XDISC = {people: {}}; }
  }
  return XDISC;
}
function xSideTag(side) {
  if (side === 'buy') return `<span class="side buy">${I.up}Buy</span>`;
  if (side === 'sell') return `<span class="side sell">${I.dn}Sell</span>`;
  if (side === 'short') return `<span class="side sell">${I.dn}Short</span>`;
  return '';
}
async function renderXPosts(name) {
  const data = await xDisclosures();
  const rec = (data.people || {})[name];
  if (!rec || !rec.posts || !rec.posts.length || POL.name !== name) return;
  const el = $('#v-pol .pbody'); if (!el) return;
  if ($('#xPosts')) return;
  const rows = rec.posts.slice().sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const html = `<div class="h2s" id="xPostsH"><h2>From his X posts</h2><small>Public posts only · @${esc(rec.username || 'michaeljburry')}</small></div>
    <div class="card xlist" id="xPosts">${rows.map(p => {
      const tags = (p.tickers || []).map(tk => `<button type="button" class="xtag" data-tick="${esc(tk)}">${esc(tk)}</button>`).join('');
      return `<div class="xrow">
        <div><div class="xd">${fmtDY(p.date)} · from his X posts</div>
          <div class="xq">“${esc(p.summary || p.text || '')}”</div>
          <div class="xtags">${xSideTag(p.side)}${tags}<span class="xsrc">${esc(p.quote_from ? 'Quoted from ' + p.quote_from : 'Source post')}</span></div>
        </div>
        <a class="xgo" href="${esc(p.url)}" target="_blank" rel="noopener">View post ↗</a>
      </div>`;
    }).join('')}</div>
    <p class="fine" id="xPostsNote">${esc(data.note || 'Public X posts only. Not a complete book. Not investment advice.')}</p>`;
  const holdH = el.querySelector('#holdings') ? el.querySelector('#holdings').previousElementSibling : null;
  const tradesH = $$('#v-pol .h2s').find(h => /Trades/.test(h.textContent));
  const anchor = holdH || tradesH;
  if (anchor) anchor.insertAdjacentHTML('beforebegin', html);
  else el.insertAdjacentHTML('beforeend', html);
}

/* ============ events ============ */
document.addEventListener('click', e => {
  const favEl = e.target.closest('[data-fav]');
  if (favEl) { e.preventDefault(); e.stopPropagation(); toggleFav(favEl.dataset.fav); return; }
  const a = e.target.closest('a[href^="http"]'); if (a) return;
  const cp = e.target.closest('[data-copy]'); if (cp) { navigator.clipboard.writeText(cp.dataset.copy).then(() => toast('Copied')).catch(() => toast(cp.dataset.copy)); return; }
  if (e.target.closest('[data-back]')) { if (history.length > 1 && document.referrer !== undefined && route.prev) history.back(); else location.hash = baseView === 'home' ? '' : baseView; return; }
  if (e.target.closest('#clrTick')) { F.ticker = null; loadFeed(); return; }
  if (e.target.closest('#clrNew')) { F.newSince = null; if (location.hash === '#trades:new') history.replaceState(null, '', '#trades'); loadFeed(); return; }
  const un = e.target.closest('[data-un]'); if (un) { location.hash = 'unusual=' + un.dataset.un; return; }
  const pol = e.target.closest('[data-pol]'); if (pol) {
    closeSheet(false);
    const next = 'p=' + encodeURIComponent(pol.dataset.pol);
    if (location.hash.slice(1) === next) { route(); return; }
    location.hash = next;
    return;
  }
  const tk = e.target.closest('[data-tick]'); if (tk) { location.hash = 't=' + encodeURIComponent(tk.dataset.tick); return; }
  const ov = e.target.closest('[data-ov]'); if (ov) { openOverlap(ov.dataset.ov); return; }
  const tr = e.target.closest('[data-trade]'); if (tr) { location.hash = 'x=' + encodeURIComponent(tr.dataset.trade); return; }
  if (e.target.id === 'sheet' || e.target.closest('#sheetX')) closeSheet();
});
addEventListener('hashchange', () => { route.prev = true; });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeSheet();
  if (e.key === '/' && document.activeElement.tagName !== 'INPUT') { e.preventDefault(); location.hash = 'trades'; setTimeout(() => $('#q').focus(), 50); }
});
function pills(id, cb) { $$(`#${id} button`).forEach(b => b.onclick = () => { $$(`#${id} button`).forEach(x => x.classList.toggle('on', x === b)); cb(b.dataset.v); }); }
pills('rangeSeg', v => { F.range = v; $('#custom').hidden = v !== 'custom'; if (v !== 'custom') { loadFeed(); loadKpis(); } });
pills('sideSeg', v => { F.side = v; loadFeed(); });
pills('chamberSeg', v => { applyTradeChamber(v); if (location.hash.slice(1) !== chamberHash(v)) history.replaceState(null, '', '#' + chamberHash(v)); loadFeed(); loadKpis(); });
pills('polSort', v => { P.sort = v; P.dir = -1; loadPeople(); });
pills('polPeriod', v => { P.period = v; loadPeople(); });
pills('polChamber', v => { P.chamber = v; loadPeople(); });
$('#polDir').onclick = () => { P.dir *= -1; loadPeople(); };
let deb;
$('#q').addEventListener('input', () => { clearTimeout(deb); deb = setTimeout(() => loadFeed(), 250); });
let pdeb;
$('#pq').addEventListener('input', () => { clearTimeout(pdeb); pdeb = setTimeout(() => loadPeople(), 120); });
$$('.search').forEach(l => { const inp = l.querySelector('input'), x = l.querySelector('.sx'); if (!inp || !x) return;
  const upd = () => l.classList.toggle('has', !!inp.value); inp.addEventListener('input', upd); upd();
  x.onclick = e => { e.preventDefault(); inp.value = ''; upd(); inp.dispatchEvent(new Event('input')); inp.focus(); }; });
$('#party').onchange = () => { loadFeed(); loadKpis(); };
['#dateField', '#sort', '#assetSel'].forEach(s => $(s).onchange = () => loadFeed());
['#from', '#to'].forEach(s => $(s).onchange = () => { loadFeed(); loadKpis(); });
$('#reset').onclick = () => {
  ['#q', '#from', '#to', '#party', '#assetSel'].forEach(s => $(s).value = ''); $$('.search').forEach(l => l.classList.remove('has'));
  $('#dateField').value = 'disclosure_date'; $('#sort').value = 'disclosure_date';
  F.ticker = null; F.side = '';
  tradeDefaults(); $('#custom').hidden = true; $$('#sideSeg button').forEach(b => b.classList.toggle('on', b.dataset.v === ''));
  loadFeed(); loadKpis();
};
function tradeDefaults() {
  F.range = SET.range; F.chamber = SET.chamber; $('#party').value = SET.party;
  [['rangeSeg', F.range], ['chamberSeg', F.chamber]].forEach(([id, v]) => $$(`#${id} button`).forEach(b => b.classList.toggle('on', b.dataset.v === v)));
}
$('#more').onclick = () => { F.offset += F.PAGE; $('#more').textContent = 'Loading…'; loadFeed(true).then(() => $('#more').textContent = 'Show more trades'); };


/* ============ news: FinancialJuice RSS, fetched live (their feed sends CORS *) ============ */
const NEWS = {url: 'https://www.financialjuice.com/feed.ashx?xy=rss', items: null, at: 0, busy: false, timer: 0};
function agoT(t) {
  const s = Math.max(0, (Date.now() - t) / 1000);
  if (s < 60) return 'now';
  if (s < 3600) return Math.floor(s / 60) + 'm';
  if (s < 86400) return Math.floor(s / 3600) + 'h';
  return Math.floor(s / 86400) + 'd';
}
function parseNews(xml) {
  const doc = new DOMParser().parseFromString(xml, 'text/xml');
  return [...doc.querySelectorAll('item')].map(it => {
    const g = k => (it.querySelector(k)?.textContent || '').trim();
    let link = g('link');
    if (!/^https:\/\/(www\.)?financialjuice\.com\//i.test(link)) link = 'https://www.financialjuice.com';
    return {id: g('guid') || link, title: g('title').replace(/^FinancialJuice:\s*/i, ''), link, t: Date.parse(g('pubDate')) || 0};
  }).filter(x => x.title);
}
function renderNews() {
  const el = $('#newsList'); if (!el) return;
  const it = NEWS.items;
  if (!it) { el.innerHTML = skNews(8); return; }
  if (!it.length) { el.innerHTML = empty('No headlines right now', 'Try refreshing in a minute.'); return; }
  el.innerHTML = it.map(x => {
    const elite = /\bFJElite\b/i.test(x.title);
    const ti = x.title.replace(/\s*-\s*FJElite\s*$/i, '');
    const hot = /^(breaking|urgent)\b/i.test(ti) || /^[A-Z0-9 ,.'’:%$&/-]{24,}$/.test(ti);
    return `<a class="nrow${hot ? ' hot' : ''}" href="${esc(x.link)}" target="_blank" rel="noopener">
      <span class="nt" title="${x.t ? esc(fmtUKlong(new Date(x.t).toISOString())) : ''}">${x.t ? agoT(x.t) : ''}</span>
      <span class="nh">${esc(ti)}${elite ? ' <i class="nel">FJElite</i>' : ''}</span></a>`;
  }).join('');
  const n = $('#newsNote');
  if (n) n.textContent = NEWS.at ? `${it.length} headlines · updated ${fmtUK(new Date(NEWS.at).toISOString())}` : '';
}
async function loadNews(force) {
  if (!NEWS.items) { try { const c = JSON.parse(localStorage.getItem('news1') || 'null'); if (c) { NEWS.items = c.items; NEWS.at = c.at; } } catch (_) {} }
  renderNews();
  clearInterval(NEWS.timer); NEWS.timer = setInterval(() => document.visibilityState === 'visible' && loadNews(false), 60e3);
  if (NEWS.busy || (!force && Date.now() - NEWS.at < 30e3)) return;
  NEWS.busy = true; $('#newsRefresh')?.classList.add('busy');
  try {
    const r = await fetch(NEWS.url, {cache: 'no-store'});
    if (!r.ok) throw new Error(r.status);
    const items = parseNews(await r.text());
    if (!items.length) throw new Error('empty');
    NEWS.items = items.slice(0, 60); NEWS.at = Date.now();
    try { localStorage.setItem('news1', JSON.stringify({items: NEWS.items, at: NEWS.at})); } catch (_) {}
  } catch (e) {
    try {  // live feed unreachable: fall back to the copy saved with the last site build
      const snap = await fetch('data/news.json', {cache: 'no-store'}).then(r => r.ok ? r.json() : null);
      if (snap && snap.items && snap.items.length && snap.at > NEWS.at) { NEWS.items = snap.items; NEWS.at = snap.at; }
    } catch (_) {}
    if (!NEWS.items) NEWS.items = [];
    if (force || !NEWS.at) toast("Couldn't reach FinancialJuice. Showing the last headlines we had.");
  } finally { NEWS.busy = false; $('#newsRefresh')?.classList.remove('busy'); renderNews(); }
}
function stopNews() { clearInterval(NEWS.timer); NEWS.timer = 0; }
$('#newsRefresh')?.addEventListener('click', () => loadNews(true));
setInterval(() => { if (route.cur === 'news') renderNews(); }, 30e3);

/* ============ dock: floating glass bar with a springy selection blob ============ */
const DK = {el: $('#dock'), blob: null, links: [], x: 0, v: 0, tx: 0, w: 0, raf: 0, last: 0, nav: 'home', shown: false,
  drag: null, dragEnd: 0, rm: {mq: matchMedia('(prefers-reduced-motion: reduce)'), get matches() { return this.mq.matches || !!SET.rm; }}};
function dockInit() {
  const d = DK.el; if (!d || DK.blob) return;
  DK.blob = document.createElement('span'); DK.blob.className = 'dock-blob'; DK.blob.setAttribute('aria-hidden', 'true');
  d.prepend(DK.blob); DK.links = [...d.querySelectorAll('a')];
  if ('ResizeObserver' in window) new ResizeObserver(dockResize).observe(d);
  addEventListener('resize', dockResize);
  addEventListener('orientationchange', () => setTimeout(dockResize, 120));
  d.addEventListener('pointerdown', e => {
    if (e.button || !DK.w) return;
    DK.drag = {id: e.pointerId, x0: e.clientX, on: false};
    const a = e.target.closest('a'); if (a) a.classList.add('press');
  });
  d.addEventListener('pointermove', e => {
    const g = DK.drag; if (!g || g.id !== e.pointerId) return;
    if (!g.on && Math.abs(e.clientX - g.x0) > 8) {
      g.on = true; d.classList.add('scrub'); DK.links.forEach(a => a.classList.remove('press'));
      try { d.setPointerCapture(e.pointerId); } catch (_) {}
      if (!DK.shown) dockShow(true);
    }
    if (g.on) { dockAim(dockLeftFor(e.clientX)); dockHover(dockIndexAt(e.clientX)); }
  });
  const end = (e, cancel) => {
    const g = DK.drag; if (!g || g.id !== e.pointerId) return;
    DK.drag = null; DK.links.forEach(a => a.classList.remove('press', 'hov')); d.classList.remove('scrub');
    if (!g.on) return;
    DK.dragEnd = Date.now();
    const a = DK.links[dockIndexAt(e.clientX)];
    if (!cancel && a && a.dataset.v !== DK.nav) a.click(); else dockPlace(false);
  };
  d.addEventListener('pointerup', e => end(e, false));
  d.addEventListener('pointercancel', e => end(e, true));
  // a trusted click straight after a scrub would double-navigate; the scrub already chose the tab
  d.addEventListener('click', e => { if (e.isTrusted && Date.now() - DK.dragEnd < 400) { e.preventDefault(); e.stopPropagation(); } }, true);
}
function dockGeom() {
  const d = DK.el, r = d.getBoundingClientRect(), a0 = DK.links[0];
  if (!r.width || !a0) return null;
  const ar = a0.getBoundingClientRect();
  return {left: r.left + d.clientLeft, pad: ar.left - r.left - d.clientLeft, w: ar.width, n: DK.links.length};
}
function dockIndexAt(cx) {
  const g = dockGeom(); if (!g) return 0;
  return Math.max(0, Math.min(g.n - 1, Math.floor((cx - g.left - g.pad) / g.w)));
}
function dockLeftFor(cx) {
  const g = dockGeom(); if (!g) return 0;
  return Math.max(g.pad, Math.min(g.pad + g.w * (g.n - 1), cx - g.left - g.w / 2));
}
function dockHover(i) { DK.links.forEach((a, j) => a.classList.toggle('hov', j === i)); }
function dockShow(on) { DK.shown = on; DK.blob.classList.toggle('off', !on); }
function dockSync(nav) {
  dockInit(); if (!DK.blob) return;
  const was = DK.nav; DK.nav = nav;
  dockPlace(was == null || !DK.shown);
}
function dockResize() {  // only re-place when the geometry really changed (or the tab changed while the bar was hidden)
  const g = dockGeom(); if (!g) return;
  if (Math.abs(g.w - DK.w) > 0.5 || DK.placed !== DK.nav) dockPlace(true);
}
function dockPlace(snap) {
  if (!DK.blob) return;
  const g = dockGeom(); if (!g) return;  // hidden (desktop or politician page): re-placed by the ResizeObserver
  DK.w = g.w; DK.blob.style.width = g.w + 'px'; DK.placed = DK.nav;
  const i = DK.links.findIndex(a => a.dataset.v === DK.nav);
  if (i < 0) { dockShow(false); return; }
  const tx = g.pad + i * g.w;
  if (snap || DK.rm.matches) {
    if (DK.rm.matches && !snap && DK.shown && Math.abs(tx - DK.x) > 1) {  // reduced motion: fade out, move, fade in
      DK.blob.classList.add('off'); setTimeout(() => { DK.x = DK.tx = tx; DK.v = 0; dockPaint(0); DK.blob.classList.remove('off'); }, 140);
      return;
    }
    cancelAnimationFrame(DK.raf); DK.raf = 0; DK.x = DK.tx = tx; DK.v = 0; dockPaint(0); dockShow(true); return;
  }
  dockShow(true); dockAim(tx);
}
function dockAim(tx) {
  DK.tx = tx;
  if (DK.rm.matches) { DK.x = tx; DK.v = 0; dockPaint(0); return; }
  if (!DK.raf) { DK.last = performance.now(); DK.raf = requestAnimationFrame(dockStep); }
}
function dockStep(now) {
  // damped spring (slightly under-damped: a small overshoot, then settle)
  const K = 360, C = 26;
  let dt = Math.min(0.032, (now - DK.last) / 1000); DK.last = now;
  for (let s = 0; s < 4; s++) {  // sub-steps keep it stable on slow frames
    const h = dt / 4, a = K * (DK.tx - DK.x) - C * DK.v;
    DK.v += a * h; DK.x += DK.v * h;
  }
  dockPaint(DK.v);
  if (Math.abs(DK.tx - DK.x) < 0.3 && Math.abs(DK.v) < 8 && !(DK.drag && DK.drag.on)) {
    DK.x = DK.tx; DK.v = 0; dockPaint(0); DK.raf = 0; return;
  }
  DK.raf = requestAnimationFrame(dockStep);
}
function dockPaint(v) {
  // stretch along the direction of travel (liquid feel), squash a touch vertically; lean toward the destination
  const st = Math.min(0.4, Math.abs(v) / 4400), w = DK.w || 1;
  const lean = Math.sign(v) * w * st * 0.22;
  DK.blob.style.transform = `translate3d(${(DK.x + lean).toFixed(2)}px,0,0) scale(${(1 + st).toFixed(4)},${(1 - st * 0.28).toFixed(4)})`;
}

/* ============ boot ============ */
applySettings(false); tradeDefaults();
const qp = new URLSearchParams(location.search);
if (qp.get('chamber')) { F.chamber = qp.get('chamber'); $$('#chamberSeg button').forEach(b => b.classList.toggle('on', b.dataset.v === F.chamber)); }
loadStatus();
loadCtx();
Promise.race([EARN.p, new Promise(r => setTimeout(r, 1500))]).then(route);
setInterval(loadStatus, 5 * 60e3);
document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && loadStatus());

setTimeout(() => pushRefresh(false), 4000);
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.type === 'push') { window.__lastPush = e.data; loadStatus(); } });

/* ============ options flow (calls & puts) ============ */
const OF = {d: null, p: null, side: '', cong: false, q: '', sort: 'ts'};
function ofLoad() {
  if (!OF.p) OF.p = fetch('data/options_flow.json', {cache: 'no-store'}).then(r => r.ok ? r.json() : null).catch(() => null).then(d => (OF.d = d && Array.isArray(d.items) ? d : {items: []}));
  return OF.p;
}
const ofK = n => n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 1 : 2) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'K' : String(n);
const ofExp = s => { const d = new Date(s + 'T12:00:00Z'); return isNaN(d) ? s : d.toLocaleDateString('en-US', {month: 'short', day: 'numeric', timeZone: 'UTC'}); };
const ofWhen = ts => { if (!ts) return ''; const d = new Date(ts * 1000); return agoT(ts * 1000) + ' · ' + d.toLocaleDateString('en-GB', {day: 'numeric', month: 'short'}); };
function ofRow(x) {
  const call = x.s === 'CALL';
  return `<button type="button" class="ofrow" data-of="${esc([x.t, x.s, x.k, x.exp, x.ts].join('|'))}" aria-label="${esc(x.t)} ${esc(x.s)} ${esc(x.k)} details">
    ${logo(x.t, '', 'sm')}
    <div class="ofmid"><div class="oft"><b>${esc(x.t)}</b><span class="ofb ${call ? 'c' : 'p'}">${call ? 'CALL' : 'PUT'}</span>${x.cong ? '<span class="ofb g">Congress</span>' : ''}</div>
      <div class="ofs">$${esc(x.k)} · ${esc(ofExp(x.exp))}${x.itm ? ' · ITM' : ''}</div>
      <div class="ofs">Vol ${ofK(x.v)} · OI ${ofK(x.oi)}${x.vo != null ? ' · ' + x.vo + '×' : ''} · ${esc(ofWhen(x.ts))}</div></div>
    <div class="ofrt"><b class="${call ? 'c' : 'p'}">${money(x.val)}</b><span>@ $${Number(x.p).toFixed(2)}${x.iv ? ' · IV ' + Math.round(x.iv) + '%' : ''}</span></div></button>`;
}
function ofMode(flow) {
  const mode = flow === true ? 'flow' : flow === false ? 'trades' : (flow || 'trades');
  const tp = $('#tradesPane'), fp = $('#flowPane'), ap = $('#targetsPane');
  if (!tp || !fp) return;
  tp.hidden = mode !== 'trades'; fp.hidden = mode !== 'flow'; if (ap) ap.hidden = mode !== 'targets';
  $$('#tradeMode button').forEach(b => b.classList.toggle('on', b.dataset.v === mode));
  const tm = $('#tradeMode'); if (tm) tm.style.setProperty('--idx', String(Math.max(0, ['trades', 'flow', 'targets'].indexOf(mode))));
  if (mode === 'flow') renderFlow();
  if (mode === 'targets') renderTargets();
}
async function renderFlow() {
  await ofLoad();
  const all = OF.d.items;
  const sum = s => all.filter(x => x.s === s).reduce((a, x) => a + (x.val || 0), 0);
  const c = sum('CALL'), p = sum('PUT');
  $('#ofKpis').innerHTML = `<div class="ofk"><span>Call flow $</span><b class="c">${money(c)}</b></div><div class="ofk"><span>Put flow $</span><b class="p">${money(p)}</b></div><div class="ofk"><span>Call / Put ratio</span><b>${p ? (c / p).toFixed(2) : '—'}</b></div>`;
  if (OF.d.updated_at) $('#ofSub').textContent = 'Notable call & put volume from Yahoo Finance options chains · updated ' + new Date(OF.d.updated_at).toLocaleString('en-GB', {day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'});
  const q = OF.q.toUpperCase();
  let L = all.filter(x => (!OF.side || x.s === OF.side) && (!OF.cong || x.cong) && (!q || x.t.includes(q)));
  L = L.slice().sort((a, b) => OF.sort === 'val' ? b.val - a.val : OF.sort === 'vo' ? (b.vo ?? -1) - (a.vo ?? -1) : b.ts - a.ts);
  $('#ofCount').textContent = L.length ? `${L.length} notable contract${L.length === 1 ? '' : 's'}` : '';
  $('#ofList').innerHTML = L.length ? L.map(ofRow).join('') : `<div class="of-empty">${all.length ? 'No contracts match these filters.' : 'Options flow is unavailable right now. It refreshes with the next data update.'}</div>`;
}
async function renderHomeFlow() {
  const el = $('#homeFlow'); if (!el) return;
  await ofLoad();
  const L = OF.d.items.slice().sort((a, b) => b.val - a.val).slice(0, 4);
  el.innerHTML = L.length ? L.map(ofRow).join('') : '<div class="of-empty">Options flow is unavailable right now.</div>';
}
(() => {
  const m = $('#tradeMode'); if (!m) return;
  m.onclick = e => { const b = e.target.closest('button'); if (!b) return; const h = b.dataset.v === 'flow' ? '#trades:flow' : b.dataset.v === 'targets' ? '#trades:targets' : '#trades'; if (location.hash !== h) location.hash = h; else ofMode(b.dataset.v); };
  // Drag-to-slide the frosted thumb (iOS segmented-control style). Quick taps fall through to the click handler above.
  const MODES = ['trades', 'flow', 'targets'];
  const go = v => { const h = v === 'flow' ? '#trades:flow' : v === 'targets' ? '#trades:targets' : '#trades'; if (location.hash !== h) location.hash = h; else ofMode(v); };
  let d = null, suppressUntil = 0;
  const slotPos = x => {  // fractional slot 0..2 under the pointer, with a light rubber-band past the ends
    const r = m.getBoundingClientRect(), cs = getComputedStyle(m);
    const padL = parseFloat(cs.paddingLeft) || 3, padR = parseFloat(cs.paddingRight) || 3, bl = parseFloat(cs.borderLeftWidth) || 0, br = parseFloat(cs.borderRightWidth) || 0;
    const inner = r.width - bl - br - padL - padR, seg = inner / 3 || 1;
    let p = (x - (r.left + bl + padL)) / seg - 0.5;
    if (p < 0) p = Math.max(-0.12, p * 0.25); else if (p > 2) p = Math.min(2.12, 2 + (p - 2) * 0.25);
    return p;
  };
  const liveOn = p => { const i = Math.max(0, Math.min(2, Math.round(p))); $$('#tradeMode button').forEach((b, k) => b.classList.toggle('on', k === i)); };
  m.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    d = {id: e.pointerId, x0: e.clientX, y0: e.clientY, on: false, moved: false};
  });
  m.addEventListener('pointermove', e => {
    if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x0, dy = e.clientY - d.y0;
    if (!d.on) {
      if (Math.abs(dy) > 8 && Math.abs(dy) >= Math.abs(dx)) { d = null; return; }  // vertical scroll: leave it alone
      if (Math.abs(dx) < 6 || Math.abs(dx) <= Math.abs(dy)) return;
      d.on = true;
      try { m.setPointerCapture(e.pointerId); } catch (_) {}
      m.classList.add('dragging');
    }
    if (e.cancelable) e.preventDefault();
    const p = slotPos(e.clientX);
    m.style.setProperty('--idx', p.toFixed(4));
    liveOn(p);
  });
  const end = e => {
    if (!d || e.pointerId !== d.id) return;
    const was = d.on; d = null;
    if (!was) return;
    try { if (m.hasPointerCapture(e.pointerId)) m.releasePointerCapture(e.pointerId); } catch (_) {}
    suppressUntil = performance.now() + 450;
    const cur = parseFloat(m.style.getPropertyValue('--idx'));
    const i = Math.max(0, Math.min(2, Math.round(Number.isFinite(cur) ? cur : 0)));
    m.classList.remove('dragging');  // re-enables the spring transition so the thumb settles into its slot
    go(MODES[i]);
  };
  m.addEventListener('pointerup', end);
  m.addEventListener('pointercancel', end);
  m.addEventListener('click', e => { if (performance.now() < suppressUntil) { suppressUntil = 0; e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  m.addEventListener('dragstart', e => e.preventDefault());
  $('#ofSide').onclick = e => { const b = e.target.closest('button'); if (!b) return; OF.side = b.dataset.v; $$('#ofSide button').forEach(x => x.classList.toggle('on', x === b)); renderFlow(); };
  $('#ofCong').onclick = () => { OF.cong = !OF.cong; $('#ofCong').classList.toggle('on', OF.cong); $('#ofCong').setAttribute('aria-pressed', OF.cong); renderFlow(); };
  $('#ofQ').oninput = e => { OF.q = e.target.value.trim(); renderFlow(); };
  $('#ofSort').onchange = e => { OF.sort = e.target.value; renderFlow(); };
})();


/* ============ analyst targets (Wall Street consensus + each firm's price target) ============ */
const AT = {d: null, p: null, q: '', sort: 'up'};
function atLoad() {
  if (!AT.p) AT.p = fetch('data/analyst_targets.json', {cache: 'no-store'}).then(r => r.ok ? r.json() : null).catch(() => null).then(d => (AT.d = d && Array.isArray(d.items) ? d : {items: []}));
  return AT.p;
}
const atPx = v => v == null ? '—' : '$' + Number(v).toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const atPct = v => v == null ? '—' : (v > 0 ? '+' : '') + Number(v).toFixed(1) + '%';
const atDate = s => { const d = new Date(s + 'T12:00:00Z'); return isNaN(d) ? (s || '') : d.toLocaleDateString('en-GB', {day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'}); };
function atUpside(target, price) { return target != null && price ? (target - price) / price * 100 : null; }
function atRange(x) {  // low–high target range with markers for the current price and the average target
  const lo = x.low, hi = x.high;
  if (lo == null || hi == null || hi <= lo) return '';
  const pos = v => Math.max(0, Math.min(100, (v - lo) / (hi - lo) * 100));
  const a = pos(Math.min(x.price, x.mean)), b = pos(Math.max(x.price, x.mean));
  return `<div class="at-range" aria-hidden="true"><div class="at-track"><i class="at-fill" style="left:${a}%;width:${Math.max(1, b - a)}%"></i>
      <i class="at-mean" style="left:${pos(x.mean)}%"></i><i class="at-cur" style="left:${pos(x.price)}%"></i></div>
    <div class="at-rl"><span>Low ${atPx(lo)}</span><span>High ${atPx(hi)}</span></div></div>`;
}
function atCard(x) {
  const up = x.up >= 0;
  return `<button type="button" class="atcard card" data-at="${esc(x.t)}" aria-label="${esc(x.t)} analyst targets">
    <div class="at-top">${logo(x.t, '', 'sm')}<div class="at-id"><b>${esc(x.t)}</b><span>${esc(x.name || '')}</span></div>
      <div class="at-up ${up ? 'c' : 'p'}"><b>${atPct(x.up)}</b><span>${up ? 'upside' : 'downside'}</span></div></div>
    <div class="at-nums"><div><span>Price</span><b>${atPx(x.price)}</b></div><div><span>Avg target</span><b class="at-mean-v">${atPx(x.mean)}</b></div>
      <div><span>Consensus</span><b>${esc(x.rating || '—')}</b></div></div>
    ${atRange(x)}
    <div class="at-foot"><span>${x.n ? x.n + ' analysts' : ''}${x.firms && x.firms.length ? ' · ' + x.firms.length + ' firm targets' : ''}</span><span>${x.latest ? 'Latest ' + esc(atDate(x.latest)) : ''}</span></div>
  </button>`;
}
async function renderTargets() {
  await atLoad();
  const all = AT.d.items;
  const ups = all.filter(x => x.up > 0).length;
  $('#atKpis').innerHTML = `<div class="ofk"><span>Stocks covered</span><b>${all.length}</b></div><div class="ofk"><span>Target above price</span><b class="c">${ups}</b></div><div class="ofk"><span>Firm targets</span><b>${all.reduce((a, x) => a + ((x.firms || []).length), 0).toLocaleString('en-US')}</b></div>`;
  if (AT.d.updated_at) $('#atSub').textContent = 'Average analyst consensus and each firm’s own price target · updated ' + new Date(AT.d.updated_at).toLocaleString('en-GB', {day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'});
  const q = AT.q.toUpperCase();
  let L = all.filter(x => !q || x.t.includes(q) || (x.name || '').toUpperCase().includes(q));
  const s = AT.sort;
  L = L.slice().sort((a, b) => s === 'recent' ? String(b.latest || '').localeCompare(String(a.latest || '')) : s === 'covered' ? (b.n || 0) - (a.n || 0) : s === 'az' ? a.t.localeCompare(b.t) : b.up - a.up);
  $('#atCount').textContent = L.length ? `${L.length} stock${L.length === 1 ? '' : 's'}` : '';
  $('#atList').innerHTML = L.length ? L.map(atCard).join('') : `<div class="of-empty">${all.length ? 'No stocks match your search.' : 'Analyst targets are unavailable right now. They refresh with the next data update.'}</div>`;
}
function openTargets(t) {
  const x = ((AT.d && AT.d.items) || []).find(i => i.t === t);
  if (!x) return;
  const up = x.up >= 0;
  const firms = (x.firms || []).slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const rows = firms.map(f => {
    const u = atUpside(f.target, x.price);
    const badge = f.action || f.rating || '';
    const tone = /upgrade|raises|initiat/i.test(badge) ? 'c' : /downgrade|lowers/i.test(badge) ? 'p' : '';
    return `<div class="atf">
      <div class="atf-l"><b>${esc(f.firm)}</b><span>${f.analyst ? esc(f.analyst) + ' · ' : ''}${esc(atDate(f.date))}${f.target_date ? ' · target set ' + esc(atDate(f.target_date)) : ''}</span></div>
      <div class="atf-b">${badge ? `<span class="ofb ${tone || 'g'}">${esc(badge)}</span>` : ''}${f.rating ? `<span class="atf-r">${esc(f.rating)}</span>` : ''}</div>
      <div class="atf-r2"><b>${f.prior ? `<s>${atPx(f.prior)}</s> → ` : ''}${atPx(f.target)}</b><span class="${u >= 0 ? 'c' : 'p'}">${atPct(u)}</span></div>
    </div>`;
  }).join('');
  openSheet(`<div class="ofd atd">
    <div class="ofd-h">${logo(x.t, '', 'sm')}<div class="ofd-t"><b>${esc(x.t)}</b><div class="at-name">${esc(x.name || '')}</div></div>
      <div class="ofd-v"><b class="${up ? 'c' : 'p'}">${atPct(x.up)}</b><span>vs avg target</span></div></div>
    <div class="kv ofd-kv at-kv">
      <div><div class="k">Current price</div><div class="v">${atPx(x.price)}</div></div>
      <div><div class="k">Avg target</div><div class="v">${atPx(x.mean)}</div><div class="f">${x.median != null ? 'Median ' + atPx(x.median) : ''}</div></div>
      <div><div class="k">Consensus</div><div class="v">${esc(x.rating || '—')}</div><div class="f">${x.n ? x.n + ' analysts' : ''}</div></div>
      <div><div class="k">High / low</div><div class="v">${atPx(x.high)} / ${atPx(x.low)}</div></div>
    </div>
    ${atRange(x)}
    <div class="at-legend"><span><i class="at-cur"></i>Current price</span><span><i class="at-mean"></i>Average target</span></div>
    <div class="atf-h"><b>Each firm’s price target</b><span>${firms.length} firm${firms.length === 1 ? '' : 's'} · newest first</span></div>
    <div class="atf-list">${rows || '<div class="of-empty">No individual firm targets published for this stock.</div>'}</div>
    <div class="ofd-acts"><button type="button" class="sbtn pc-on" id="atCong" data-t="${esc(x.t)}">View trades in ${esc(x.t)}</button><button type="button" class="chip-btn" id="atClose">Close</button></div>
    <p class="fine">Consensus from Yahoo Finance. Individual firm targets: each firm’s latest published target from Yahoo Finance rating history and StockAnalysis.com (TipRanks), last 12 months. Analyst targets are opinions. Not investment advice.</p>
  </div>`);
}
(() => {
  const so = $('#atSort'); if (!so) return;
  so.onclick = e => { const b = e.target.closest('button'); if (!b) return; AT.sort = b.dataset.v; $$('#atSort button').forEach(x => x.classList.toggle('on', x === b)); renderTargets(); };
  $('#atQ').oninput = e => { AT.q = e.target.value.trim(); renderTargets(); };
  document.addEventListener('click', e => {
    const c = e.target.closest('[data-at]');
    if (c) { e.preventDefault(); atLoad().then(() => openTargets(c.dataset.at)); return; }
    if (e.target.closest('#atClose')) { closeSheet(false); return; }
    const g = e.target.closest('#atCong');
    if (g) { closeSheet(false); F.ticker = g.dataset.t; F.offset = 0; F.loaded = true; if (location.hash !== '#trades') location.hash = '#trades'; else ofMode('trades'); loadFeed(); }
  });
})();

const newsDayKey = d => d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate();
const newsClock = d => d.toLocaleTimeString('en-GB', {hour: '2-digit', minute: '2-digit', hour12: false});
/* ============ news: Updates (classic list) / Economic Calendar sub-tabs ============ */
const CAL = {d: null, p: null, cty: '', hi: false};
function newsMode(cal) {
  const up = $('#newsUpdates'), cp = $('#calPane');
  if (!up || !cp) return;
  up.hidden = cal; cp.hidden = !cal;
  $$('#newsMode button').forEach(b => b.classList.toggle('on', (b.dataset.v === 'calendar') === cal));
  const c = $('#newsCredit');
  if (c) c.innerHTML = cal ? 'Key economic releases for this week · times in your local timezone' : 'Latest headlines via <a href="https://www.financialjuice.com" target="_blank" rel="noopener">FinancialJuice</a> · tap a headline to read it there';
  if (cal) renderCal();
}
function calLoad() {
  if (!CAL.p) CAL.p = fetch('data/econ_calendar.json', {cache: 'no-store'}).then(r => r.ok ? r.json() : null).catch(() => null)
    .then(d => (CAL.d = d && Array.isArray(d.items) ? d : {items: []}));
  return CAL.p;
}
function calDayLabel(d) {
  const now = new Date(), t = new Date(now); t.setDate(now.getDate() + 1);
  const k = newsDayKey(d);
  const lbl = d.toLocaleDateString('en-GB', {weekday: 'short', day: 'numeric', month: 'short'});
  if (k === newsDayKey(now)) return 'Today · ' + lbl;
  if (k === newsDayKey(t)) return 'Tomorrow · ' + lbl;
  return lbl;
}
const calImp = i => i === 'High' ? 'h' : i === 'Medium' ? 'm' : i === 'Holiday' ? 'x' : 'l';
function calRow(x) {
  const d = new Date(x.date), ok = !isNaN(d);
  const hol = x.impact === 'Holiday';
  const vals = (x.forecast || x.previous) ? '<div class="cal-vals">' + (x.forecast ? '<span><i>Fcst</i>' + esc(x.forecast) + '</span>' : '') + (x.previous ? '<span><i>Prev</i>' + esc(x.previous) + '</span>' : '') + '</div>' : '';
  return '<div class="cal-row' + (hol ? ' hol' : '') + '" title="' + esc(x.impact) + ' impact">'
    + '<div class="cal-l"><span class="cal-t">' + (ok && !hol ? newsClock(d) : hol ? '—' : '') + '</span><span class="cal-c">' + esc(x.country) + '</span><i class="cal-dot ' + calImp(x.impact) + '"></i></div>'
    + '<div class="cal-m">' + esc(x.title) + (hol ? ' <small>Holiday</small>' : '') + '</div>' + vals + '</div>';
}
async function renderCal() {
  const el = $('#calList'); if (!el) return;
  if (!CAL.d) el.innerHTML = skRows(6);
  await calLoad();
  const L = CAL.d.items.filter(x => (!CAL.cty || x.country === CAL.cty) && (!CAL.hi || x.impact === 'High'))
    .map(x => ({x, t: Date.parse(x.date)})).filter(o => !isNaN(o.t)).sort((a, b) => a.t - b.t);
  let day = '', html = '';
  for (const {x, t} of L) {
    const d = new Date(t), k = newsDayKey(d);
    if (k !== day) { day = k; html += '<div class="cal-day">' + esc(calDayLabel(d)) + '</div>'; }
    html += calRow(x);
  }
  el.innerHTML = html || '<div class="of-empty">' + (CAL.d.items.length ? 'No events match these filters.' : 'The economic calendar is unavailable right now. It refreshes with the next data update.') + '</div>';
  const n = $('#calNote');
  if (n) n.textContent = 'Source: ' + (CAL.d.source || 'ForexFactory economic calendar') + (CAL.d.updated_at ? ' · updated ' + new Date(CAL.d.updated_at).toLocaleString('en-GB', {day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'}) : '') + ' · times in your local time. Forecasts and previous values as published by the source.';
}
(() => {
  const m = $('#newsMode'); if (!m) return;
  m.onclick = e => { const b = e.target.closest('button'); if (!b) return; const h = b.dataset.v === 'calendar' ? '#news:calendar' : '#news'; if (location.hash !== h) location.hash = h; else newsMode(b.dataset.v === 'calendar'); };
  $('#calCty').onclick = e => { const b = e.target.closest('button'); if (!b) return; CAL.cty = b.dataset.v; $$('#calCty button').forEach(x => x.classList.toggle('on', x === b)); renderCal(); };
  $('#calHigh').onclick = () => { CAL.hi = !CAL.hi; $('#calHigh').classList.toggle('on', CAL.hi); $('#calHigh').setAttribute('aria-pressed', CAL.hi); renderCal(); };
})();

/* ============ options contract detail sheet (in-app, no Yahoo redirect) ============ */
const ofOcc = x => {  // standard OCC symbol built from the contract fields (e.g. SPY261214P00707000)
  const [y, m, d] = String(x.exp).split('-');
  return `${x.t}${y.slice(2)}${m}${d}${x.s === 'CALL' ? 'C' : 'P'}${String(Math.round(Number(x.k) * 1000)).padStart(8, '0')}`;
};
function openOption(key) {
  const all = (OF.d && OF.d.items) || [];
  const x = all.find(o => [o.t, o.s, o.k, o.exp, o.ts].join('|') === key);
  if (!x) return;
  const call = x.s === 'CALL';
  const when = x.ts ? new Date(x.ts * 1000).toLocaleString('en-GB', {weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'}) : '—';
  const expD = new Date(x.exp + 'T12:00:00Z');
  const expL = isNaN(expD) ? x.exp : expD.toLocaleDateString('en-GB', {weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'});
  openSheet(`<div class="ofd">
    <div class="ofd-h">${logo(x.t, '', 'sm')}<div class="ofd-t"><b>${esc(x.t)}</b>
      <div class="oft"><span class="ofb ${call ? 'c' : 'p'}">${call ? 'CALL' : 'PUT'}</span><span class="ofb g">${x.itm ? 'ITM' : 'OTM'}</span>${x.cong ? '<span class="ofb g">Congress 30d</span>' : ''}</div></div>
      <div class="ofd-v"><b class="${call ? 'c' : 'p'}">${money(x.val)}</b><span>Notional flow</span></div></div>
    <div class="ofd-occ"><span>Contract</span><code>${esc(ofOcc(x))}</code></div>
    <div class="kv ofd-kv">
      <div><div class="k">Last price</div><div class="v">$${Number(x.p).toFixed(2)}</div><div class="f">per share · ×100 per contract</div></div>
      <div><div class="k">Underlying</div><div class="v">${x.u != null ? '$' + Number(x.u).toFixed(2) : '—'}</div><div class="f">${esc(x.t)} price when captured</div></div>
      <div><div class="k">Strike</div><div class="v">$${esc(x.k)}</div></div>
      <div><div class="k">Expiry</div><div class="v">${esc(expL)}</div></div>
      <div><div class="k">Volume</div><div class="v">${Number(x.v || 0).toLocaleString('en-US')}</div></div>
      <div><div class="k">Open interest</div><div class="v">${Number(x.oi || 0).toLocaleString('en-US')}</div></div>
      <div><div class="k">Vol / OI</div><div class="v">${x.vo != null ? x.vo + '×' : '—'}</div><div class="f">volume vs existing open interest</div></div>
      <div><div class="k">Implied volatility</div><div class="v">${x.iv ? x.iv + '%' : '—'}</div></div>
    </div>
    <div class="ofd-when"><span>Last trade</span><b>${esc(when)}</b></div>
    <div class="ofd-acts"><button type="button" class="sbtn pc-on" id="ofdCong" data-t="${esc(x.t)}">View Congress trades</button><button type="button" class="chip-btn" id="ofdClose">Close</button></div>
    <p class="fine">Notable activity estimated from Yahoo Finance options chains (volume × last price × 100) when the site data was last refreshed; not a paid real-time OPRA tape. Not investment advice.</p>
  </div>`);
}
document.addEventListener('click', e => {
  const row = e.target.closest('.ofrow[data-of]');
  if (row) { e.preventDefault(); openOption(row.dataset.of); return; }
  if (e.target.closest('#ofdClose')) { closeSheet(false); return; }
  const c = e.target.closest('#ofdCong');
  if (c) {
    closeSheet(false);
    F.ticker = c.dataset.t; F.offset = 0; F.loaded = true;
    if (location.hash !== '#trades') location.hash = '#trades'; else ofMode(false);
    loadFeed();
  }
});

/* ============ g13: count-up / pop-in numbers, desktop tab indicator, empty-state actions ============ */
const CU = new WeakMap();
const cuRM = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.rm === '1';
function countUp(el, raw, fmt) {
  if (!el || raw == null || !isFinite(raw)) return;
  const prev = CU.get(el); CU.set(el, raw);
  if (prev === raw || cuRM()) return;
  const from = prev == null ? 0 : prev, t0 = performance.now(), dur = 700;
  const step = now => {
    if (CU.get(el) !== raw) return;
    const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    el.textContent = fmt(from + (raw - from) * e);
    if (k < 1) requestAnimationFrame(step); else el.textContent = fmt(raw);
  };
  requestAnimationFrame(step);
}
function cuText(el) {  // count up a plain formatted number already in the element ("1,234", "+12.3%", "$4.2M")
  if (!el || !(el.childNodes.length === 1 && el.firstChild.nodeType === 3)) return;
  const txt = el.textContent.trim();
  const m = txt.match(/^([^\d-]*)(-?[\d,]*\.?\d+)(.*)$/);
  if (!m) return;
  const dec = (m[2].split('.')[1] || '').length, comma = m[2].includes(',');
  countUp(el, parseFloat(m[2].replace(/,/g, '')), v => m[1] + (comma ? v.toLocaleString('en-US', {minimumFractionDigits: dec, maximumFractionDigits: dec}) : v.toFixed(dec)) + m[3]);
}
function animateHomeNums() { $$('#heroCards .hcard b, #today .td-g b').forEach(cuText); }
(() => {
  if (!('MutationObserver' in window)) return;
  let q = 0;
  const mo = new MutationObserver(() => { cancelAnimationFrame(q); q = requestAnimationFrame(animateHomeNums); });
  ['heroCards', 'today'].map(id => document.getElementById(id)).filter(Boolean).forEach(r => mo.observe(r, {childList: true}));
  // Options Flow notionals: pop in on first render, count up when the same contract's value changes
  const seen = new Map();
  const run = () => {
    $$('#ofList .ofrow, #homeFlow .ofrow').forEach(row => {
      const b = row.querySelector('.ofrt b'); if (!b) return;
      const key = row.dataset.of, txt = b.textContent, prev = seen.get(key);
      if (prev === txt) return;
      seen.set(key, txt);
      b.classList.remove('cu-pop'); void b.offsetWidth; b.classList.add('cu-pop');
    });
    $$('#ofKpis .ofk b').forEach(cuText);
  };
  let q2 = 0;
  ['ofList', 'homeFlow', 'ofKpis'].map(id => document.getElementById(id)).filter(Boolean)
    .forEach(r => new MutationObserver(() => { cancelAnimationFrame(q2); q2 = requestAnimationFrame(run); }).observe(r, {childList: true}));
})();

/* desktop top tabs: sliding underline indicator (the mobile dock already has its springy blob) */
function tabsInd() {
  const t = $('#tabs'); if (!t || !t.offsetWidth) return;
  let ind = t.querySelector('.tab-ind');
  if (!ind) { ind = document.createElement('i'); ind.className = 'tab-ind'; ind.setAttribute('aria-hidden', 'true'); t.appendChild(ind); t.classList.add('has-ind'); }
  const on = t.querySelector('a.on');
  if (!on) { ind.style.opacity = '0'; return; }
  ind.style.opacity = '1';
  ind.style.width = on.offsetWidth + 'px';
  ind.style.transform = 'translateX(' + on.offsetLeft + 'px)';
}
addEventListener('resize', () => tabsInd());
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => tabsInd());

document.addEventListener('click', e => {
  if (e.target.closest('[data-reset-feed]')) { e.preventDefault(); $('#reset').click(); }
  if (e.target.closest('[data-retry-feed]')) { e.preventDefault(); loadFeed(); }
});
