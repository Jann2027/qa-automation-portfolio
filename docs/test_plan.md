# Test Plan

## 1. Objective
Verify the reliability and accuracy of three areas: a web UI (TodoMVC), a REST API (JSONPlaceholder), and an ETL load (source vs target orders table).

## 2. Scope
| In scope | Out of scope |
|---|---|
| UI functional, negative, boundary, persistence tests | Performance/load testing at scale |
| API status, schema, negative, query, create, response-time tests | Authentication / security testing |
| SQL data-quality checks: completeness, uniqueness, accuracy, validity, consistency | Real production data |

## 3. Approach
- **Test design:** requirements (REQ-xx) -> test cases (TC-xx) -> traceability matrix (`traceability_matrix.csv`).
- **Automation:** Playwright (JavaScript) for UI and API; Python + SQL (SQLite) for data validation.
- **Manual / exploratory:** edit behaviour and mobile layout (TC-MAN-01/02).
- **Test types:** functional, negative, boundary, regression, sanity (`@sanity`), data reconciliation.
- **Defects:** logged in `defect_log.csv` with steps, expected, actual and business impact.

## 4. Environments and tools
Node.js, Playwright, Python 3, SQLite, GitHub Actions, Chrome (primary browser).

## 5. Entry / exit criteria
- **Entry:** requirements listed, environment installed, test data available.
- **Exit:** all High-priority test cases executed; no open Critical defects without a documented decision; HTML report reviewed.

## 6. Reporting
- Playwright HTML report (screenshot, video, trace on failure).
- Data-validation console report (PASS/FAIL with evidence rows).
- Defect log and traceability matrix.

## 7. Risks
- Public demo sites (TodoMVC, JSONPlaceholder) may change or be unavailable, which causes false failures.
- Data checks run on small synthetic data, so volume behaviour is not covered.
