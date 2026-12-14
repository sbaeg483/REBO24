import { STICKER_DEFINITIONS } from '../data/diaryData';

const imageCache = new Map<string, HTMLImageElement>();
const stickerUrlCache = new Map<string, string>();
const coverUrlCache = new Map<string, string>();

function loadImage(src: string): Promise<HTMLImageElement> {
  const cached = imageCache.get(src);
  if (cached && cached.complete) {
    return Promise.resolve(cached);
  }
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imageCache.set(src, img);
      resolve(img);
    };
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Flood-fills exterior background pixels from all 4 edges of a cropped canvas
 * so interior white fur/speech bubbles are preserved while exterior sheet paper becomes transparent.
 */
function floodRemoveBackground(
  canvas: HTMLCanvasElement,
  isBgPixel: (r: number, g: number, b: number) => boolean
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const { width, height } = canvas;
  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;
  const visited = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  let head = 0;
  let tail = 0;

  const tryPush = (x: number, y: number) => {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    const idx = y * width + x;
    if (visited[idx]) return;
    const p = idx * 4;
    if (isBgPixel(data[p], data[p + 1], data[p + 2])) {
      visited[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < width; x++) {
    tryPush(x, 0);
    tryPush(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    tryPush(0, y);
    tryPush(width - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    const p = idx * 4;
    data[p + 3] = 0; // transparent

    const x = idx % width;
    const y = (idx - x) / width;

    tryPush(x + 1, y);
    tryPush(x - 1, y);
    tryPush(x, y + 1);
    tryPush(x, y - 1);
  }

  ctx.putImageData(imgData, 0, 0);
}

/**
 * Trims transparent outer padding around the extracted sticker.
 */
function trimTransparent(canvas: HTMLCanvasElement, pad = 4): HTMLCanvasElement {
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  const { width, height } = canvas;
  const data = ctx.getImageData(0, 0, width, height).data;

  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const alpha = data[(y * width + x) * 4 + 3];
      if (alpha > 20) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX <= minX || maxY <= minY) {
    return canvas;
  }

  const sx = Math.max(0, minX - pad);
  const sy = Math.max(0, minY - pad);
  const sw = Math.min(width - sx, maxX - minX + 1 + pad * 2);
  const sh = Math.min(height - sy, maxY - minY + 1 + pad * 2);

  const out = document.createElement('canvas');
  out.width = sw;
  out.height = sh;
  const outCtx = out.getContext('2d');
  if (outCtx) {
    outCtx.drawImage(canvas, sx, sy, sw, sh, 0, 0, sw, sh);
  }
  return out;
}

export async function extractAllStickers(): Promise<Record<string, string>> {
  const result: Record<string, string> = {};

  const needFace = STICKER_DEFINITIONS.some(
    (s) => s.sheet === 'face' && !stickerUrlCache.has(s.id)
  );
  const needFull = STICKER_DEFINITIONS.some(
    (s) => s.sheet === 'full' && !stickerUrlCache.has(s.id)
  );

  const [faceImg, fullImg] = await Promise.all([
    needFace ? loadImage(`${import.meta.env.BASE_URL}assets/aistudio/IMG_1035_3e548f9c.jpeg`) : Promise.resolve(null),
    needFull ? loadImage(`${import.meta.env.BASE_URL}assets/aistudio/IMG_1034_3a07f520.jpeg`) : Promise.resolve(null),
  ]);

  for (const def of STICKER_DEFINITIONS) {
    if (!def.crop || !def.sheet) continue;
    const cached = stickerUrlCache.get(def.id);
    if (cached) {
      result[def.id] = cached;
      continue;
    }

    const img = def.sheet === 'face' ? faceImg : fullImg;
    if (!img) continue;

    const sx = Math.round(def.crop.x * img.naturalWidth);
    const sy = Math.round(def.crop.y * img.naturalHeight);
    const sw = Math.round(def.crop.w * img.naturalWidth);
    const sh = Math.round(def.crop.h * img.naturalHeight);

    const canvas = document.createElement('canvas');
    canvas.width = sw;
    canvas.height = sh;
    const ctx = canvas.getContext('2d');
    if (!ctx) continue;

    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

    if (def.sheet === 'full') {
      // Full sheet has pure white background outside the die-cut dashed outline
      floodRemoveBackground(canvas, (r, g, b) => r > 236 && g > 236 && b > 236);
    } else {
      // Face sheet has warm beige grid paper (#f2ead6 + #ddd3bc grid lines) vs bright neutral white die-cut & speech bubbles
      floodRemoveBackground(canvas, (r, g, b) => {
        const isWarmBeige = r > 185 && g > 175 && b > 145 && r - b >= 6;
        return isWarmBeige;
      });
    }

    const trimmed = trimTransparent(canvas, 3);
    const url = trimmed.toDataURL('image/png');
    stickerUrlCache.set(def.id, url);
    result[def.id] = url;
  }

  return result;
}

/**
 * Extracts REBO peeking mascot from the monthly sheet or head from memo pad.
 */
export async function extractMascotCutout(
  key: 'peeking-rebo' | 'memo-head'
): Promise<string> {
  const cached = stickerUrlCache.get(`mascot-${key}`);
  if (cached) return cached;

  if (key === 'peeking-rebo') {
    const img = await loadImage(`${import.meta.env.BASE_URL}assets/aistudio/IMG_1038_b9778005.jpeg`);
    const sx = Math.round(0.648 * img.naturalWidth);
    const sy = Math.round(0.367 * img.naturalHeight);
    const sw = Math.round(0.194 * img.naturalWidth);
    const sh = Math.round(0.311 * img.naturalHeight);

    const canvas = document.createElement('canvas');
    canvas.width = sw;
    canvas.height = sh;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

      // Clear small corner regions where neighboring clouds, stars, hearts, or border stubs touch the crop box
      ctx.clearRect(0, 0, Math.round(sw * 0.24), Math.round(sh * 0.16));
      ctx.clearRect(Math.round(sw * 0.76), 0, Math.round(sw * 0.24), Math.round(sh * 0.28));
      ctx.clearRect(0, Math.round(sh * 0.30), Math.round(sw * 0.08), Math.round(sh * 0.26));
      ctx.clearRect(Math.round(sw * 0.90), Math.round(sh * 0.44), Math.round(sw * 0.10), Math.round(sh * 0.28));
      ctx.clearRect(0, Math.round(sh * 0.85), Math.round(sw * 0.11), Math.round(sh * 0.15));
      ctx.clearRect(Math.round(sw * 0.89), Math.round(sh * 0.85), Math.round(sw * 0.11), Math.round(sh * 0.15));

      // Remove white/cream paper background around REBO's outline
      floodRemoveBackground(canvas, (r, g, b) => r > 228 && g > 224 && b > 218);
      const trimmed = trimTransparent(canvas, 1);
      const url = trimmed.toDataURL('image/png');
      stickerUrlCache.set(`mascot-${key}`, url);
      return url;
    }
  }

  if (key === 'memo-head') {
    const img = await loadImage(`${import.meta.env.BASE_URL}assets/aistudio/IMG_1037_787e978e.jpeg`);
    const sx = Math.round(0.20 * img.naturalWidth);
    const sy = Math.round(0.106 * img.naturalHeight);
    const sw = Math.round(0.13 * img.naturalWidth);
    const sh = Math.round(0.138 * img.naturalHeight);

    const canvas = document.createElement('canvas');
    canvas.width = sw;
    canvas.height = sh;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
      // Remove both white memo paper and pale mint-green grid lines outside REBO's dark outline
      floodRemoveBackground(canvas, (r, g, b) => {
        const minC = Math.min(r, g, b);
        const maxC = Math.max(r, g, b);
        return minC > 185 && maxC - minC < 38;
      });
      const trimmed = trimTransparent(canvas, 2);
      const url = trimmed.toDataURL('image/png');
      stickerUrlCache.set(`mascot-${key}`, url);
      return url;
    }
  }

  return '';
}

/**
 * Recolors ONLY the pastel sage-green paper background of the REBO front/back cover
 * while keeping REBO's blue hoodie, pink hearts, yellow stars, clouds, and outlines true.
 */
export async function recolorDiaryCover(
  src: string,
  targetRgb: [number, number, number],
  themeId: string
): Promise<string> {
  if (themeId === 'mint') return src;

  const cacheKey = `${src}::${themeId}`;
  const cached = coverUrlCache.get(cacheKey);
  if (cached) return cached;

  const img = await loadImage(src);
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) return src;

  ctx.drawImage(img, 0, 0);
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imgData.data;

  const [tr, tg, tb] = targetRgb;
  const baseGreenLum = 205;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    // Identify the pastel green cover paper pixels cleanly
    const greenDomR = g - r;
    const greenDomB = g - b;
    if (g > 130 && greenDomR >= 8 && greenDomB >= 12) {
      // Smooth blend factor so anti-aliased crayon edges blend seamlessly
      const strength = Math.min(1, Math.min((greenDomR - 8) / 14, (greenDomB - 12) / 16));
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const ratio = Math.min(1.12, Math.max(0.65, lum / baseGreenLum));

      const nr = Math.min(255, Math.round(tr * ratio));
      const ng = Math.min(255, Math.round(tg * ratio));
      const nb = Math.min(255, Math.round(tb * ratio));

      data[i] = Math.round(r * (1 - strength) + nr * strength);
      data[i + 1] = Math.round(g * (1 - strength) + ng * strength);
      data[i + 2] = Math.round(b * (1 - strength) + nb * strength);
    }
  }

  ctx.putImageData(imgData, 0, 0);
  const url = canvas.toDataURL('image/jpeg', 0.92);
  coverUrlCache.set(cacheKey, url);
  return url;
}
