/** Process a single product image with Sharp (enhance + brand canvas). */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const id = process.argv[2];
if (!id) process.exit(1);

const SRC_DIR = path.resolve(__dirname, '../assets/products/source');
const OUT_DIR = path.resolve(__dirname, '../assets/products/german-silver');
const map = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'product-image-map.json'), 'utf8')
);
const entry = map.find((e) => e.id === id);
if (!entry) process.exit(1);

const CANVAS_W = 1200;
const CANVAS_H = 1500;
const PADDING = 0.08;

async function brandCanvas() {
  const svg = `<svg width="${CANVAS_W}" height="${CANVAS_H}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#F6F1E9"/>
        <stop offset="100%" stop-color="#EDE5D8"/>
      </linearGradient>
      <radialGradient id="v" cx="50%" cy="40%" r="60%">
        <stop offset="0%" stop-color="rgba(255,255,255,0.4)"/>
        <stop offset="100%" stop-color="rgba(255,255,255,0)"/>
      </radialGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#g)"/>
    <rect width="100%" height="100%" fill="url(#v)"/>
  </svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

async function run() {
  const srcPath = path.join(SRC_DIR, `${entry.id}.png`);
  if (!fs.existsSync(srcPath)) throw new Error('source missing: ' + srcPath);
  const outPath = path.join(OUT_DIR, `${entry.id}.jpg`);
  fs.mkdirSync(OUT_DIR, { recursive: true });

  let pipeline = sharp(srcPath).rotate();
  try {
    pipeline = pipeline.trim({ threshold: 12 });
  } catch {
    /* trim not always applicable */
  }

  const enhanced = await pipeline
    .normalize()
    .modulate({ brightness: 1.02, saturation: 1.04 })
    .sharpen({ sigma: 0.9, m1: 0.5, m2: 0.35 })
    .png()
    .toBuffer();

  const meta = await sharp(enhanced).metadata();
  const maxW = CANVAS_W * (1 - PADDING * 2);
  const maxH = CANVAS_H * (1 - PADDING * 2);
  const scale = Math.min(maxW / meta.width, maxH / meta.height, 1);
  const w = Math.round(meta.width * scale);
  const h = Math.round(meta.height * scale);
  const left = Math.round((CANVAS_W - w) / 2);
  const top = Math.round((CANVAS_H - h) / 2);

  const product = await sharp(enhanced)
    .resize(w, h, { fit: 'inside', kernel: sharp.kernel.lanczos3 })
    .png()
    .toBuffer();

  const bg = await brandCanvas();
  await sharp(bg)
    .composite([{ input: product, left, top }])
    .jpeg({ quality: 93, mozjpeg: true })
    .toFile(outPath);

  console.log(`OK ${entry.id}`);
}

run().catch((e) => {
  console.error(`FAIL ${entry.id}:`, e.message);
  process.exit(1);
});
