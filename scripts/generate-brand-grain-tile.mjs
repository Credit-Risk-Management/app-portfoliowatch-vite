/**
 * Build grain tile from auth-background.jpg (high-pass, top-left crop = fewer export seams).
 * Run: yarn generate-brand-grain
 */
import sharp from 'sharp';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const source = path.join(root, 'public/auth-background.jpg');
const out = path.join(root, 'public/pw-grain-tile.png');

const TILE = 512;
const BLUR_SIGMA = 14;
// Marketing export seams tend to sit center/right; sample upper-left.
const CROP_LEFT = 48;
const CROP_TOP = 36;

const { data: orig, info } = await sharp(source).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width, height, channels } = info;

const blurred = await sharp(source).blur(BLUR_SIGMA).ensureAlpha().raw().toBuffer();

const grain = Buffer.alloc(orig.length);
for (let i = 0; i < orig.length; i += channels) {
  const dr = orig[i] - blurred[i];
  const dg = orig[i + 1] - blurred[i + 1];
  const db = orig[i + 2] - blurred[i + 2];
  const amp = 4.2;
  grain[i] = Math.min(255, Math.max(0, (128 + dr * amp) | 0));
  grain[i + 1] = Math.min(255, Math.max(0, (128 + dg * amp) | 0));
  grain[i + 2] = Math.min(255, Math.max(0, (128 + db * amp) | 0));
  grain[i + 3] = 255;
}

const extractW = Math.min(TILE, width - CROP_LEFT);
const extractH = Math.min(TILE, height - CROP_TOP);

await sharp(grain, { raw: { width, height, channels } })
  .extract({ left: CROP_LEFT, top: CROP_TOP, width: extractW, height: extractH })
  .resize(TILE, TILE, { fit: 'fill' })
  .png()
  .toFile(out);

console.log('Wrote', out);