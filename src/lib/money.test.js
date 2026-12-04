import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rupees, splitCommission, toPaise } from './money';
test('rupees formats paise in Indian grouping with consistent decimals', () => {
  assert.equal(rupees(179900), '₹1,799');
  assert.equal(rupees(179910), '₹1,799.10');
  assert.equal(rupees(12345600), '₹1,23,456');
});
test('commission and payout always add back to the amount', () => {
  for (const amount of [toPaise(1999), toPaise(3599.5), 1, 333]) {
    const { commission, vendorPayout } = splitCommission(amount, 10);
    assert.equal(commission + vendorPayout, amount);
  }
});
