import assert from 'node:assert';
import { computeTotal } from './orderController.js';

assert.strictEqual(computeTotal([{ price: 10, qty: 2 }, { price: 5, qty: 3 }]), 35);
assert.strictEqual(computeTotal([]), 0);

console.log('ok');
