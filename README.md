# travel-platform-playwright-ts
End-to-end QA project for Travel Platform's public production website using Playwright and TypeScript.

🏔️ **Automated QA Project – Travel Platform**
This repository presents an end-to-end QA case study based on the holiday booking website **Travel Platform**:  
🔗 [https://example.com/](https://example.com/)

---

## 🎯 Purpose
Demonstrate the ability to plan, organize, and execute **automated end-to-end tests** for a holiday booking platform, following professional QA practices with Playwright and TypeScript.

---

## 📋 Activities Performed
✅ Implemented Page Object Model (POM) for maintainable automation  
🧠 Defined test scenarios for the main user flows (search, filter, results, booking)  
🧾 Wrote automated test cases covering both positive and boundary scenarios  
🔍 Reviewed the live DOM through Playwright MCP and updated selectors and assertions on 12 June 2026
🐞 Validated public functionality without submitting enquiries, creating bookings, or making payments
📄 Structured documentation for technical and non-technical readers

---

## 🧪 Test Coverage
- Homepage loading and UI elements validation  
- Header, footer, favourites, customer portal, reviews, trust seals, and social links
- Search for holidays by duration, destination, and number of guests
- Apply accommodation, board, rating, feature, ski area, and resort filters
- Results page validation and navigation  
- Enquiry form field and client-side validation

The active suites cover public, read-only flows. Legacy booking page objects remain in the repository but are not part of the active test suites because the target is a production site.

## Production Safety
- Tests use normal Playwright interactions. The project does not implement stealth, CAPTCHA bypass, fingerprint spoofing, or anti-bot evasion.
- Execution is serialized with one worker and no automatic retries to keep production traffic predictable.
- Do not use real customer data. Do not submit enquiry, booking, login, or payment forms.
- Selectors and expected content were checked against the live site through MCP on 12 June 2026 and may require maintenance when the site changes.

---

## 🧰 Tools Used
- **Playwright** – test automation framework  
- **TypeScript** – typed scripting for maintainability  
- Node.js – project runtime  
- HTML reports (Playwright Test Reporter)  
- Screenshots for test evidence  

---

## 📁 Repository Structure
```
├── tests/ # End-to-end test scripts
│ ├── search.spec.ts
│ ├── home.spec.ts
│ ├── home.mobile.spec.ts
│ ├── components.spec.ts
│ └── enquire.spec.ts
├── pages/ # Page Objects
│ ├── home.page.ts
│ ├── search.page.ts
│ ├── components.page.ts
│ └── enquire.page.ts
├── playwright.config.ts # Playwright configuration
├── package.json # Node.js project dependencies
├── tsconfig.json # TypeScript configuration
└── README.md # Project documentation
```
---

## ▶️ How to Run the Tests

1. Clone the repository:
git clone https://github.com/gabrielsouza80/travel-platform-playwright-ts
 cd travel-platform-playwright-ts

2. Install dependencies:
npm install

3. Install browsers:
npx playwright install

4. Run all tests:
```bash
npx playwright test
```

5. Run tests with UI:
```bash
npx playwright test --ui
```

6. Show HTML report:
```bash
npx playwright show-report
```

---

## 🧾 Generate a single-file Allure report
If you want a single self-contained HTML file with the Allure report (handy to attach to issues), you can use the included helper script.

1. Produce the Allure HTML report (this writes `allure-report/`):
```bash
npm run allure:generate
```

2. Create a single-file HTML (`allure-report-single.html`) by inlining CSS/JS/assets:
```bash
npm run allure:single
```

3. Open the single file in your browser:
```bash
start allure-report-single.html    # Windows (PowerShell/CMD)
open allure-report-single.html     # macOS
xdg-open allure-report-single.html # Linux
```

---

## 🧾 Optional: Allure Report
This project also supports generating an Allure report from Playwright results.

1. Install the dev dependencies (already added to package.json):
```bash
npm install
```

2. Run tests while producing Allure results:
```bash
npx playwright test --reporter=allure-playwright
```

3. Generate the Allure report (output folder `allure-report`):
```bash
npx allure generate allure-results --clean -o allure-report
```

4. Open the generated report in your browser:
```bash
npx allure open allure-report
```

You can also use the included npm scripts:
- `npm run test:allure` — run tests with Allure reporter and HTML reporter
- `npm run allure:generate` — generate the report
- `npm run allure:open` — open the report


👤 Author
Gabriel Souza – QA Automation Engineer
Technologies: Playwright · TypeScript · Node.js · End-to-End Automation
