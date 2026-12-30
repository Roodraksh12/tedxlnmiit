import { stepSpring } from '../components/liquid-glass/engine';

// Delegate once across Astro swaps. Keep drag handles on their own gesture physics.
const selector = 'main button, main summary, main a, footer a, .ted-nav-link, .ted-brand';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const controls = new AbortController();
const { signal } = controls;
type Press = { x: number; v: number; target: number; time: number; release: number };
const springs = new Map<HTMLElement, Press>();
const held = new Map<number | string, HTMLElement>();
let frame = 0;

function paint(now: number) {
  frame = 0;
  for (const [el, spring] of springs) {
    const dt = Math.min(.05, Math.max(.001, (now - spring.time) / 1000));
    spring.time = now;
    if (now >= spring.release) spring.target = 1;
    const down = spring.target < 1;
    const dock = el.matches(".ted-nav-mobile-label, .ted-nav-desktop-label");
    const moving = stepSpring(spring, spring.target,
      down ? { omega: 56, zeta: .93 } : dock ? { omega: 29, zeta: .72 } : { omega: 28, zeta: .66 }, dt);
    if (!el.isConnected || reduced.matches || (!moving && !down)) {
      el.style.removeProperty('--press-scale');
      el.removeAttribute('data-press-motion');
      springs.delete(el);
      continue;
    }
    el.style.setProperty('--press-scale', String(spring.x));
    if (moving || Number.isFinite(spring.release)) schedule();
  }
}
function schedule() {
  if (!frame) frame = requestAnimationFrame(paint);
}
function press(target: EventTarget | null, key: number | string) {
  if (reduced.matches || !(target instanceof Element)) return;
  const button = target.closest<HTMLElement>(selector);
  if (!button || button.matches(':disabled,[aria-disabled=true],.grip,[data-ticket-transition]') ||
      button.closest('.ticket-slide, .ticket-invite-stage')) return;
  const surface = button.matches('.ted-nav-link') ?
    button.querySelector<HTMLElement>(matchMedia('(max-width:1199px)').matches ? '.ted-nav-mobile-label' : '.ted-nav-desktop-label')! :
    button.matches('.gallery-open') ? button.querySelector<HTMLElement>('img')! : button;
  const now = performance.now();
  const spring = springs.get(surface) ?? { x: 1, v: 0, target: 1, time: now, release: Infinity };
  spring.time = now;
  spring.target = button.matches(".ted-nav-link") ? .91 : 1 - Math.min(.065, 7 / Math.max(100, surface.offsetWidth));
  spring.release = Infinity;
  surface.dataset.pressMotion = '';
  springs.set(surface, spring);
  held.set(key, surface);
  schedule();
}
function release(key: number | string, cancel = false) {
  const el = held.get(key);
  held.delete(key);
  if (!el) return;
  const spring = springs.get(el);
  if (!spring) return;
  const dock = !!el.closest('.ted-nav-link');
  spring.release = cancel ? 0 : performance.now() + (spring.x > .994 ? (dock ? 34 : 44) : 0);
  schedule();
}
function reset() {
  held.clear();
  for (const el of springs.keys()) {
    el.removeAttribute('data-press-motion');
    el.style.removeProperty('--press-scale');
  }
  springs.clear();
  cancelAnimationFrame(frame);
  frame = 0;
}
document.addEventListener('pointerdown', e => {
  if (e.isPrimary && e.button === 0) press(e.target, e.pointerId);
}, { capture: true, signal });
window.addEventListener('pointerup', e => release(e.pointerId), { capture: true, signal });
window.addEventListener('pointercancel', e => release(e.pointerId, true), { capture: true, signal });
document.addEventListener('keydown', e => {
  if (!e.repeat && (e.key === 'Enter' || e.key === ' ')) press(e.target, e.key);
}, { signal });
document.addEventListener('keyup', e => release(e.key), { signal });
window.addEventListener('blur', reset, { signal });
// The dock persists across swaps. Disconnected page controls are cleared by paint.
document.addEventListener('astro:before-swap', () => {
  for (const [key, el] of held) if (!el.closest('.ted-nav-links')) release(key, true);
  schedule();
}, { signal });
reduced.addEventListener('change', reset, { signal });
if (import.meta.hot) import.meta.hot.dispose(() => { controls.abort(); reset(); });
