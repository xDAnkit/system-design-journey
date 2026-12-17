# Contributing

The step list every feature follows, human or agent.

## Where does my code go

| I am adding                     | Layer    | Folder                       |
| ------------------------------- | -------- | ---------------------------- |
| a small visual unit             | atom     | `components/atoms/X/`        |
| two or three atoms together     | molecule | `components/molecules/X/`    |
| a page section, maybe with data | organism | `components/organisms/X/`    |
| a page skeleton with slots      | template | `components/templates/X/`    |
| a screen with a URL             | page     | `components/pages/<area>/X/` |
| an API call                     | service  | `services/<domain>/`         |
| shared state                    | context  | `context/X/`                 |
| reusable stateful logic         | hook     | `hooks/useX/`                |
| a pure function                 | util     | `utils/<domain>/`            |
| fake data                       | mock     | `mocks/<domain>.mock.ts`     |
| a shared type                   | type     | `types/<name>.types.ts`      |

## The ten steps

1. Search `docs/04-components.md` first. If it exists, reuse it.
2. Pick one layer from the table above.
3. Copy the matching template from `docs/templates/`.
4. Create the folder and files. Add the `index.ts` barrel. Export from the layer barrel.
5. Write `X.Types.ts` before any markup.
6. If the layer needs data, add a mock, then a service method.
7. If the page owns state, add `X.Slice.ts` and `X.Saga.ts`.
8. If it is a page, add the route entry and its import.
9. Add one row to `docs/04-components.md`.
10. Run `pnpm check:structure`, then `pnpm lint`, `pnpm test`, `pnpm build`.

## Worked example: coupon code box

| Step | File                                            | Change                                      |
| ---- | ----------------------------------------------- | ------------------------------------------- |
| 1    | `docs/04-components.md`                         | check for an existing coupon field, none    |
| 2    | layer                                           | molecule for the field, page for the result |
| 3    | `docs/templates/molecule.md`                    | copy                                        |
| 4    | `components/molecules/CouponField/`             | five files                                  |
| 5    | `CouponField.Types.ts`                          | `code`, `onApply`, `status`                 |
| 6    | `services/coupon/` plus `mocks/coupons.mock.ts` | `validateCoupon`                            |
| 7    | `pages/customer/Cart/Cart.Slice.ts`             | store the result                            |
| 8    | route                                           | none, `/cart` exists                        |
| 9    | `docs/04-components.md`                         | new row, status `skeleton`                  |
| 10   | checks                                          | all four commands                           |

## Build output

`pnpm build` runs four steps: `generate:api` writes `public/api`, `tsc -b` type checks, `vite build` minifies HTML, CSS and JS into `dist`, and `postbuild` (`scripts/compress-dist.mjs`) writes `.gz` and `.br` siblings next to every HTML, CSS, JS, JSON, SVG, TXT and XML file in `dist`.

`pnpm dev` also gzips HTML, CSS, JS, JSON and SVG responses from the dev server, so the Network tab shows `Content-Encoding: gzip` while developing. `pnpm preview` gzips responses too.

## Do not

| Do not                                 | Why                                |
| -------------------------------------- | ---------------------------------- |
| call `axios` in a component            | one interceptor, one refresh path  |
| read `localStorage` in a component     | one storage contract               |
| import a page from a page              | duplicated state, broken lazy load |
| skip a layer for speed                 | next feature copies the shortcut   |
| hardcode a color                       | dark mode breaks                   |
| add a folder without a barrel          | imports get deep and brittle       |
| add a component without a registry row | the next person builds it again    |

## Definition of done

- [ ] folder and file names follow `docs/05-naming-conventions.md`
- [ ] barrel added, layer barrel updated
- [ ] props typed, no `any`
- [ ] mock or service wired, no direct API call in a component
- [ ] route added if it is a page
- [ ] registry row added
- [ ] test file present with the main states listed
- [ ] `pnpm check:structure`, `pnpm lint`, `pnpm test`, `pnpm build` pass
