import { useEffect, useRef, useState } from 'react';

/* ---- Has a person actually scrolled/touched/typed yet? Scroll effects start after that. ---- */
let interacted = false;
const interactSubs = new Set();
if (typeof window !== 'undefined') {
  const mark = () => {
    if (interacted) return;
    interacted = true;
    interactSubs.forEach((f) => f());
    interactSubs.clear();
  };
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((t) => window.addEventListener(t, mark, { passive: true, once: true }));
}
export const hasInteracted = () => interacted;
export function onInteract(fn) {
  if (interacted) {
    fn();
    return () => {};
  }
  interactSubs.add(fn);
  return () => interactSubs.delete(fn);
}

/**
 * Adds .is-in to every .reveal / .reveal-x once it has stayed on screen for a moment
 * (a short dwell, so a fast fling past a section doesn't trigger it, like the original).
 */
export function useRevealAll(deps = []) {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll('.reveal:not(.is-in), .reveal-x:not(.is-in)'));
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-in'));
      return undefined;
    }
    const timers = new Map();
    const waiting = new Set(); // on screen, waiting for the person to scroll or touch
    let io = null;
    const show = (el) => {
      el.classList.add('is-in');
      waiting.delete(el);
      if (io) io.unobserve(el);
      const t = timers.get(el);
      if (t) t.forEach(clearTimeout);
      timers.delete(el);
    };
    io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          const el = e.target;
          if (e.isIntersecting) {
            if (!timers.has(el)) {
              const quick = setTimeout(() => (hasInteracted() ? show(el) : waiting.add(el)), 450);
              const slow = setTimeout(() => show(el), 3200);
              timers.set(el, [quick, slow]);
            }
          } else if (timers.has(el)) {
            timers.get(el).forEach(clearTimeout);
            timers.delete(el);
            waiting.delete(el);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
    );
    els.forEach((el) => io.observe(el));
    const off = onInteract(() => Array.from(waiting).forEach(show));
    return () => {
      off();
      io.disconnect();
      timers.forEach((t) => t.forEach(clearTimeout));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/** Calls fn on every animation frame where the page scrolled or resized. */
export function useScrollFrame(fn) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => {
    let raf = 0;
    const run = () => {
      raf = 0;
      ref.current();
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(run);
    };
    run();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
}

export function useScrolledPast(px = 24) {
  const [on, setOn] = useState(false);
  useScrollFrame(() => setOn(window.scrollY > px));
  return on;
}

export function useMedia(query) {
  const get = () => (typeof window !== 'undefined' ? window.matchMedia(query).matches : false);
  const [m, setM] = useState(get);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setM(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return m;
}

export const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** Screen height for scroll effects, capped so a page-tall window (full-page screenshots) doesn't count as "everything on screen". */
export const viewH = () => Math.min(window.innerHeight || 900, 1200);
