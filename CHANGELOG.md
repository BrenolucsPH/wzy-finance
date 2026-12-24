# Changelog

## Integration checks moved out of the deployment — 2026-12-24

- The 74 check groups now run in GitHub Actions, against the optimized build and a disposable PostgreSQL. Deployments only apply migrations and compile the application.
- Publishing no longer creates test schemas or synthetic users in the deployment database. `npm run test:provider` keeps the previous verification available on demand.
- The local test helper accepts a supplied PostgreSQL on any system and refuses databases outside the local machine.

## Dependency security update — 2026-12-24

- Updated Next.js from 16.3.8 to 16.5.3, which closes the published critical advisories, and refreshed the affected transitive packages. `npm audit --omit=dev` reports no known vulnerabilities.
- Moved validation to Zod 4. Record schemas now declare their key type explicitly; accepted data is unchanged.
- Pinned the fixed `unzipper` used by ExcelJS and kept ExcelJS out of the server bundle, since spreadsheets are generated in the browser.
- Validated with the 74 check groups on Node.js 24, the production build and the static checks.

## Interface with the WZY brand identity — 2026-12-24

- Replaced nine overlapping stylesheets with one set of tokens and five files in `app/styles/`, following the brand site: Geist typeface, mist and night surfaces, and water as the only highlight. Green and red are reserved for amounts and alerts.
- Added the balance card with the cell wall that assembles the horse, a sliding marker in menus and tabs, amounts that count to their new value, a chart that draws itself and list rows that enter and leave.
- Changing the month keeps the current figures on screen until the new ones arrive, instead of clearing the page. Superseded responses are discarded.
- Each screen has its own skeleton, shown only when the wait is noticeable.
- Fixed: example records could appear beside an error when a signed-in session failed to load; a negative monthly result was shown in green; the light theme flashed before the dark one; the transaction list briefly announced that it was empty; scrollable tables could not be reached by keyboard.
- The typeface is served by the application. No request goes to an external font provider.
- Calculations, stored data, authentication and the offline vault are unchanged.

## Public portfolio snapshot — 2026-10-19

- Complete multi-user financial application with responsive themes and guided onboarding.
- Financial integrity, invoice cycles, investment records, group permissions and isolated data access.
- Encrypted offline queue, recovery workflows and synthetic integration/browser verification.
- Sanitized public configuration, fresh publication history, bilingual documentation and repository quality checks.

The snapshot excludes the original installation's operational history, credentials and user data. Future application changes should be documented here with their validation status.
