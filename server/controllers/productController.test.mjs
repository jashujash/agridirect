import assert from 'node:assert';
import { buildFilename } from '../middleware/upload.js';

const name = buildFilename('photo.jpg');
assert.ok(name.endsWith('.jpg'), 'should keep original extension');
assert.ok(!name.includes('/') && !name.includes('\\'), 'should contain no path separators');

const noExt = buildFilename('README');
assert.ok(!noExt.includes('/') && !noExt.includes('\\'), 'no separators without ext');

const png = buildFilename('a.b.PNG');
assert.ok(png.endsWith('.PNG'), 'should keep compound extension');

console.log('ok');
process.exit(0);
