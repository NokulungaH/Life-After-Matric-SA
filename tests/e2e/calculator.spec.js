const AxeBuilder = require('@axe-core/playwright').default;
const { test, expect, expectRand, enter } = require('./fixtures');

test.beforeEach(async ({ page }) => { await page.goto('salary.html'); });

test('shows an estimate for R20 000 when the page opens', async ({ page }) => {
  await expectRand(page, '#netPay', 17707.88);
  await expectRand(page, '#payeOut', 2115);
  await expectRand(page, '#uifOut', 177.12);
});

test('updates while you type', async ({ page }) => {
  await enter(page, { gross: 8250 });
  await expectRand(page, '#payeOut', 0);
  await expectRand(page, '#netPay', 8167.5);
});

test('works with the keyboard only', async ({ page }) => {
  await page.getByLabel('Gross monthly salary (R)').focus();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.type('30000');
  await page.keyboard.press('Enter');
  await expectRand(page, '#netPay', 25141.88);
});

test('gives the same answer as the example on the payslip page', async ({ page }) => {
  await enter(page, { gross: 18000, retirement: 5 });
  await expectRand(page, '#netPay', 15329.88);
  await page.goto('payslip.html');
  await expect(page.locator('main')).toContainText('R15 329.88');
});

test('asks for a salary when the box is empty', async ({ page }) => {
  await enter(page, { gross: '' });
  await expect(page.locator('#salaryExplain')).toHaveText('Enter a monthly salary to see the estimate.');
});

test('saves nothing, as the page promises', async ({ page, context }) => {
  await enter(page, { gross: 45678 });
  const stored = await page.evaluate(() => localStorage.length + sessionStorage.length);
  expect(stored).toBe(0);
  expect(await context.cookies()).toEqual([]);
  expect(page.url()).not.toContain('45678');
});

test('SC-01: retirement above the yearly limit is taken off take-home pay', async ({ page }) => {
  await enter(page, { gross: 200000, retirement: 20 });
  await expectRand(page, '#retirementOut', 40000);
  await expectRand(page, '#netPay', 102352.13);
  await expect(page.locator('#salaryExplain')).toContainText('lowers your tax');
});

test('SC-02: retirement above 27.5% is taken off take-home pay', async ({ page }) => {
  await enter(page, { gross: 20000, retirement: 40 });
  await expectRand(page, '#retirementOut', 8000);
  await expectRand(page, '#netPay', 10697.88);
  await expect(page.locator('#salaryExplain')).toContainText('27.5%');
});

test('SC-03: the Calculate button accepts any salary and percentage', async ({ page }) => {
  await page.evaluate(() => {
    window.submits = 0;
    document.getElementById('salaryForm').addEventListener('submit', () => { window.submits += 1; });
  });
  await enter(page, { gross: 18550.75, retirement: 7.25 });
  await page.getByRole('button', { name: 'Calculate' }).click();
  expect(await page.evaluate(() => window.submits)).toBe(1);
  await expect(page.locator('#salaryForm input:invalid')).toHaveCount(0);
});

test('SC-04: says how much is short when deductions are more than the pay', async ({ page }) => {
  await enter(page, { gross: 10000, other: 12000 });
  await expectRand(page, '#netPay', 0);
  await expect(page.locator('#salaryExplain')).toContainText(/2[\s,]415[.,]00/);
  await expect(page.locator('#salaryExplain')).toContainText('more than your pay');
});

test('SC-05: tells screen readers the new take-home pay', async ({ page }) => {
  await enter(page, { gross: 25000 });
  await expect(page.getByRole('status')).toContainText(/take-home pay.*21[\s,]441/i);
});

for (const [field, values] of [['salary', { gross: -5000 }], ['retirement', { retirement: -5 }], ['deduction', { other: -500 }]]) {
  test(`SC-06: a negative ${field} gets a message, not an estimate`, async ({ page }) => {
    await enter(page, values);
    await expect(page.locator('#salaryExplain')).toContainText('cannot be negative');
    await expect(page.locator('#netPay')).toHaveText('–');
    await expect(page.locator('#salaryForm [aria-invalid="true"]')).toHaveCount(1);
  });
}

test('SC-07: an impossible salary gets a message, not infinity', async ({ page }) => {
  await enter(page, { gross: '1e308' });
  await expect(page.locator('.result-card')).not.toContainText('∞');
  await expect(page.locator('#salaryExplain')).toContainText('or less');
});

test('has no serious accessibility problems', async ({ page }) => {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  const serious = results.violations.filter((v) => ['serious', 'critical'].includes(v.impact))
    .map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
  expect(serious).toEqual([]);
});

test('fits the screen without sideways scrolling', async ({ page }) => {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});
