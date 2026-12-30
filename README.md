# Life After Matric SA

A practical, mobile-first life-skills website for young South Africans navigating work, salaries, tax, money and adulthood after matric or university.

## Build status

All 10 planned phases now have dedicated site sections and pages:

1. ✅ Site architecture & navigation
2. ✅ Jobs & first job
3. ✅ Salary & payslips
4. ✅ SARS & tax
5. ✅ Money
6. ✅ Moving out
7. ✅ Cars
8. ✅ Education & career
9. ✅ Business & side hustles
10. ✅ Adulting admin

The site currently contains 60 HTML pages including the homepage, topic hubs and focused guides.

## Interactive tools

- South African salary / PAYE / UIF estimator
- Monthly budget calculator
- Emergency-fund target calculator
- Moving-out affordability calculator
- Car finance and ownership-cost calculator
- Business profit and break-even calculator

All tools run in the browser. User-entered values are not stored.

## Navigation

Every main topic has its own hub. Larger sections use sub-navigation plus previous/next links. Desktop and mobile navigation share the same page structure.

## Tech

Plain HTML, CSS and JavaScript so the site can run entirely on GitHub Pages with no backend or user accounts.

## Accuracy

Time-sensitive values such as tax brackets, government funding criteria and filing rules should always display the applicable period and be reviewed against official South African sources before annual updates.

Current salary estimator basis: **2027 tax year (1 March 2026–28 February 2027)**.

## Disclaimer

Educational information only. This project is not financial, tax, legal or employment advice.

## Yearly check: results page

`results.html` holds dates and fees for one matric class. Each December, check the dates, re-mark fees, NSFAS details and phone numbers at the sources listed at the bottom of that page, then update "Last checked". Raise `?v=` on the CSS and JS links in every page when those files change. `assets/share.png` is the picture shown when a link is shared.

## Tests

The salary sums live in `salary-calc.js`. Tests run on GitHub on every push:

- `tests/unit`: tax brackets, PAYE, UIF and retirement limits, with expected values worked out from the SARS table
- `tests/e2e`: the calculator page in Chromium, Firefox, WebKit and a phone-sized screen, including accessibility checks

When SARS changes the rates (usually 1 March), work out the new expected values first, then update `salary-calc.js`.
