/**
 * Process German Silver product photos: remove background, place on brand canvas, sharpen.
 */
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const sharp = require('sharp');
const { removeBackground } = require('@imgly/background-removal-node');

const SRC_DIR = path.resolve(
  'C:/Users/Admin/.cursor/projects/d-Dixit-Kriza-Website-Web-Pages-from-Claude/assets'
);
const OUT_DIR = path.resolve(__dirname, '../assets/products/german-silver');

const CANVAS_W = 1200;
const CANVAS_H = 1500;
const PADDING = 0.1;
const BG_TOP = { r: 246, g: 241, b: 233 }; // --bone
const BG_BOTTOM = { r: 237, g: 229, b: 216 }; // --mist

async function brandCanvas() {
  const svg = `<svg width="${CANVAS_W}" height="${CANVAS_H}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="rgb(${BG_TOP.r},${BG_TOP.g},${BG_TOP.b})"/>
        <stop offset="100%" stop-color="rgb(${BG_BOTTOM.r},${BG_BOTTOM.g},${BG_BOTTOM.b})"/>
      </linearGradient>
      <radialGradient id="v" cx="50%" cy="42%" r="55%">
        <stop offset="0%" stop-color="rgba(255,255,255,0.35)"/>
        <stop offset="100%" stop-color="rgba(255,255,255,0)"/>
      </radialGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#g)"/>
    <rect width="100%" height="100%" fill="url(#v)"/>
  </svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

async function processOne(srcPath, outPath) {
  let cutout;
  try {
    const blob = await removeBackground(pathToFileURL(srcPath).href, {
      model: 'small',
      output: { format: 'image/png', quality: 0.95 },
    });
    cutout = Buffer.from(await blob.arrayBuffer());
  } catch (err) {
    console.warn(`  BG removal failed, using enhanced fit-on-canvas fallback: ${err.message}`);
    cutout = await sharp(srcPath)
      .rotate()
      .normalize()
      .sharpen({ sigma: 0.8, m1: 0.5, m2: 0.35 })
      .png()
      .toBuffer();
  }

  const meta = await sharp(cutout).metadata();
  const maxW = CANVAS_W * (1 - PADDING * 2);
  const maxH = CANVAS_H * (1 - PADDING * 2);
  const scale = Math.min(maxW / meta.width, maxH / meta.height, 1);
  const w = Math.round(meta.width * scale);
  const h = Math.round(meta.height * scale);
  const left = Math.round((CANVAS_W - w) / 2);
  const top = Math.round((CANVAS_H - h) / 2);

  const product = await sharp(cutout)
    .resize(w, h, { fit: 'inside', kernel: sharp.kernel.lanczos3 })
    .sharpen({ sigma: 0.6, m1: 0.5, m2: 0.35 })
    .png()
    .toBuffer();

  const shadow = await sharp({
    create: {
      width: w,
      height: Math.max(12, Math.round(h * 0.04)),
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([
      {
        input: Buffer.from(
          `<svg width="${w}" height="${Math.max(12, Math.round(h * 0.04))}"><ellipse cx="${w / 2}" cy="${Math.max(6, Math.round(h * 0.02))}" rx="${w * 0.28}" ry="${Math.max(6, Math.round(h * 0.015))}" fill="rgba(26,22,20,0.12)"/></svg>`
        ),
        top: 0,
        left: 0,
      },
    ])
    .png()
    .toBuffer();

  const bg = await brandCanvas();
  await sharp(bg)
    .composite([
      { input: shadow, left, top: top + h - Math.round(h * 0.02) },
      { input: product, left, top },
    ])
    .jpeg({ quality: 92, mozjpeg: true })
    .toFile(outPath);
}

async function main() {
  const mapPath = path.join(__dirname, 'product-image-map.json');
  if (!fs.existsSync(mapPath)) {
    console.error('Missing product-image-map.json');
    process.exit(1);
  }
  const map = JSON.parse(fs.readFileSync(mapPath, 'utf8'));
  fs.mkdirSync(OUT_DIR, { recursive: true });

  let done = 0;
  for (const entry of map) {
    const outPath = path.join(OUT_DIR, `${entry.id}.jpg`);
    if (fs.existsSync(outPath)) {
      console.log(`Skip ${entry.id} (exists)`);
      done++;
      continue;
    }
    const srcFile = fs
      .readdirSync(SRC_DIR)
      .find((f) => f.includes(entry.srcUuid));
    if (!srcFile) {
      console.warn(`Skip ${entry.id}: source not found (${entry.srcUuid})`);
      continue;
    }
    console.log(`Processing ${entry.id}…`);
    try {
      await processOne(path.join(SRC_DIR, srcFile), outPath);
      done++;
    } catch (err) {
      console.error(`Failed ${entry.id}:`, err.message);
    }
    if (global.gc) global.gc();
  }
  console.log(`Done. ${done}/${map.length} images → ${OUT_DIR}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
