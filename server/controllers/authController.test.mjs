import assert from 'node:assert';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const secret = 'test-secret';
const id = 'user-123';

const token = jwt.sign({ id }, secret, { expiresIn: '7d' });
const decoded = jwt.verify(token, secret);
assert.strictEqual(decoded.id, id);

const hash = await bcrypt.hash('s3cret', 10);
assert.ok(await bcrypt.compare('s3cret', hash));
assert.ok(!(await bcrypt.compare('wrong', hash)));

console.log('ok');
