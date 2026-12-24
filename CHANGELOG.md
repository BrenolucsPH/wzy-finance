# Changelog

## Full review: security, usability and cleanup — 2026-12-24

Security

- Private uploads work in the browser again: the content policy blocked the storage address used by the current client. The policy now lists only the storage endpoints in use.
- Second-factor codes have an attempt limit per account, independent of the network address, and every accepted code is single use, including password recovery.
- Password recovery answers in the same way and at the same speed whether or not the account exists, and is recorded in the account activity.
- Opening a context for a database query takes one round trip instead of two. Session activity is written at most every five minutes.
- Preview deployments no longer apply migrations.

Features

- People can delete their own account, with password, typed confirmation and second factor. Records are removed in one transaction and private files afterwards. Migration `0004` lets only that transaction remove protected movements.
- Buttons for the previous and next month, a theme that follows the device on the first visit, a page for unknown addresses, proper application icons and a sharing image.
- The settings copy now contains every record. It previously exported only what was on screen.

Usability

- Dates and months are shown in the Brazilian format in every table; menu search ignores accents and says when nothing matches; the profile photo opens the settings; each screen has its own browser title.
- Removed the duplicated space button, tips and session controls. The privacy contact is configurable and no placeholder address is shown.

Cleanup

- Validated with 79 check groups, five of them new, and automated accessibility checks on every screen and tab, on desktop and phone sizes, in both themes.
- Removed 23 unused packages, the unused component library, the vendored stylesheet, Tailwind, the partial Drizzle model and compatibility files. `npm audit` reports no known vulnerabilities, including development tools.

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
