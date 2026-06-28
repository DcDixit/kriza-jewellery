const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const map = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'product-image-map.json'), 'utf8')
);
const outDir = path.resolve(__dirname, '../assets/products/german-silver');
fs.mkdirSync(outDir, { recursive: true });

let ok = 0;
for (const entry of map) {
  const out = path.join(outDir, `${entry.id}.jpg`);
  if (fs.existsSync(out) && fs.statSync(out).size > 10000) {
    console.log(`Skip ${entry.id}`);
    ok++;
    continue;
  }
  try {
    execSync(`node "${path.join(__dirname, 'process-one-image.js')}" ${entry.id}`, {
      stdio: 'inherit',
      cwd: path.resolve(__dirname, '..'),
    });
    ok++;
  } catch {
    console.error(`Batch stop at ${entry.id}`);
    break;
  }
}
console.log(`Finished ${ok}/${map.length}`);
