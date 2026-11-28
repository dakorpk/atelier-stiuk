// Atelier Stiuk — nawigacja i ruch. Projekt pokazowy.
import { initProbnik } from './probnik.js';
import { initQuote } from './wycena.js';

// Klasa .js ukrywa elementy .reveal do czasu animacji — dodajemy ją tylko, gdy ten skrypt naprawdę działa.
document.documentElement.classList.add('js');

export const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/** Menu na telefonie: przycisk otwiera/zamyka, klik w link lub Esc zamyka. */
export function initNav() {
  const toggle = document.querySelector('[data-nav-toggle]');
  const menu = document.getElementById('menu');
  if (!toggle || !menu) return;
  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('is-open', open);
  };
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (e) => { if (/** @type {HTMLElement} */ (e.target).closest('a')) setOpen(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) { setOpen(false); toggle.focus(); }
  });
}

/** Dodaje .is-visible elementom .reveal, gdy wjadą na ekran (raz). Przy „ogranicz ruch” od razu wszystkim. */
export function initReveal(root = document) {
  const items = [...root.querySelectorAll('.reveal')];
  if (reducedMotion.matches || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    }
  }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
  items.forEach((el) => io.observe(el));
}

/** Przyklejony „Umów wycenę” na telefonie: widoczny poza hero, wyceną i stopką. */
export function initStickyCta() {
  const cta = document.querySelector('.sticky-cta');
  const watched = ['start', 'wycena', 'kontakt'].map((id) => document.getElementById(id));
  if (!cta || watched.some((el) => !el) || !('IntersectionObserver' in window)) return;
  const state = new Map(watched.map((el, i) => [el, i === 0]));
  const update = () => {
    const show = [...state.values()].every((v) => !v);
    cta.classList.toggle('is-shown', show);
    cta.setAttribute('aria-hidden', String(!show));
    cta.tabIndex = show ? 0 : -1;
  };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => state.set(e.target, e.isIntersecting));
    update();
  });
  watched.forEach((el) => io.observe(el));
}

function init() {
  initNav();
  initReveal();
  const probnik = document.querySelector('[data-probnik]');
  initProbnik(probnik);
  initQuote(document.getElementById('quote'), {
    card: document.getElementById('project-card'),
    progress: document.querySelector('[data-quote-progress]'),
    getPalette: () => probnik?.dataset.summary ?? '',
  });
  initStickyCta();
}

init();
