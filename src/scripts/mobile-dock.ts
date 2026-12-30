export function mountMobileDock(nav: HTMLElement) {
  const links = [...nav.querySelectorAll<HTMLAnchorElement>('.ted-nav-link')];
  const pill = nav.querySelector<HTMLElement>('.dock-indicator')!;
  const controller = new AbortController();
  const { signal } = controller;
  const mobile = matchMedia('(max-width:1199px)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const icons = links.map(link => link.querySelector<HTMLElement>('.ted-nav-mobile-label')!);
  let selected: HTMLAnchorElement | undefined;
  let travel = 0, lastY = scrollY;
  const surface = nav.querySelector<HTMLElement>('.dock-surface')!;
  let flight: Animation | undefined;
  let resizeMotion: Animation | undefined;
  let captionMotion: Animation | undefined;
  let destination = "";
  const iconMotion = new Map<HTMLElement, Animation>();
  const duration = 420;
  // Shared damped spring. Limit overshoot separately from travel so a long
  // jump across the dock has the same gentle rebound as an adjacent tap.
  // WAAPI interpolates the curve at the display refresh rate.
  const intervals = Math.ceil(duration * 60 / 1000);
  const samples = Array.from({ length: intervals + 1 }, (_, index) => {
    const time = index / intervals;
    const phase = time * Math.PI * 2.4;
    const decay = .62;
    const response = 1 - Math.exp(-decay * phase) * (Math.cos(phase) + decay * Math.sin(phase));
    const approach = Math.min(1, time * 2.4);
    const progress = 1 - (1 - approach) ** 2 * (1 + 2 * approach);
    const tail = Math.max(0, (time - .8) / .2);
    const spring = (response - progress) * (1 - tail * tail * (3 - 2 * tail));
    return { time, progress, spring };
  });
  let openness = 1;
  let resizeFrame = 0;
  let lastTime = 0;

  // Layout owns the icon positions. Only the selected label consumes extra space.
  function renderSize() {
    const amount = openness * openness * (3 - 2 * openness);
    const fade = Math.max(0, Math.min(1, (amount - .88) / .12));
    nav.style.setProperty('--dock-open', String(amount));
    nav.style.setProperty('--caption-visibility', fade ? 'visible' : 'hidden');
    nav.style.setProperty('--caption-opacity', String(fade * fade * (3 - 2 * fade)));
  }

  function resize(now: number) {
    resizeFrame = 0;
    const end = nav.hasAttribute('data-compact') ? 0 : 1;
    const step = reduced.matches ? 1 : Math.min(32, now - lastTime) / 310;
    lastTime = now;
    openness += Math.sign(end - openness) * Math.min(step, Math.abs(end - openness));
    // The border-box observer positions the indicator after layout and before
    // paint. Reading its bounds here too forces a second layout on scroll.
    renderSize();
    if (openness !== end) resizeFrame = requestAnimationFrame(resize);
  }
  // Read the final layout once. Interrupted flights restart at the visible position.
  function place(previous?: DOMRect) {
    if (pill.hidden !== !selected) pill.hidden = !selected;
    if (!selected) return;
    const box = nav.getBoundingClientRect();
    const target = selected.getBoundingClientRect();
    const left = target.left - box.left;

    const height = mobile.matches ? 38 + 6 * openness ** 2 * (3 - 2 * openness) : 44;
    const width = target.width + 'px';
    const end = left + 'px';
    if (!previous && destination === end + width + height) return;
    destination = end + width + height;
    flight?.cancel();
    pill.style.height = height + 'px';
    pill.style.width = width;
    pill.style.left = end;
    if (!previous || reduced.matches) return;
    const start = previous.left - box.left;
    const distance = left - start;
    const stretch = mobile.matches ? Math.max(-15, Math.min(55, (Math.abs(distance) - 75) * .42)) : Math.min(18, Math.abs(distance) * .29);
    const direction = Math.sign(distance);
    const pull = direction * Math.min(52, Math.abs(distance));
    const edge = left < 6 || box.width - left - target.width < 6;
    const frames = samples.map(({ progress, spring }) => {
      const squeeze = edge ? Math.abs(pull) * spring : 0;
      const extra = stretch * Math.sin(Math.PI * progress) ** 2 - squeeze;
      const span = previous.width + (target.width - previous.width) * progress + extra;
      return {
        left: start + distance * progress - extra / 2 + pull * spring * (edge ? .77 : 1) + 'px',
        height: previous.height + (height - previous.height) * progress + 'px',
        width: span + 'px'
      };
    });
    flight = pill.animate(frames, { duration });
  }
  function select(link?: HTMLAnchorElement) {
    if (selected === link && destination) return;
    cancelAnimationFrame(resizeFrame);
    resizeFrame = 0;
    const animate = !!selected && !!link && !reduced.matches;
    const previous = animate ? pill.getBoundingClientRect() : undefined;
    const changed = selected !== link;
    const direction = changed && selected && link ? Math.sign(links.indexOf(link) - links.indexOf(selected)) : 0;
    const positions = animate && mobile.matches ? icons.map(icon => icon.getBoundingClientRect()) : [];
    const oldSurface = positions.length ? surface.getBoundingClientRect() : undefined;
    for (const animation of iconMotion.values()) animation.cancel();
    iconMotion.clear();
    resizeMotion?.cancel();
    nav.removeAttribute("data-compact");
    openness = 1;
    renderSize();
    selected = link;
    for (const item of links) {
      item.toggleAttribute('data-selected', item === link);
      if (item === link) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    }
    captionMotion?.cancel();
    // Finish measuring the new layout before writing any animation styles.
    const newWidth = positions.length ? nav.getBoundingClientRect().width : 0;
    const targets = positions.length ? icons.map(icon => icon.getBoundingClientRect()) : [];
    place(previous);
    if (previous && mobile.matches && link) {
      const caption = link.querySelector<HTMLElement>('.dock-caption')!;
      captionMotion = caption.animate([
        { opacity: 0 }, { opacity: 0, offset: .22 }, { opacity: 1, offset: .54 }, { opacity: 1 }
      ], { duration });
    }
    if (!positions.length) return;
    if (oldSurface?.width && (oldSurface.width !== newWidth || oldSurface.height !== 54)) {
      resizeMotion = surface.animate(samples.map(({ progress }) => ({
        width: oldSurface.width + (newWidth - oldSurface.width) * progress + 'px',
        height: oldSurface.height + (54 - oldSurface.height) * progress + 'px'
      })), { duration });
    }
    const active = links.indexOf(link!);
    icons.forEach((icon, i) => {
      const dx = positions[i].left - targets[i].left;
      const distance = Math.abs(i - active);
      // The new label displaces its neighbours, with less give farther away.
      const push = changed ? Math.sign(i - active) * 5 / (1 + distance * .46) : 0;
      const frames = samples.map(({ time, progress, spring }) => {
        const phase = Math.max(0, Math.min(1, (time - .025 * distance) / .86));
        const give = Math.sin(Math.PI * phase) ** 2;
        const rebound = distance === 0 ? direction * 31 : Math.sign(i - active) * 22 / distance;
        const x = dx * (1 - progress) + push * give + (changed ? rebound * spring : 0);
        return { transform: 'translate3d(' + x + 'px,0,0)' };
      });
      iconMotion.set(icon, icon.animate(frames, { duration }));
    });
  }
  function compact(on: boolean) {
    if (nav.hasAttribute('data-compact') === (on && mobile.matches)) return;
    nav.toggleAttribute('data-compact', on && mobile.matches);
    if (resizeFrame) return;
    // Let the horizontal tab movement land before changing its width.
    const begin = () => {
      if (signal.aborted || resizeFrame || openness === (nav.hasAttribute('data-compact') ? 0 : 1)) return;
      lastTime = performance.now();
      resizeFrame = requestAnimationFrame(resize);
    };
    if (flight?.playState === 'running') flight.finished.then(begin, () => {});
    else begin();
    travel = 0;
  }
  function sync() {
    const path = document.body.dataset.pendingTab ?? document.getElementById('route-content')?.dataset.route ?? location.pathname;
    select(links.find(item => (item.pathname.replace(/\/$/, '') || '/') === path));
    lastY = scrollY;
    compact(false);
  }
  nav.dataset.live = '';
  sync();
  document.addEventListener('astro:after-swap', sync, { signal });
  const labels = nav.querySelectorAll<HTMLElement>('.dock-caption > span');
  const labelSizes = new ResizeObserver(entries => {
    for (const { target, contentRect } of entries) {
      if (contentRect.width) target.parentElement!.style.setProperty('--caption-width', contentRect.width + 'px');
    }
  });
  labels.forEach(label => labelSizes.observe(label));
  const observer = new ResizeObserver(() => place());
  links.forEach(link => observer.observe(link, { box: 'border-box' }));
  mobile.addEventListener('change', sync, { signal });
  window.addEventListener('scroll', () => {
    const y = Math.max(0, scrollY);
    const delta = y - lastY;
    lastY = y;
    if (!mobile.matches) return;
    if (y <= 24) return compact(false);
    travel = Math.sign(delta) === Math.sign(travel) ? travel + delta : delta;
    if (travel >= 36 || travel <= -26) compact(travel > 0);
  }, { passive: true, signal });

  // A swipe can suppress the next native click on touch browsers.
  let tap: { id: number; x: number; y: number; link: HTMLAnchorElement } | undefined;
  let lastTap = -Infinity;
  nav.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch' || !event.isPrimary) return;
    const link = (event.target as Element).closest<HTMLAnchorElement>('.ted-nav-link');
    if (link) tap = { id: event.pointerId, x: event.clientX, y: event.clientY, link };
  }, { signal });
  nav.addEventListener('pointermove', event => {
    if (tap?.id === event.pointerId && Math.hypot(event.clientX - tap.x, event.clientY - tap.y) > 8) tap = undefined;
  }, { signal });
  nav.addEventListener('pointercancel', () => { tap = undefined; }, { signal });
  nav.addEventListener('pointerup', event => {
    if (tap?.id !== event.pointerId) return;
    const { link } = tap;
    tap = undefined;
    lastTap = performance.now();
    link.click();
  }, { signal });
  nav.addEventListener('click', event => {
    if (event.detail && performance.now() - lastTap < 400) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const link = (event.target as Element).closest<HTMLAnchorElement>('.ted-nav-link');
    if (link) {
      event.preventDefault();
      select(link);
      compact(false);
      document.dispatchEvent(new CustomEvent('tedx:select-tab', { detail: link.pathname }));
    }
  }, { signal });
  return () => {
    controller.abort();
    cancelAnimationFrame(resizeFrame);
    observer.disconnect();
    labelSizes.disconnect();
    captionMotion?.cancel();
    resizeMotion?.cancel();
    flight?.cancel();
    for (const animation of iconMotion.values()) animation.cancel();
    nav.removeAttribute('data-live');
  };
}
