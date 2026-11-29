# QA Automation Portfolio

End-to-end quality engineering practice project covering **UI testing, API testing, SQL data validation, test documentation and CI**.

| Area | What is tested | Tool |
|---|---|---|
| UI | TodoMVC React app: add, complete, filter, clear, delete, counter, negative, boundary, persistence | Playwright (JavaScript) |
| API | JSONPlaceholder REST API: status codes, schema, negative case, query filter, POST, response time | Playwright `request` |
| Data | Source-to-target ETL validation: completeness, uniqueness, accuracy, validity, consistency, reconciliation | SQL + Python (SQLite) |
| Process | Test plan, test cases, requirement traceability matrix, defect log | CSV / Markdown (open in Excel) |
| CI | Runs UI, API and data checks on every push | GitHub Actions |

## Project structure
```
tests/ui/todo.spec.js          UI tests (tagged @sanity / @regression)
tests/api/posts.api.spec.js    API tests
data_validation/seed.sql       Source and target tables with planted defects
data_validation/run_checks.py  9 SQL data-quality checks with PASS/FAIL evidence
docs/test_plan.md              Scope, approach, entry/exit criteria, risks
docs/test_cases.csv            23 test cases mapped to requirements
docs/traceability_matrix.csv   Requirement -> test case coverage
docs/defect_log.csv            5 defects found by the data checks
playwright.config.js           Screenshot, video, trace retained on failure
.github/workflows/             CI pipeline
```

## Setup
Requires Node.js 18+ and Python 3.
```bash
npm install
npx playwright install chromium
```

## Run
| Goal | Command |
|---|---|
| All UI + API tests (Chromium) | `npm test` |
| UI only / API only | `npm run test:ui` / `npm run test:api` |
| Sanity subset | `npm run test:sanity` |
| Regression subset | `npm run test:regression` |
| Watch the browser | `npm run test:headed` |
| Interactive UI mode | `npm run test:interactive` |
| SQL data validation | `npm run data:validate` |
| Open HTML report | `npm run report` |

## Data validation: what it shows
`seed.sql` loads a source table and a target table containing 5 planted defects (missing row, duplicate, wrong amount, NULL key, invalid status). `run_checks.py` runs 9 SQL checks. The checks that detect defects print the evidence rows. These defects are written up in `docs/defect_log.csv`.

## Notes
- Demo sites are public and can change; if a UI locator or API response differs, the test fails and the report shows screenshot, video and trace.
- Failure artifacts are kept only for failed tests to save disk space.
## Evidence

**Passing run (HTML report)**
![Passed report](docs/evidence/passed-report.png)

**Deliberate failure: expected 3, received 1 (shown in report)**
![Failed test](docs/evidence/failed-test.png)

**Screen recordings**
- [UI test run](docs/evidence/ui-test-run.mp4)
- [Failure demo with report](docs/evidence/failure-demo.mp4)