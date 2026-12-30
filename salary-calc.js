/* The salary sums, kept apart from the page so they can be tested on their own.
 * South African 2027 tax year (1 March 2026 to 28 February 2027), person under 65. */
(function (root) {
  const REBATE = 17820, UIF_CEILING = 17712, DEDUCTION_PCT = 27.5, DEDUCTION_CAP = 430000, MAX = 10000000;

  function annualTax(taxable) {
    if (taxable <= 245100) return taxable * .18;
    if (taxable <= 383100) return 44118 + (taxable - 245100) * .26;
    if (taxable <= 530200) return 79998 + (taxable - 383100) * .31;
    if (taxable <= 695800) return 125599 + (taxable - 530200) * .36;
    if (taxable <= 887000) return 185215 + (taxable - 695800) * .39;
    if (taxable <= 1878600) return 259783 + (taxable - 887000) * .41;
    return 666339 + (taxable - 1878600) * .45;
  }

  // Everything contributed leaves your pay, but only part of it lowers your tax:
  // up to 27.5% of pay, and never more than R430 000 a year.
  function calculate({ gross, retirementPct = 0, other = 0 }) {
    const retirement = gross * retirementPct / 100;
    const deductible = Math.min(retirement, gross * DEDUCTION_PCT / 100, DEDUCTION_CAP / 12);
    const paye = Math.max(0, (annualTax((gross - deductible) * 12) - REBATE) / 12);
    const uif = Math.min(gross, UIF_CEILING) * .01;
    const left = gross - retirement - paye - uif - other;
    return { gross, paye, uif, retirement, deductible, other, net: Math.max(0, left), shortfall: Math.max(0, -left) };
  }

  // The first entry that cannot be used, or null when all are fine.
  function problem({ gross, retirementPct, other }) {
    const entries = { grossSalary: gross, retirementPct, otherDeductions: other };
    for (const [field, value] of Object.entries(entries)) {
      if (Number.isNaN(value)) return { field, message: 'Please use numbers only.' };
      if (value < 0) return { field, message: 'Amounts cannot be negative. Please check your entries.' };
    }
    if (gross > MAX) return { field: 'grossSalary', message: 'Please enter a monthly salary of R10 000 000 or less.' };
    if (retirementPct > 100) return { field: 'retirementPct', message: 'A retirement contribution cannot be more than 100% of your salary.' };
    if (other > MAX) return { field: 'otherDeductions', message: 'Please enter monthly deductions of R10 000 000 or less.' };
    return null;
  }

  const api = { annualTax, calculate, problem };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SalaryCalc = api;
})(this);
