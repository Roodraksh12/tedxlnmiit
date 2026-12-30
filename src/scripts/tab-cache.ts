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

const pending = new Set<string>();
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
  if (pending.has(path) || pages.has(path)) return;
  pending.add(path);
  try {
    const response = await fetch(path, { priority: 'low' });
    if (!response.ok || response.redirected || !response.headers.get('content-type')?.includes('text/html')) return;
    const html = await response.text();
    const page = parse(html);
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
  const page = pages.get(path);
  if (!page) return;
  event.loader = async () => {
    // Astro consumes the document. Refill from pristine HTML after the slide
    // instead of deep-cloning every node in the input handler.
    pages.delete(path);
    event.newDocument = page;
    const refill = () => {
      const html = sources.get(path);
      if (html && !pages.has(path)) pages.set(path, parse(html));
    };
    setTimeout(() => {
      if ('requestIdleCallback' in window) requestIdleCallback(refill);
      else refill();
    }, 650);
  };
});

async function warmTabs() {
  if (connection?.saveData) return;
  const paths = tabs.filter(path => path !== location.pathname);
  if (tabs.includes(location.pathname)) paths.push(location.pathname);
  for (const path of paths) {
    await new Promise<void>(resolve => {
      if ('requestIdleCallback' in window) requestIdleCallback(() => resolve(), { timeout: 600 });
      else setTimeout(resolve, 40);
    });
    await prepare(path);
  }
}

if (document.readyState === 'complete') void warmTabs();
else window.addEventListener('load', warmTabs, { once: true });
