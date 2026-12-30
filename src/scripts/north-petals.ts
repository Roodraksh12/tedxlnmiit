export function createNorthPetals(lockup: HTMLElement, stage: HTMLElement, heading: HTMLElement, compass: HTMLElement) {
  const canvas = stage.querySelector<HTMLCanvasElement>("[data-north-petals]");
  const ctx = canvas?.getContext("2d");
  if (!canvas || !ctx) return;
  const offscreen = document.createElement("canvas");
  const ink = offscreen.getContext("2d", { willReadFrequently: true });
  if (!ink) return;
  const supporting = [...stage.querySelectorAll<HTMLElement>(".north-lockup-line span")];
  const spans = [...heading.querySelectorAll("span"), ...supporting];
  // The title can be a logo image: treat its "INVENTING" and "NORTH" bands as the two lines.
  const logo = heading.querySelector("img");
  // Bake the same ink matrix as the static wordmark once, instead of filtering
  // the entire transparent animation layer on every frame.
  let inkLogo: HTMLCanvasElement | undefined;
  let lightTheme = false;
  function logoSource(image: HTMLImageElement) {
    if (!lightTheme) return image;
    if (inkLogo) return inkLogo;
    const copy = document.createElement('canvas');
    copy.width = image.naturalWidth;
    copy.height = image.naturalHeight;
    const context = copy.getContext('2d', { willReadFrequently: true });
    if (!context) return image;
    context.drawImage(image, 0, 0);
    const pixels = context.getImageData(0, 0, copy.width, copy.height);
    const data = pixels.data;
    for (let i = 0; i < data.length; i += 4) {
      const green = data[i + 1];
      data[i] -= .92 * green;
      data[i + 1] = .08 * green;
      data[i + 2] -= .90 * green;
    }
    context.putImageData(pixels, 0, 0);
    inkLogo = copy;
    return copy;
  }
  const logoBands = [[0, .24], [.24, 1]];
  const clamp = (x: number) => Math.max(0, Math.min(1, x));
  const smooth = (x: number) => x * x * (3 - 2 * x);
  const ease = (p: number, start: number, end: number) => smooth(clamp((p - start) / (end - start)));
  let dpr = 1;
  let width = 0;
  let height = 0;
  let compact = false;
  let light = false;
  let painted = false;
  let typography: { weight: string; size: number; family: string; spacing: number; color: string; height: number }[] = [];
  let seed = 2143;
  const random = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);

  // Measure once per layout change, then follow the same transforms as the DOM.
  let originX = 0, originY = 0, pivotX = 0, pivotY = 0;
  let glyphs: DOMRect[] = [];
  function measureGlyphs() {
    const elements = [lockup, compass, ...(logo ? [logo] : [])];
    for (const el of elements) el.style.transform = 'none';
    const bounds = canvas!.getBoundingClientRect();
    const box = lockup.getBoundingClientRect();
    const art = compass.getBoundingClientRect();
    originX = box.left + box.width / 2 - bounds.left;
    originY = box.top + box.height / 2 - bounds.top;
    pivotX = art.left + art.width * .54 - bounds.left;
    pivotY = art.top + art.height * .45 - bounds.top;
    glyphs = [logo, ...spans].map(el => {
      const rect = el?.getBoundingClientRect() ?? box;
      return new DOMRect(rect.left - bounds.left - originX, rect.top - bounds.top - originY,
        rect.width, rect.height);
    });
    for (const el of elements) el.style.removeProperty('transform');
  }
  function lines(dx: number, dy: number, factor: number) {
    const project = ({x, y, width, height}: DOMRect) => ({
      left: originX + dx + x * factor, top: originY + dy + y * factor,
      width: width * factor, height: height * factor,
    });
    const rect = logo && project(glyphs[0]);
    const bands = rect ? logoBands.map(([start, end]) => ({
      x: rect.left, y: rect.top + rect.height * start,
      width: rect.width, height: rect.height * (end - start), text: "",
      font: "", spacing: "0px", color: "", band: [start, end] as number[] | undefined, supporting: false,
    })) : [];
    return bands.concat(spans.flatMap((span, index) => {
      const rect = project(glyphs[index + 1]);
      if (!rect.width || !rect.height) return [];
      const style = typography[index];
      const scale = rect.height / style.height;
      const isSupporting = supporting.includes(span);
      const text = span.textContent ?? "";
      return [{
        x: rect.left, y: rect.top,
        width: rect.width, height: rect.height, text: isSupporting ? text.toUpperCase() : text,
        font: `${style.weight} ${style.size * scale}px "${style.family}"`,
        spacing: `${style.spacing * scale}px`,
        color: style.color, band: undefined as number[] | undefined, supporting: isSupporting,
      }];
    }));
  }

  function drawText(geometry: ReturnType<typeof lines>, supportingOpacity = 1) {
    ink!.clearRect(0, 0, width, height);
    for (const line of geometry) {
      if (logo && line.band) {
        if (!logo.complete || !logo.naturalWidth) continue;
        const [start, end] = line.band;
        ink!.drawImage(logoSource(logo), 0, logo.naturalHeight * start, logo.naturalWidth, logo.naturalHeight * (end - start),
          line.x, line.y, line.width, line.height);
        continue;
      }
      ink!.font = line.font;
      ink!.letterSpacing = line.spacing;
      ink!.fillStyle = line.color;
      const metrics = ink!.measureText(line.text);
      const ascent = metrics.fontBoundingBoxAscent;
      const descent = metrics.fontBoundingBoxDescent;
      ink!.globalAlpha = line.supporting ? supportingOpacity : 1;
      ink!.fillText(line.text, line.x, line.y + (line.height + ascent - descent) / 2);
      ink!.globalAlpha = 1;
    }
  }

  function makePetals(geometry: ReturnType<typeof lines>) {
    drawText(geometry);
    const masks = geometry.map(line => {
      const x = Math.max(0, Math.floor(line.x * dpr));
      const y = Math.max(0, Math.floor(line.y * dpr));
      const w = Math.min(canvas.width, Math.ceil((line.x + line.width) * dpr)) - x;
      const h = Math.min(canvas.height, Math.ceil((line.y + line.height) * dpr)) - y;
      return w > 0 && h > 0 ? { x, y, w, h, pixels: ink!.getImageData(x, y, w, h).data } : null;
    });
    const palette = lightTheme
      ? ['#ea0028', '#8a0206', '#91080a', '#231313', '#1e1410']
      : ['#ea0028', '#a0182c', '#f16870', '#f8e8e7', '#fff5ec'];
    const petals = [];
    seed = 2143;
    const count = light ? 64 : compact ? 96 : 185;
    for (let attempts = 0; attempts < count * 18 && petals.length < count; attempts++) {
      const index = Math.floor(random() * geometry.length);
      const line = geometry[index];
      const u = random();
      const v = random();
      const mask = masks[index];
      if (!mask) continue;
      const px = Math.floor((line.x + line.width * u) * dpr) - mask.x;
      const py = Math.floor((line.y + line.height * v) * dpr) - mask.y;
      if (px < 0 || py < 0 || px >= mask.w || py >= mask.h ||
          mask.pixels[(py * mask.w + px) * 4 + 3] < 125) continue;
      petals.push({
        index, u, v, birth: .105 + .23 * u + random() * .045 + index * .022,
        vx: -.36 + random() * 1.45, vy: (random() - .60) * .44, wave: .8 + random() * 2.1,
        spin: (random() - .5) * 8, angle: random() * Math.PI * 2, size: 1.8 + random() * 4.3,
        color: palette[Math.floor(random() * palette.length)],
        returnDelay: random() * .10,
      });
    }
    return petals;
  }

  let petals: ReturnType<typeof makePetals> = [];

  function resize() {
    lightTheme = document.documentElement.dataset.theme === 'light';
    compact = matchMedia("(max-width: 700px)").matches;
    const nextLight = document.documentElement.dataset.motion === "light";
    petals = [];
    light = nextLight;
    const resolution = light || compact ? 1 : Math.min(devicePixelRatio || 1, 1.5);
    measureGlyphs();
    typography = spans.map(span => {
      const style = getComputedStyle(span);
      return {
        weight: style.fontWeight, size: parseFloat(style.fontSize),
        family: style.fontFamily.split(",")[0].replaceAll('"', ""),
        spacing: parseFloat(style.letterSpacing) || 0, color: style.color,
        height: span.offsetHeight || 1,
      };
    });
    if (width === canvas.clientWidth && height === canvas.clientHeight && dpr === resolution) return;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    dpr = resolution;
    canvas.width = offscreen.width = Math.max(1, Math.round(width * dpr));
    canvas.height = offscreen.height = Math.max(1, Math.round(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ink!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  const shape = new Path2D();
  shape.moveTo(-1, 0);
  shape.quadraticCurveTo(-.12, -.78, 1, -.22);
  shape.quadraticCurveTo(.40, .84, -1, 0);

  function paint(progress: number, dx: number, dy: number, scale: number, artX: number, artY: number) {
    if (painted) ctx.clearRect(0, 0, width, height);
    painted = false;
    const returnStart = compact ? .65 : .70;
    const returnEnd = compact ? .95 : .97;
    const amount = ease(progress, .10, compact ? .39 : .42) * (1 - ease(progress, returnStart, returnEnd));
    if (amount === 0 || width === 0 || height === 0) {
      if (lockup.style.getPropertyValue("--north-title-opacity")) {
        lockup.style.removeProperty("--north-title-opacity");
      }
      return;
    }

    const geometry = lines(dx, dy, scale);
    if (!petals.length) petals = makePetals(geometry);
    if (!petals.length) return;
    painted = true;
    const blend = ease(amount, .005, .17);
    const opacity = String(1 - blend);
    if (lockup.style.getPropertyValue("--north-title-opacity") !== opacity) {
      lockup.style.setProperty("--north-title-opacity", opacity);
    }
    if (amount < .999) {
      drawText(geometry, 1 - ease(progress, .26, .43));
      ink!.globalCompositeOperation = "destination-out";
      geometry.forEach((line, index) => {
        const erosion = ease(amount, index * .07, .91 + index * .045);
        const feather = Math.max(11, line.width * .095);
        const edge = line.x - feather + (line.width + feather * 2) * erosion;
        const mask = ink!.createLinearGradient(edge - feather, 0, edge + feather, 0);
        mask.addColorStop(0, "black");
        mask.addColorStop(1, "transparent");
        ink!.fillStyle = mask;
        ink!.fillRect(line.x - 4, line.y - 3, line.width + 8, line.height + 6);
      });
      ink!.globalCompositeOperation = "source-over";
      ctx.globalAlpha = blend;
      // Only upload the logo and caption rectangle, not the full screen.
      const x = Math.floor(Math.min(...geometry.map(l => l.x)) - 6);
      const y = Math.floor(Math.min(...geometry.map(l => l.y)) - 6);
      const w = Math.ceil(Math.max(...geometry.map(l => l.x + l.width)) - x + 6);
      const h = Math.ceil(Math.max(...geometry.map(l => l.y + l.height)) - y + 6);
      ctx.drawImage(offscreen, x*dpr, y*dpr, w*dpr, h*dpr, x, y, w, h);
      ctx.globalAlpha = 1;
    }

    const hubX = pivotX + artX;
    const hubY = pivotY + artY;
    const spread = Math.min(compact ? 72 : 170, width * .21);
    const collect = ease(progress, compact ? .36 : .41, compact ? .67 : .73);

    for (const petal of petals) {
      if (progress <= petal.birth) continue;
      const returnAt = returnStart + petal.returnDelay * (compact ? .65 : 1);
      const home = ease(progress, returnAt, returnEnd);
      if (home >= 1) continue;
      const line = geometry[petal.index];
      const fromX = line.x + line.width * petal.u;
      const fromY = line.y + line.height * petal.v;
      const flight = ease(progress, petal.birth, .48);
      const angle = petal.angle + progress * 5;
      const loop = spread * (.22 + .31 * Math.abs(petal.vx)) * (1 - .65 * collect);
      const orbitX = hubX + Math.cos(angle) * loop;
      const orbitY = hubY + Math.sin(angle) * loop * .62;
      const kick = Math.sin(flight * Math.PI) * spread * (1 - collect);
      const x = fromX + (orbitX - fromX) * flight * (1 - home) + petal.vx * kick;
      const y = fromY + (orbitY - fromY) * flight * (1 - home) + petal.vy * kick;
      const flutter = Math.cos(petal.angle + progress * petal.wave * 28);
      const size = petal.size * (compact ? .78 : .91) * (1 - .35 * collect * (1 - home));
      const rotation = petal.angle + progress * petal.spin * 3.5;
      const c = Math.cos(rotation) * size * dpr, s = Math.sin(rotation) * size * dpr;
      const squash = Math.max(.18, Math.abs(flutter));
      ctx.setTransform(c * squash, s * squash, -s, c, x * dpr, y * dpr);
      ctx.globalAlpha = ease(progress, petal.birth, petal.birth + .045) * (1 - home);
      ctx.fillStyle = petal.color;
      ctx.fill(shape);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
  }

  function prepare(dx: number, dy: number, scale: number) {
    if (!width || !height || petals.length || (logo && !logo.naturalWidth)) return;
    const geometry = lines(dx, dy, scale);
    if (geometry.length) petals = makePetals(geometry);
  }
  return { paint, resize, prepare };
}
