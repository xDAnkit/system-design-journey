# Testing

Tests sit next to the file they test, same folder, same prefix. Use `.ts` and rename to `.tsx` only when the test renders JSX.

| Layer | File | What to test |
|---|---|---|
| atom | `X.Tests.ts` | renders, one variant, one a11y attribute |
| molecule | `X.Tests.ts` | the main interaction, disabled and error state |
| organism | `X.Tests.ts` | loading, ready and empty state with mocks |
| template | `X.Tests.ts` | children land in the right slot |
| page | `X.Tests.ts` | the saga path: requested, succeeded, failed |
| service | `X.Tests.ts` in the domain folder | mapper and error path, network mocked |
| util | `X.Tests.ts` | one test per branch, no DOM |

## Rules

| Rule | Why |
|---|---|
| Test the contract, not the markup | class names change, props do not |
| One behaviour per test name | a failure must say what broke |
| No network in a test | mock the http module, never the fetch call site |
| No snapshot of a whole page | it hides the one line that changed |
| A test that needs data uses `src/mocks` | one data shape, one place |

## Current state

vitest is not installed. Every `X.Tests.ts` file exists as a marker with `export {}`, so the app builds and the naming contract holds. They are not run yet.

To enable it:

1. Install `vitest`, `@testing-library/react`, `@testing-library/user-event`, `jsdom`.
2. Fill `src/test/setup.ts` with the jest-dom matchers.
3. Fill `src/test/render.tsx` to wrap a page with the providers.
4. Add a `test` script to `package.json`.
5. Replace the markers page by page, starting with atoms.

## Definition of done

A change is not done when a marker file is still empty for the code that changed.

| Changed | Test needed |
|---|---|
| only a `X.Styles.module.css` | no |
| a component with a branch | yes, one per branch |
| a service or a mapper | yes |
| a page saga path | yes |
