// Shared setup: every test also fails if the page logs an error.
const base = require('@playwright/test');
const { expect } = base;

const test = base.test.extend({
  page: async ({ page }, use) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await use(page);
    expect(errors, 'browser console should have no errors').toEqual([]);
  },
});

// Browsers write rand amounts differently (R 1 125,00 or R1 125.00), so compare whole cents.
const cents = (text) => Number(text.replace(/\D/g, '') || NaN);
const expectRand = (page, id, rand) =>
  expect.poll(async () => cents(await page.locator(id).innerText()), { message: `${id} in cents` }).toBe(Math.round(rand * 100));

async function enter(page, { gross, retirement, other }) {
  if (retirement !== undefined) await page.getByLabel('Retirement contribution (%)').fill(String(retirement));
  if (other !== undefined) await page.getByLabel('Other monthly deductions (R)').fill(String(other));
  if (gross !== undefined) await page.getByLabel('Gross monthly salary (R)').fill(String(gross));
}

module.exports = { test, expect, expectRand, enter };
