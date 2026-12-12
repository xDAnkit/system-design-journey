# Review checklist

Short gate. The full table list is `docs/13-review-checklist.md` in the app.

Run before saying a task is done. Mark every line.

## Structure

- [ ] new files sit in the right layer folder
- [ ] every new folder has `index.ts` and is exported from the layer barrel
- [ ] no import from a layer on the right
- [ ] no page to page import
- [ ] `pnpm check:structure` passes

## Naming

- [ ] component files use `X.Component.tsx`
- [ ] styles, types and tests use the suffix table
- [ ] folders are lowercase for layers, PascalCase for component names
- [ ] service modules are lowercase dotted

## Typing

- [ ] props typed in `X.Types.ts`, no inline prop types
- [ ] no `any`
- [ ] API types live in the service `*.types.ts`

## Styling

- [ ] no hex color
- [ ] no magic pixel value outside tokens
- [ ] light and dark both readable
- [ ] focus state visible on every interactive element

## State

- [ ] page state in the page slice, not in an organism
- [ ] no server data copied into two places
- [ ] loading, empty, error states handled

## Accessibility

- [ ] every image has `alt`
- [ ] every icon only button has `aria-label`
- [ ] form fields have a label
- [ ] keyboard reachable

## Tests

- [ ] a test file exists for the new folder
- [ ] the main states are listed
- [ ] `pnpm test` passes

## Docs

- [ ] row added to `docs/04-components.md`
- [ ] service row added to `docs/06-services.md`
- [ ] mock row added to `docs/10-mocks.md`
- [ ] roadmap updated if a tier 2 folder was filled
