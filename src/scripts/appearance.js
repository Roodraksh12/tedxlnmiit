// Delegate once because the footer is replaced on navigation.
let active;
let taps = [];
function sync() {
  const light = document.documentElement.dataset.theme === 'light';
  document.querySelector('.appearance-switch')?.setAttribute('aria-checked', String(light));
}

function toggle(trigger) {
  const root = document.documentElement;
  const next = root.dataset.theme !== 'light';
  const apply = () => {
    root.dataset.theme = next ? 'light' : 'dark';
    sync();
    window.dispatchEvent(new Event('tedx:appearance'));
    try { localStorage.setItem('tedx-appearance', root.dataset.theme); } catch {}
  };
  if (active) return;
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    apply();
    return;
  }
  const box = trigger.getBoundingClientRect();
  root.style.setProperty('--theme-origin', (box.x + box.width / 2) + 'px ' + (box.y + box.height / 2) + 'px');
  root.dataset.revealing = '';
  const transition = document.startViewTransition(apply);
  active = transition;
  transition.finished.finally(() => {
    active = null;
    delete root.dataset.revealing;
    root.style.removeProperty('--theme-origin');
  });
}

document.addEventListener('astro:page-load', sync);
document.addEventListener('click', event => {
  const button = event.target.closest?.('.appearance-switch');
  const logo = event.target.closest?.('.ted-brand');
  if (!logo || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    taps = [];
    if (button) toggle(button);
    return;
  }
  // A normal logo click still navigates home immediately from another route.
  if (document.getElementById('route-content')?.dataset.route !== '/' || location.pathname !== '/' || location.hash || location.search) {
    taps = [];
    return;
  }
  event.preventDefault();
  const now = performance.now();
  taps = taps.filter(time => now - time < 2500);
  taps.push(now);
  if (taps.length === 5) {
    taps = [];
    toggle(logo);
  } else if (taps.length === 1 && scrollY > 0) {
    window.scrollTo({top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  }
}, {capture: true});
