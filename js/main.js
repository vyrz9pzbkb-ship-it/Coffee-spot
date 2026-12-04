/* =====================================================================
   Coffee Spot by Chefe: main controller
   Loader · Lenis smooth scroll · GSAP ScrollTrigger story · counters ·
   fullscreen menu · PT/EN · menu + hours rendering
   ===================================================================== */
import { applyLang, getInitialLang, t } from './i18n.js';
import { MENU, HOURS, BUSINESS } from './data.js';

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

const root = document.documentElement;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = window.matchMedia('(max-width: 720px), (pointer: coarse)').matches;
const { gsap, ScrollTrigger, Lenis } = window;
const hasGSAP = !!(gsap && ScrollTrigger);
const motion = hasGSAP && !reduced;

let lang = getInitialLang();
let lenis = null;

if (motion) {
  root.classList.add('js-motion');
  gsap.registerPlugin(ScrollTrigger);
}

/* ---------------------------------------------------------------------
   Data → DOM (menu, hours, links)
   --------------------------------------------------------------------- */
const ICONS = {
  cup: '<path d="M8 18h24v9a10 10 0 0 1-10 10h-4A10 10 0 0 1 8 27z"/><path d="M32 21h3a4 4 0 0 1 0 8h-3.5"/><path d="M15 8c-1.5 2 1.5 3 0 5M20 7c-1.5 2 1.5 3 0 5M25 8c-1.5 2 1.5 3 0 5"/>',
  glass: '<path d="M13 7h18l-2.5 32h-13z"/><path d="M14 17h16"/><path d="M14.6 24h14.8"/>',
  mug: '<path d="M9 13h22v16a8 8 0 0 1-8 8h-6a8 8 0 0 1-8-8z"/><path d="M31 17h2.5a4.5 4.5 0 0 1 0 9H31"/><path d="M9 21h22"/>',
  tart: '<path d="M6 22h32l-4 11H10z"/><path d="M6 22c3-5 9-7 16-7s13 2 16 7"/><circle cx="17" cy="19" r="1.4"/><circle cx="25" cy="18" r="1.1"/><circle cx="29" cy="20.5" r="1"/>',
  cake: '<path d="M8 22h28v14H8z"/><path d="M8 28c3 2 5 2 7 0s5-2 7 0 5 2 7 0 5-2 7 0"/><path d="M22 14v8M22 9c-1.5 1.5-1.5 3 0 4 1.5-1 1.5-2.5 0-4z"/>',
  toast: '<path d="M10 36V20a7 7 0 0 1-1-12c3-3 8-3 13-3s10 0 13 3a7 7 0 0 1-1 12v16z"/><path d="M16 22h12"/>',
};

function fmtPrice(p) {
  if (typeof p !== 'number') return '';
  return new Intl.NumberFormat(lang === 'pt' ? 'pt-PT' : 'en-GB', { style: 'currency', currency: 'EUR' }).format(p);
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function renderMenu() {
  const grid = $('#menu-grid');
  if (!grid) return;
  grid.innerHTML = MENU.map((item) => {
    const name = item.name[lang] ?? item.name.pt;
    const desc = item.desc[lang] ?? item.desc.pt;
    const price = fmtPrice(item.price);
    const media = item.image
      ? `<img class="card__img" src="${esc(item.image)}" alt="" loading="lazy" decoding="async" width="600" height="375">`
      : `<svg class="card__icon" viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[item.icon] || ICONS.cup}</svg>`;
    return `<li class="menu__item"><article class="card">
      ${media}
      <div class="card__top"><h3 class="card__name">${esc(name)}</h3>${price ? `<span class="card__price">${esc(price)}</span>` : ''}</div>
      <p class="card__desc">${esc(desc)}</p>
    </article></li>`;
  }).join('');
}

function renderHours() {
  const box = $('#hours');
  if (!box) return;
  const known = HOURS.some((h) => h.opens);
  if (!known) {
    box.innerHTML = `<p>${esc(t(lang, 'visit.closes'))}</p><p class="hours-note">${esc(t(lang, 'visit.hoursTodo'))}</p>`;
    return;
  }
  const today = (new Date().getDay() + 6) % 7; // Monday = 0
  box.innerHTML = `<table class="hours"><tbody>${HOURS.map((h, i) => {
    const time = h.closed ? t(lang, 'visit.closed') : `${h.opens ?? '—'} – ${h.closes ?? '—'}`;
    return `<tr${i === today ? ' class="is-today"' : ''}><td>${esc(h.day[lang] ?? h.day.pt)}</td><td>${esc(time)}</td></tr>`;
  }).join('')}</tbody></table>`;
}

function applyLinks() {
  $$('[data-link]').forEach((a) => {
    const href = BUSINESS.links[a.dataset.link];
    if (href) a.href = href;
  });
}

function setLang(next) {
  lang = next;
  applyLang(lang);
  renderMenu();
  renderHours();
  const burger = $('#burger');
  if (burger) burger.setAttribute('aria-label', t(lang, burger.getAttribute('aria-expanded') === 'true' ? 'menu.close' : 'menu.open'));
  if (motion) ScrollTrigger.refresh();
}

$$('[data-lang-btn]').forEach((btn) => btn.addEventListener('click', () => setLang(btn.dataset.langBtn)));
const yearEl = $('#year');
if (yearEl) yearEl.textContent = String(new Date().getFullYear());
applyLinks();
setLang(lang);

/* ---------------------------------------------------------------------
   3D scene (loaded in the background while the loader is shown)
   --------------------------------------------------------------------- */
function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (e) { return false; }
}

const scenePromise = (async () => {
  if (!webglAvailable()) { root.classList.add('no-webgl'); return null; }
  try {
    const mod = await import('./scene.js');
    const scene = mod.createScene($('#scene'), { mobile, reducedMotion: reduced });
    return { mod, scene };
  } catch (err) {
    console.warn('[coffee-spot] 3D scene unavailable:', err);
    root.classList.add('no-webgl');
    return null;
  }
})();

const withTimeout = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(() => r(null), ms))]);

/* ---------------------------------------------------------------------
   Smooth scroll
   --------------------------------------------------------------------- */
function initLenis() {
  if (!motion || !Lenis) return;
  lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
}

function scrollToTarget(target) {
  if (!target) return;
  if (lenis) lenis.scrollTo(target, { duration: 1.6 });
  else target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
}

/* ---------------------------------------------------------------------
   Fullscreen menu
   --------------------------------------------------------------------- */
const burger = $('#burger');
const overlay = $('#nav-overlay');
const inertTargets = [$('#main'), $('.footer'), $('.skip-link')];
let closeTimer = 0;

function openMenu() {
  clearTimeout(closeTimer);
  overlay.hidden = false;
  requestAnimationFrame(() => requestAnimationFrame(() => overlay.classList.add('is-open')));
  burger.setAttribute('aria-expanded', 'true');
  burger.setAttribute('aria-label', t(lang, 'menu.close'));
  root.classList.add('menu-open');
  inertTargets.forEach((el) => el && (el.inert = true));
  if (lenis) lenis.stop();
  setTimeout(() => $('a', overlay)?.focus(), 60);
}

function closeMenu({ returnFocus = true } = {}) {
  overlay.classList.remove('is-open');
  burger.setAttribute('aria-expanded', 'false');
  burger.setAttribute('aria-label', t(lang, 'menu.open'));
  root.classList.remove('menu-open');
  inertTargets.forEach((el) => el && (el.inert = false));
  if (lenis) lenis.start();
  closeTimer = setTimeout(() => { overlay.hidden = true; }, reduced ? 0 : 800);
  if (returnFocus) burger.focus();
}

burger.addEventListener('click', () => (burger.getAttribute('aria-expanded') === 'true' ? closeMenu() : openMenu()));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') closeMenu();
});

/* In-page anchors */
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute('href');
  const target = id.length > 1 ? document.querySelector(id) : null;
  if (!target) return;
  e.preventDefault();
  const fromMenu = overlay.contains(a);
  if (fromMenu) closeMenu({ returnFocus: false });
  setTimeout(() => scrollToTarget(target), fromMenu && !reduced ? 350 : 0);
  if (history.replaceState) history.replaceState(null, '', id);
});

/* ---------------------------------------------------------------------
   Scroll-driven animations
   --------------------------------------------------------------------- */
function initReveals() {
  ScrollTrigger.batch('.reveal', {
    start: 'top 88%',
    once: true,
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', stagger: 0.1, overwrite: true }),
  });

  // Menu cards stagger in (not hidden by default, so re-renders stay visible)
  ScrollTrigger.create({
    trigger: '#menu-grid',
    start: 'top 85%',
    once: true,
    onEnter: () => gsap.from('#menu-grid .card', { y: 60, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.08, clearProps: 'all' }),
  });

  // Hero text drifts up and fades as you leave
  gsap.to('.hero__inner', {
    yPercent: -25, opacity: 0, ease: 'none',
    scrollTrigger: { trigger: '#inicio', start: 'top top', end: 'bottom top', scrub: true },
  });
  gsap.to('.scroll-cue', {
    opacity: 0, ease: 'none',
    scrollTrigger: { trigger: '#inicio', start: 'top top', end: '20% top', scrub: true },
  });

  // Photos: subtle inner parallax
  $$('.chapter__photo img').forEach((img) => {
    gsap.fromTo(img, { yPercent: -6, scale: 1.12 }, {
      yPercent: 6, ease: 'none',
      scrollTrigger: { trigger: img.closest('.chapter'), start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });
}

function initCounters() {
  const counters = $$('.count');
  const run = () => counters.forEach((el) => {
    const to = parseFloat(el.dataset.to);
    const from = parseFloat(el.dataset.from || '0');
    const dec = parseInt(el.dataset.decimals || '0', 10);
    const o = { v: from };
    el.textContent = from.toFixed(dec);
    gsap.to(o, {
      v: to, duration: 2.2, ease: 'power3.out',
      onUpdate: () => { el.textContent = o.v.toFixed(dec); },
    });
  });
  ScrollTrigger.create({ trigger: '#numeros .stats__grid', start: 'top 80%', once: true, onEnter: run });
}

function initStory(ctx) {
  const stage = $('#stage');
  const glowAt = (gx, gy) => ({ '--gx': gx, '--gy': gy });

  if (!ctx) {
    // No WebGL: just move the warm glow around
    gsap.timeline({ scrollTrigger: { trigger: '#inicio', start: 'top top', endTrigger: '#casa', end: 'center center', scrub: 1 } })
      .to(stage, glowAt('32%', '45%')).to(stage, glowAt('68%', '50%')).to(stage, glowAt('32%', '55%'));
    return;
  }

  const { mod, scene } = ctx;
  const { KEYS } = mod;
  const st = scene.state;

  const tl = gsap.timeline({
    defaults: { ease: 'power1.inOut' },
    scrollTrigger: { trigger: '#inicio', start: 'top top', endTrigger: '#casa', end: 'center center', scrub: 1.2 },
  });
  tl.to(st, { ...KEYS.aroma, duration: 1.3 }, 0)
    .to(stage, { ...glowAt('32%', '40%'), duration: 1.3 }, 0)
    .to(st, { ...KEYS.nata, duration: 1 }, 1.3)
    .to(stage, { ...glowAt('70%', '55%'), duration: 1 }, 1.3)
    .to(st, { ...KEYS.casa, duration: 1 }, 2.3)
    .to(stage, { ...glowAt('30%', '55%'), duration: 1 }, 2.3);

  // Fade the 3D stage out for the content sections, back in for the CTA
  const syncActive = () => scene.setActive(parseFloat(gsap.getProperty(stage, 'opacity')) > 0.01);
  gsap.fromTo(stage, { autoAlpha: 1 }, {
    autoAlpha: 0, ease: 'none', immediateRender: false, onUpdate: syncActive,
    scrollTrigger: { trigger: '#numeros', start: 'top 85%', end: 'top 15%', scrub: true },
  });
  gsap.fromTo(stage, { autoAlpha: 0 }, {
    autoAlpha: 1, ease: 'none', immediateRender: false, onUpdate: syncActive,
    scrollTrigger: { trigger: '#cta', start: 'top 70%', end: 'top top', scrub: true },
  });
  gsap.fromTo(st, { ...KEYS.casa }, {
    ...KEYS.cta, ease: 'power1.out', immediateRender: false,
    scrollTrigger: { trigger: '#cta', start: 'top bottom', end: 'bottom bottom', scrub: 1.2 },
  });
  gsap.fromTo(stage, glowAt('30%', '55%'), {
    ...glowAt('50%', '80%'), immediateRender: false,
    scrollTrigger: { trigger: '#cta', start: 'top bottom', end: 'bottom bottom', scrub: true },
  });
}

/* ---------------------------------------------------------------------
   Start the site
   --------------------------------------------------------------------- */
let started = false;
async function startSite() {
  if (started) return;
  started = true;
  root.classList.remove('is-loading');
  loadingInert.forEach((el) => el && (el.inert = false));

  const ctx = await withTimeout(scenePromise, 8000);
  if (ctx) ctx.scene.start();
  if (!motion) return;

  if (lenis) lenis.start();
  initReveals();
  initCounters();
  initStory(ctx);

  gsap.from(['.hero__kicker', '.hero__title', '.hero__sub', '.hero__meta', '.scroll-cue'], {
    y: 60, opacity: 0, duration: 1.4, ease: 'expo.out', stagger: 0.09, delay: 0.1, clearProps: 'transform',
  });
  gsap.from('.header', { yPercent: -100, opacity: 0, duration: 1.2, ease: 'expo.out', delay: 0.3 });

  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener('load', () => ScrollTrigger.refresh());

  // Honour a deep link like /#menu after the intro
  if (location.hash && location.hash.length > 1) {
    const target = document.querySelector(location.hash);
    if (target) setTimeout(() => scrollToTarget(target), 400);
  }
}

/* ---------------------------------------------------------------------
   Loader
   --------------------------------------------------------------------- */
const loader = $('#loader');
const loadingInert = [$('#header'), $('#main'), $('.footer'), $('.skip-link')];
if (loader && !reduced) loadingInert.forEach((el) => el && (el.inert = true));

function removeLoader() {
  loader?.remove();
  startSite();
}

if (!loader || reduced) {
  // Reduced motion: no loader animation at all
  removeLoader();
} else if (!motion) {
  // Libraries failed to load: keep the button, simple fade
  $('#loader-btn').addEventListener('click', () => {
    loader.style.transition = 'opacity .5s';
    loader.style.opacity = '0';
    setTimeout(removeLoader, 500);
  }, { once: true });
} else {
  initLenis();
  const btn = $('#loader-btn');
  const pctEl = $('#loader-pct');
  btn.focus({ preventScroll: true });

  btn.addEventListener('click', async () => {
    btn.disabled = true;
    const counter = { v: 0 };
    const setPct = () => { pctEl.textContent = String(Math.round(counter.v)); };

    gsap.to(btn, { scale: 0.6, autoAlpha: 0, duration: 0.6, ease: 'power3.in' });
    gsap.to('.loader__progress', { autoAlpha: 1, duration: 0.6, delay: 0.35 });
    gsap.to('.loader__steam', { opacity: 1, duration: 1.2, delay: 0.4 });
    gsap.fromTo('.loader__fill', { yPercent: 100 }, { yPercent: 0, duration: 2.9, ease: 'power2.inOut', delay: 0.3 });

    await gsap.to(counter, { v: 90, duration: 2.4, ease: 'power2.inOut', delay: 0.3, onUpdate: setPct });
    await withTimeout(scenePromise, 6000);
    await gsap.to(counter, { v: 100, duration: 0.5, ease: 'power2.out', onUpdate: setPct });

    // Reveal: the coffee drains up and away
    startSite();
    await gsap.to(loader, { yPercent: -100, duration: 1.3, ease: 'expo.inOut', delay: 0.15 });
    loader.remove();
    $('#main').focus?.({ preventScroll: true });
  }, { once: true });
}
