// Checks the salary sums. Expected values were worked out separately from the SARS table for the
// 2027 tax year, not copied from the calculator:
// https://www.sars.gov.za/tax-rates/income-tax/rates-of-tax-for-individuals/
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { annualTax, calculate } = require('../../salary-calc.js');

const near = (actual, expected, label) =>
  assert.ok(Math.abs(actual - expected) < 0.005, `${label}: expected ${expected}, got ${actual}`);

// [taxable income a year, tax before the rebate]: the top of each bracket, then R100 above it
const BRACKETS = [
  [245100, 44118], [245200, 44144],
  [383100, 79998], [383200, 80029],
  [530200, 125599], [530300, 125635],
  [695800, 185215], [695900, 185254],
  [887000, 259783], [887100, 259824],
  [1878600, 666339], [1878700, 666384],
];
for (const [income, tax] of BRACKETS) {
  test(`annual tax on R${income} is R${tax}`, () => near(annualTax(income), tax, 'tax'));
}

// [gross a month, PAYE a month]
const PAYE = [
  [8249, 0], [8250, 0], [8251, 0.18],
  [20000, 2115], [20425, 2191.5], [20426, 2191.76],
  [31925, 5181.5], [31926, 5181.81], [156550, 54043.25],
];
for (const [gross, paye] of PAYE) {
  test(`PAYE on R${gross} a month is R${paye}`, () => near(calculate({ gross }).paye, paye, 'PAYE'));
}

// [gross a month, UIF a month]: 1%, capped at R17 712 of pay
for (const [gross, uif] of [[17711, 177.11], [17712, 177.12], [17713, 177.12], [150000, 177.12]]) {
  test(`UIF on R${gross} a month is R${uif}`, () => near(calculate({ gross }).uif, uif, 'UIF'));
}

test('no salary means no deductions', () => {
  const r = calculate({ gross: 0 });
  assert.deepEqual([r.paye, r.uif, r.retirement, r.net], [0, 0, 0, 0]);
});

test('payslip example: R18 000 with 5% retirement', () => {
  const r = calculate({ gross: 18000, retirementPct: 5 });
  near(r.retirement, 900, 'retirement'); near(r.paye, 1593, 'PAYE'); near(r.net, 15329.88, 'take-home');
});

test('27.5% retirement is fully deductible', () => {
  const r = calculate({ gross: 20000, retirementPct: 27.5 });
  near(r.retirement, 5500, 'retirement'); near(r.paye, 1125, 'PAYE'); near(r.net, 13197.88, 'take-home');
});

test('SC-01: a contribution above the R430 000 yearly limit still leaves your pay', () => {
  const r = calculate({ gross: 200000, retirementPct: 20 });
  near(r.retirement, 40000, 'retirement'); near(r.paye, 57470.75, 'PAYE'); near(r.net, 102352.13, 'take-home');
});

test('SC-02: a contribution above 27.5% still leaves your pay', () => {
  const r = calculate({ gross: 20000, retirementPct: 40 });
  near(r.retirement, 8000, 'retirement'); near(r.paye, 1125, 'PAYE'); near(r.net, 10697.88, 'take-home');
});

test('SC-04: deductions bigger than the pay are reported as a shortfall', () => {
  const r = calculate({ gross: 10000, other: 12000 });
  near(r.net, 0, 'take-home'); near(r.shortfall, 2415, 'shortfall');
});

test('a higher salary never means less take-home pay', () => {
  let last = -1;
  for (let gross = 0; gross <= 200000; gross += 25) {
    const { net } = calculate({ gross, retirementPct: 7.5 });
    assert.ok(net >= last, `take-home dropped at R${gross}`);
    last = net;
  }
});
