/* The salary sums, kept apart from the page so they can be tested on their own.
 * South African 2027 tax year (1 March 2026 to 28 February 2027), person under 65. */
(function (root) {
  const REBATE = 17820, UIF_CEILING = 17712, DEDUCTION_PCT = 27.5, DEDUCTION_CAP = 430000;

  function annualTax(taxable) {
    if (taxable <= 245100) return taxable * .18;
    if (taxable <= 383100) return 44118 + (taxable - 245100) * .26;
    if (taxable <= 530200) return 79998 + (taxable - 383100) * .31;
    if (taxable <= 695800) return 125599 + (taxable - 530200) * .36;
    if (taxable <= 887000) return 185215 + (taxable - 695800) * .39;
    if (taxable <= 1878600) return 259783 + (taxable - 887000) * .41;
    return 666339 + (taxable - 1878600) * .45;
  }

  function calculate({ gross, retirementPct = 0, other = 0 }) {
    const pct = Math.min(DEDUCTION_PCT, Math.max(0, retirementPct));
    const retirement = Math.min(gross * pct / 100, DEDUCTION_CAP / 12);
    const paye = Math.max(0, (annualTax(Math.max(0, (gross - retirement) * 12)) - REBATE) / 12);
    const uif = Math.min(gross, UIF_CEILING) * .01;
    return { gross, paye, uif, retirement, other, net: Math.max(0, gross - retirement - paye - uif - other) };
  }

  const api = { annualTax, calculate };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SalaryCalc = api;
})(this);
