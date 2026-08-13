import assert from 'node:assert';
import { sumSales, countByStatus } from './adminController.js';

assert.strictEqual(sumSales([{ total: 100 }, { total: 50 }]), 150);
assert.strictEqual(sumSales([]), 0);

assert.deepStrictEqual(
  countByStatus(
    [{ status: 'placed' }, { status: 'placed' }, { status: 'fulfilled' }],
    ['placed', 'fulfilled', 'cancelled']
  ),
  { placed: 2, fulfilled: 1, cancelled: 0 }
);

console.log('ok');
