import { navigate } from 'astro:transitions/client';
import { navigation } from '../data/navigation';

// Only the public, static navigation pages are eligible. Never retain live form state.
const tabs = navigation.map(item => item.href);
const pages = new Map<string, Document>();
const sources = new Map<string, string>();
function parse(html: string) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('noscript').forEach(node => node.remove());
  return doc;
}

const pending = new Map<string, Promise<void>>();
const modules = new Set(Array.from(document.scripts, script => script.src));
const styles = new Map<string, Promise<void>>();
const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;

function warmStyle(href: string) {
  const existing = styles.get(href);
  if (existing) return existing;
  const ready = new Promise<void>((resolve, reject) => {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'style';
    link.href = href;
    link.onload = () => resolve();
    link.onerror = () => {
      styles.delete(href);
      reject();
    };
    document.head.append(link);
  });
  styles.set(href, ready);
  return ready;
}

async function prepare(path: string) {
  if (pages.has(path)) return;
  try {
    const response = await fetch(path, { priority: 'low' });
    if (!response.ok || new URL(response.url).pathname.replace(/\/$/, '') !== path.replace(/\/$/, '') || !response.headers.get('content-type')?.includes('text/html')) return;
    const html = await response.text();
    const page = parse(html);
    // Warm route modules without executing scripts or mounting hidden islands.
    const scripts = page.querySelectorAll<HTMLScriptElement>('script[type=module][src]');
    for (const script of scripts) {
      if (new URL(script.src).origin !== location.origin) continue;
      if (modules.has(script.src)) continue;
      modules.add(script.src);
      const preload = document.createElement('link');
      preload.rel = 'modulepreload';
      preload.href = script.src;
      document.head.append(preload);
    }
    if (!page.querySelector('meta[name="astro-view-transitions-enabled"]')) return;
    await Promise.all(Array.from(page.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]'),
      link => warmStyle(link.href)));
    sources.set(path, html);
    pages.set(path, page);
  } catch {
    // A cold tab still uses Astro's ordinary loader.
  } finally {
    pending.delete(path);
  }
}

document.addEventListener('astro:before-preparation', event => {
  if (event.formData || event.to.origin !== location.origin || event.to.search || event.to.hash) return;
  const path = event.to.pathname;
  if (!tabs.includes(path)) return;
  const fallback = event.loader;
  event.loader = async () => {
    await pending.get(path);
    if (event.signal.aborted) return;
    const page = pages.get(path) ?? (sources.has(path) ? parse(sources.get(path)!) : undefined);
    if (!page) return fallback();
    pages.delete(path);
    event.newDocument = page;
    const refill = () => {
      const html = sources.get(path);
      if (html && !pages.has(path) && !loading && !requested) pages.set(path, parse(html));
    };
    setTimeout(() => {
      if ('requestIdleCallback' in window) requestIdleCallback(deadline => {
        if (deadline.timeRemaining() >= 10) refill();
      });
      else refill();
    }, 650);
  };
});

// Fetch concurrently, but keep photos, videos and interactive islands lazy.
if (!connection?.saveData) {
  for (const path of tabs) pending.set(path, prepare(path));
}

type Request = { path: string; ticket: boolean };
let requested: Request | undefined;
let loading: Request | undefined;
let frame = 0;
let burstTimer = 0;
let lastTap = -Infinity;
const currentTab = () => document.getElementById('route-content')?.dataset.route ?? location.pathname;
document.addEventListener('tedx:select-tab', event => openTab((event as CustomEvent<string>).detail));

function flush() {
  frame = 0;
  if (loading || !requested) return;
  const next = requested;
  requested = undefined;
  if (next.path === currentTab() && !next.ticket) {
    if (location.pathname !== '/' || location.hash || location.search) history.replaceState(history.state, '', '/');
    delete document.body.dataset.pendingTab;
    window.dispatchEvent(new Event('tedx:tab-top'));
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    return;
  }
  loading = next;
  void navigate(next.path, {history: 'replace', info: {dock: true, ticket: next.ticket}})
    .catch(() => location.assign(next.ticket ? '/#ticket-prices' : next.path));
}

function openTab(path: string, ticket = false) {
  document.body.dataset.pendingTab = path;
  requested = {path, ticket};
  // Show the pill response immediately. Only repeated taps within the slide
  // window need a short settling delay before replacing the content.
  const now = performance.now();
  const rapid = now - lastTap < 340;
  lastTap = now;
  clearTimeout(burstTimer);
  cancelAnimationFrame(frame);
  frame = burstTimer = 0;
  if (rapid && !ticket) {
    burstTimer = window.setTimeout(() => {
      burstTimer = 0;
      if (!loading) frame = requestAnimationFrame(flush);
    }, 110);
  } else if (!loading) frame = requestAnimationFrame(flush);
}

// Finish initialization before starting another swap. Intermediate taps never queue up.
document.addEventListener('astro:page-load', () => {
  loading = undefined;
  if (!requested) delete document.body.dataset.pendingTab;
  if (requested && !frame && !burstTimer) frame = requestAnimationFrame(flush);
});

document.addEventListener('click', event => {
  if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  const link = (event.target as Element).closest<HTMLAnchorElement>('a[href]');
  if (!link || link.target || link.hasAttribute('download') || link.origin !== location.origin || link.search) return;
  if (link.pathname === '/' && link.hash === '#ticket-prices' && currentTab() !== '/') {
    event.preventDefault();
    openTab('/', true);
  } else if (!link.hash && tabs.includes(link.pathname) && !link.matches('.ted-nav-link')) {
    event.preventDefault();
    openTab(link.pathname);
  }
}, true);
