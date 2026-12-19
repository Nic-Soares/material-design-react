# Development Roadmap — Material Design React

**Repository:** `material-design-react` — a React component library that implements Material Design 3 (including M3 Expressive), published to npm as `@nic-soares/material-design-react`
**Consumers:** [`benefits-transactions-analytics`](https://github.com/Nic-Soares/benefits-transactions-analytics) (its `EP-05` depends on this roadmap), [`my-portfolio`](https://github.com/Nic-Soares/my-portfolio)
**Last updated:** 2026-11-15

---

## 0. Status board

| Epic | Status | Where the work lives |
|---|---|---|
| `EP-01` Repository baseline | ✅ Done 2026-11-03 | repo root, `.github/`, `docs/` |
| `EP-02` Docs and test infrastructure | ✅ Done 2026-11-03 | `.storybook/`, `src/test/`, `.github/workflows/docs.yml` |
| `EP-03` Design tokens | ✅ Done 2026-11-04 | `src/tokens/`, `src/color/`, `scripts/` |
| `EP-04` Foundations | ✅ Done 2026-11-04 | `src/foundations/` |
| `EP-05` Components from the portfolio | ✅ Done 2026-11-04 | `src/components/` (source: `my-portfolio`) |
| `EP-06` Release `0.1.0` | ✅ Done 2026-11-04 | npm, GitHub Releases |
| `EP-07` New components for the dashboard | ✅ Done 2026-11-04 | `src/components/` |
| `EP-08` Release `0.2.0` | ✅ Done 2026-11-04 | npm, GitHub Releases |
| `EP-09` Portfolio consumes the library | ⬜ Not started | **`my-portfolio`** |
| `EP-10` Backlog from the portfolio | 🟡 In progress (7 of 10) | `src/components/`, `src/color/` |

### Git workflow

- GitHub Flow: `main` + short-lived branches, merged by pull request
  (squash). No `develop`.
- Before `ST-01.6` added CI and the `main` ruleset, commits went straight to
  `main`; since then, every change goes through a pull request.
- Branch names: `ep-XX-<slug>` or `st-XX.Y-<slug>`.
- Commits: one-line imperative header, a body that explains why, no trailers.
  The commits before this roadmap used Conventional Commits; from here on
  they don't.
- Versions come from Changesets, not from commit messages: every pull request
  that changes the published package adds a changeset.

---

## 1. Assumptions

1. **Material Design 3 is the specification.** Components follow the M3 and
   M3 Expressive guidelines and token names (`md.sys.*`). Where the library
   departs from the spec, the component's docs say so and why.
2. **The component base already exists — in `my-portfolio`.** Seventeen
   components and a token set were built there for the site. They are
   extracted, not rewritten: the visual behaviour stays, the API and the
   coupling change (`EP-05`).
3. **A library, not an app.** No component imports routing, i18n, app hooks,
   app state or content. Text comes in through props; navigation through
   `href` or a render prop; icons as `ReactNode`.
4. **The consumer owns the theme.** Components read only `--md-sys-*` CSS
   variables. The library ships default values; a consumer replaces them by
   setting the same variables — no JavaScript theme provider.
5. **Native first.** Each component renders the right HTML element, forwards
   its native props and `ref` (React 19), and uses native `aria-*`
   attributes.
6. **Accessible by default.** Keyboard, focus, roles and contrast are part of
   a component's definition of done, checked by tests (`EP-02`).
7. **One package, ESM only**, React 19 as a peer dependency, `0.x` while the
   API settles.

### Decisions (settled 2026-11-03)

| Topic | Decision |
|---|---|
| Repository shape | One package at the root (`src/`); no Turborepo, no workspaces |
| Runtime / package manager | Node 26 (LTS), npm |
| Language | TypeScript 7, strict |
| Build | Vite library mode (CSS Modules, Lightning CSS) + `tsc` for declarations |
| Output | ESM; `exports`: `.`, `./styles.css` and, from `ST-03.7`, `./color` (ADR-006); `sideEffects: ["**/*.css"]` |
| Styling | CSS Modules + CSS variables; no CSS-in-JS, no Sass |
| Docs | Storybook 10 (`@storybook/react-vite`) with the accessibility addon |
| Tests | Vitest + Testing Library (jsdom) + axe |
| Lint / format | Biome |
| Versioning / release | Changesets; staged on npm with provenance from CI, published on a 2FA approval (from `0.3.0`) |
| Icons | `ReactNode` slots; the docs show how to use Material Symbols |
| Theme switch | Light on `:root`, dark on `[data-theme="dark"]` and `prefers-color-scheme: dark` |
| Color | Generated with Material Color Utilities as Material Theme Builder does (spec 2021, Tonal Spot), source `#6750A4`; standard, medium and high contrast; a `/color` entry point builds schemes at runtime |
| Breakpoints | The five M3 window size classes: 600 / 840 / 1200 / 1600 |
| License | MIT |

Removed from the starter: Turborepo, the two Next.js apps (`apps/docs`,
`apps/web`), the `eslint-config` and `typescript-config` packages, ESLint,
Prettier, tsup (in maintenance mode since August 2025), CommonJS output, the
`"use client"` directive.

---

## 2. Execution order

```
EP-01 Baseline ──► EP-02 Docs/tests ──► EP-03 Tokens ──► EP-04 Foundations
                                                              │
                                                              ▼
                                         EP-05 Components from the portfolio
                                                              │
                                                              ▼
                                                     EP-06 Release 0.1.0
                                                              │
                                     ┌────────────────────────┴───────────┐
                                     ▼                                    ▼
                    EP-07 New components for the dashboard     EP-09 Portfolio migration
                                     │                          (needs EP-05 + EP-06;
                                     ▼                           TabbedNavigation and
                            EP-08 Release 0.2.0                  layout pieces after EP-07)
```

- `0.1.0` is the first version `benefits-transactions-analytics` can install:
  it unblocks that project's web foundation (`EP-07` there).
- `0.2.0` completes what the dashboard pages need (`EP-09` there).

---

## EP-01 — Repository baseline

**Dependencies:** none. **Size:** M.

### ST-01.1 — Single-package layout

- [x] Remove `turbo.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `apps/`,
      `packages/eslint-config`, `packages/typescript-config`
- [x] Move the package to the root: `src/`, `package.json`
- [x] `src/index.ts` as the public entry point (no `"use client"`)

### ST-01.2 — Toolchain

- [x] `.nvmrc` (26), npm, `package-lock.json`
- [x] `tsconfig.json` (strict, `jsx: react-jsx`, declarations)
- [x] `biome.json`
- [x] `vite.config.ts` in library mode: ESM, React and React DOM external,
      CSS Modules, Lightning CSS (custom media)
- [x] `tsc` emits declarations to `dist/`

### ST-01.3 — Package manifest

- [x] `name: "@nic-soares/material-design-react"`, `version: "0.0.0"`,
      `license: "MIT"`, `type: "module"`
- [x] `exports`: `.` (types + import) and `./styles.css`
- [x] `sideEffects: ["**/*.css"]`, `files: ["dist"]`
- [x] `peerDependencies`: React 19
- [x] Scripts: `build`, `typecheck`, `lint`, `format`, `check`, `changeset`,
      `version`, `release` — `dev` (Storybook) and `test` come with `EP-02`
- [x] Confirm the npm account and the `@nic-soares` scope (`nic-soares`)
- [x] Ship `src/` with the package (tests and stories excluded), so the
      declaration maps lead "Go to Definition" to the component source

### ST-01.4 — Repository files

- [x] `LICENSE` (MIT), `CHANGELOG.md` (managed by Changesets),
      `.gitattributes`, `.gitignore`
- [x] README: what the library is, install, theming, usage, links — and
      only links to documents that exist
- [x] `docs/adr/`: `001` single package, `002` Vite library mode, `003`
      tokens and theming contract, `004` native-first component API,
      `005` icons as slots
- [x] `docs/runbooks/`: `releases.md`, `local-setup.md`,
      `dependency-upgrades.md`
- [x] `CONTRIBUTING.md`: component definition of done (`§3`), branches,
      commits, changesets

### ST-01.5 — Versioning

- [x] Changesets configured (`.changeset/config.json`), public access

### ST-01.6 — CI and GitHub

- [x] `ci.yml`: `npm ci`, Biome, typecheck, build, package contents — on pull
      requests and pushes to `main` (tests and the Storybook build join in
      `EP-02`)
- [x] Repository: description, topics; Wiki and Projects off; squash merge
      only, with the pull request title and description as the commit
      message; delete head branches — homepage set to the Storybook URL in
      `EP-02`
- [x] Ruleset `main`: require PR, passing CI, signed commits; block force push
      and deletion
- [x] Secret scanning and push protection on

---

## EP-02 — Docs and test infrastructure

**Dependencies:** `EP-01`. **Size:** S.

### ST-02.1 — Storybook

- [x] Storybook 10 with `@storybook/react-vite`
- [x] Accessibility addon
- [x] Toolbar to switch light and dark themes (`data-theme` on `<html>`)
- [x] An introduction page: install, use, theme, icons, accessibility
      (`.storybook/Introduction.mdx`)

### ST-02.2 — Tests

- [x] Vitest + Testing Library + jsdom
- [x] An axe helper every component test uses (`src/test/axe.ts`, with its own
      tests; contrast is left to Storybook, since jsdom doesn't paint)
- [x] Coverage report in CI

### ST-02.3 — Published docs

- [x] Workflow: Storybook deployed on every push to `main` (Cloudflare
      Workers, `docs.yml`; token and rotation in `docs/runbooks/docs-deploy.md`)
- [x] First deploy checked (the single-permission token is enough), and the
      repository homepage set to the docs URL

---

## EP-03 — Design tokens

**Dependencies:** `EP-01`. **Size:** L. **Source:** `my-portfolio`
`client/src/styles/` (all but color, which is generated).

All tokens use the M3 names as CSS variables (`--md-sys-<group>-<name>`).

### ST-03.1 — Color tokens, generated

- [x] Add `@material/material-color-utilities` (`^0.4.0`) as a dependency
- [x] Role-to-variable mapping (`src/color/tokens.ts`): 49 M3 color roles to
      `--md-sys-color-*`; palette key colors and the watch-only `*-dim`
      roles left out (ADR-003)
- [x] `scripts/generate-color-tokens.ts` (`npm run tokens`): configured as
      Material Theme Builder — spec 2021, Tonal Spot — from source color
      `#6750A4` → the committed `src/tokens/color.css`
- [x] Parity test with a real Theme Builder export
      (`src/color/__fixtures__/`): 49 roles × 6 schemes, identical
- [x] Six schemes: light and dark × standard, medium and high contrast
- [x] Light and dark as `light-dark()` values, resolved by `color-scheme`:
      the system setting by default, `data-theme` pins it on any element;
      medium and high on `[data-contrast="medium"|"high"]`, high under
      `prefers-contrast: more` when no contrast is set
- [x] CSS targets the browsers with native `light-dark()` (Chrome and Edge
      123, Firefox 120, Safari 17.5), in the library build and in Storybook,
      so the values reach the browser as written
- [x] Tests: role names, hex values, every text role on its surface at least
      4.5:1 in all six schemes, contrast rising with each level
- [x] CI regenerates the file and fails if it differs from the committed one
- [x] Storybook stories sit on the theme's surface color
- [x] Worked around Material Color Utilities' extensionless imports
      ([#195](https://github.com/material-foundation/material-color-utilities/issues/195)):
      a Node resolve hook for the generator, Vite's resolver for Vitest

### ST-03.2 — State

- [x] Opacity tokens (`src/tokens/state.css`):
      `--md-sys-state-hover-state-layer-opacity` (0.08), focus (0.10),
      pressed (0.10), dragged (0.16) — the current M3 values, confirmed in
      the Design Kit's button states (hover 0.08, focus and pressed 0.10);
      the older material-web table had 0.12 for focus and pressed
- [x] The `color-mix()` recipe that turns a color role and an opacity into a
      state layer, documented in the token file — replacing the portfolio's
      ~30 precomputed `--md-state-layers-light-*` variables per theme, which
      break when a consumer changes colors. The shared state layer styles
      that apply it are `EP-04`

### ST-03.3 — Typography

- [x] Type scale as `--md-sys-typescale-<role>-<size>-<property>` (font,
      weight, size, line-height, tracking) for display, headline, title, body
      and label × large, medium, small (`src/tokens/typography.css`)
- [x] Emphasized styles as `--md-sys-typescale-emphasized-*`: one weight step
      heavier (medium; semibold for the medium-weight styles), same size,
      line height and tracking
- [x] Values from the Material 3 Design Kit in Figma, the official source
      (ADR-003). Compose's code differs (other tracking, bold emphasized
      labels and titles) and was not followed
- [x] Sizes, line heights and tracking in `rem`, so text follows the user's
      browser font size
- [x] Two reference typefaces, `--md-ref-typeface-brand` and `-plain`
      (Roboto, then system-ui), and the regular, medium and semibold weights;
      the docs show how to self-host Roboto (the library ships no font files)

### ST-03.4 — Shape, elevation, motion

- [x] Shape (`src/tokens/shape.css`): the Design Kit's corner scale,
      including the M3 Expressive `*-increased` steps; "full" as 9999px,
      the pill the kit's 50% draws on any box
- [x] Elevation (`src/tokens/elevation.css`): `--md-sys-elevation-level0`…
      `level5`, the kit's two shadows per level with the spread the
      portfolio left out, colored from `--md-sys-color-shadow`
- [x] Motion (`src/tokens/motion.css`, generated by
      `scripts/generate-motion-tokens.ts`): the M3 Expressive springs —
      fast, default and slow, spatial and effects — simulated and turned
      into a `linear()` easing and a duration each; `data-motion="standard"`
      switches to the standard springs. Source: Compose Material 3's motion
      tokens, since the kit has no motion
- [x] The M3 duration (`short1`…`extra-long4`) and easing tokens, for
      transitions that aren't springs
- [x] Tests for the spring simulation and the tokens; CI checks the
      generated file

### ST-03.5 — Window size classes

- [x] Custom media for the five M3 classes (`src/tokens/breakpoints.css`):
      compact (< 600), medium (600–839), expanded (840–1199), large
      (1200–1599), extra-large (≥ 1600) — the portfolio merges medium and
      expanded
- [x] Compiled at build time, so consumers need no CSS tooling: a test
      compiles each class with the library's Lightning CSS settings
      (custom media only resolve when browser targets are set)

### ST-03.6 — Delivery

- [x] `styles.css` carries the tokens and no base styles: no global reset,
      components style themselves
- [x] Storybook pages for every token — color, typography, shape,
      elevation, motion (`Foundations/Tokens`) — with the values the browser
      resolves under the toolbar's settings; motion springs play side by side
- [x] Storybook toolbar: contrast and motion switches next to the theme
      switch, setting the same `data-*` attributes an app sets
- [x] Storybook branded with the library's name and primary color
      (`.storybook/manager.ts`)
- [x] ADR `003` documents the theming contract consumers rely on

### ST-03.7 — Runtime color schemes (`/color`)

- [x] Entry point `@nic-soares/material-design-react/color` (ADR-006):
      `exports` in `package.json`, a second entry in the library build
      (`dist/color.js`, 3 kB), Material Color Utilities kept external
- [x] `createScheme()`: a source color, variant and contrast level →
      `--md-sys-color-*` variables, light and dark in `light-dark()` values
- [x] A `spec` option: `"2021"` by default (Material Theme Builder's
      colors, ADR-003) or `"2025"` for the livelier M3 Expressive colors
      Android uses
- [x] `applyScheme()` sets a scheme on an element; `schemeCss()` returns a
      whole stylesheet, which the token generator now uses too
- [x] Tests: the default source color reproduces `src/tokens/color.css`
      exactly; a source color matches a Theme Builder export at every
      contrast level; every text role meets 4.5:1 (`tokens.test.ts`)
- [x] `scripts/resolve-extensionless.ts` (was
      `fix-color-utilities-imports.ts`) lets Node run the generators, which
      now import the library's source

### ST-03.8 — Theme page in Storybook

- [x] `Foundations/Theme`: pick a source color, a variant, a contrast level
      and a spec, see the scheme in light and dark side by side, and copy
      the whole stylesheet `schemeCss()` writes — the library's own theme
      builder, built on `/color`

---

## EP-04 — Foundations

**Dependencies:** `EP-03`. **Size:** S. **Source:** `my-portfolio` `Ripple`,
state layer styles, `useReducedMotion`.

- [x] Ripple (pressed state), with tests, from the portfolio
      (`src/foundations/Ripple/`): a port of Material Web's ripple, so the
      Apache-2.0 notice and the changes are kept in
      `THIRD_PARTY_LICENSES.md`, shipped with the package. Opacity, color and
      easing come from tokens (`--md-ripple-pressed-color`, `-opacity`,
      `-easing`, defaulting to the `--md-sys-*` ones)
- [x] `StateLayer`: hover and focus in pure CSS, from the parent's
      `:hover` (only where a pointer can hover) and `:focus-visible`, with
      the `color-mix()` recipe of `ST-03.2`; off while disabled
- [x] `FocusRing`: keyboard focus only, outside the element, with the M3
      focus ring tokens (3px, 8px pulse, 2px offset, secondary, long4), its
      corners from `--md-focus-ring-shape`; no pulse with reduced motion
- [x] `useReducedMotion`, safe where `matchMedia` is missing (server,
      jsdom)
- [x] Foundations are public exports, as Material Web's are, so apps can
      build their own interactive surfaces with them
- [x] `IconSlot`: size from `--md-icon-size`, color from the text, for SVG
      components and icon fonts alike (ADR-005)
- [x] `Foundations/Interactive surface` in Storybook shows the four together

---

## EP-05 — Components from the portfolio

**Dependencies:** `EP-04`. **Size:** L. **Source:** `my-portfolio`
`client/src/components/`.

Every story follows the definition of done (`§3`).

### ST-05.1 — Buttons

- [x] Button: `variant` (filled, tonal, outlined, text, elevated), `size`
      (xsmall…xlarge), `shape` (round, square), leading `icon`, toggle
      (`selected` / `defaultSelected` / `onSelectedChange`, `aria-pressed`);
      label in a `<span>`, no default icon; corners morph on press and
      selection with the fast spatial spring
- [x] Toggle colors from the Design Kit, which corrected the portfolio:
      unselected filled toggles rest on surface-container, selected tonal
      is secondary (not primary), selected elevated is primary; text
      buttons don't toggle
- [x] Icon button: standard, filled, tonal, outlined; five sizes × narrow,
      default and wide widths from the kit; `selectedIcon`; the types
      require `aria-label` or `aria-labelledby`
- [x] Connected button group: a `<fieldset>` of two to five toggle
      segments, `value`-based (not index-based), single or `multiple`,
      `required`; corners per the kit (outer full, inner 8px, 12/16px on
      interaction, full when selected)

### ST-05.2 — Selection and input

- [x] Chips: `AssistChip`, `FilterChip`, `InputChip`, `SuggestionChip` — the
      four M3 types (the portfolio had only the input chip), outlined or
      `elevated`, colors and paddings from the Design Kit; filter chips are
      toggles with a checkmark; input chips have a separate remove button
      whose name (`removeLabel`) the types require; assist and suggestion
      chips can be links
- [x] Search bar: a native `<input type="search">` (role searchbox) with a
      clear button (`clearLabel`, no i18n inside), `value` /
      `onValueChange`, leading and trailing slots; Escape clears, then
      leaves the field. The search landmark is left to the app

### ST-05.3 — Menus and feedback

- [x] Menu: anchored to any element in a portal, four placements that flip
      when there's no room, keyboard navigation (arrows, Home, End,
      typeahead, Escape back to the anchor), single-choice items, dividers
- [x] Linear progress — label from props; the M3 Expressive design (gap
      and stop dot), 4 or 8px thick, indeterminate
- [x] Skeleton

### ST-05.4 — App structure

- [x] Top app bar: slots for leading, title and trailing content (no logo,
      no app actions); small or center-aligned, on-scroll color from the
      window or a prop
- [x] Navigation rail and navigation bar: items take `href` or a render prop
      for the consumer's router (no `react-router` import)

### Stays in the portfolio

CodeBlock, CompanyLogo, Diagram, Markdown, FitLines, ImageViewer, `decor/*`,
Footer, StateLayout, TabbedNavigation (replaced by Tabs in `EP-07`), the
portfolio's `navigation/` content.

---

## EP-06 — Release `0.1.0`

**Dependencies:** `EP-05`. **Size:** S.

- [x] Publish workflow: a GitHub Release for a `vX.Y.Z` tag builds, checks
      and publishes with provenance (trusted publishing); after `0.2.0` it
      runs `npm stage publish`, and each version goes public only on the
      owner's 2FA approval (`docs/runbooks/releases.md` §3–4). Not the
      Changesets bot's version pull request: its commits aren't signed and
      it doesn't trigger CI, which the `main` ruleset requires
- [x] `0.1.0` on npm and a GitHub Release, with provenance, cut from the
      end of `EP-06` so the `EP-07` work already on `main` waits for `0.2.0`
- [x] Installed in a clean Vite app as a smoke test (styles load, tree-shaking
      keeps CSS), in CI and before every publish (`npm run smoke`)

---

## EP-07 — New components for the dashboard

**Dependencies:** `EP-06`. **Size:** L.

Foundation (unblocks `benefits-transactions-analytics` `EP-07`, together
with `0.1.0`):

- [x] Card (elevated, filled, outlined); a link with `href`
- [x] Divider
- [x] Navigation drawer (modal, for compact windows)
- [x] Circular progress (M3 Expressive: gap, round caps)

Interaction (needed by `benefits-transactions-analytics` `EP-09`):

- [x] Tabs (primary, secondary), selection follows focus, sliding indicator
- [x] Select (menu-based): filled or outlined, select-only combobox,
      submits with forms
- [x] Tooltip (plain, rich), descriptive only: interactive content belongs
      in a Dialog or Menu
- [x] Dialog (basic, full-screen), on the native `<dialog>`
- [x] Date range picker (docked and modal) — one month at a time, the
      WAI-ARIA date grid, `Intl` names and formats

---

## EP-08 — Release `0.2.0`

**Dependencies:** `EP-07`. **Size:** S.

- [x] `0.2.0` on npm with the `EP-07` components

---

## EP-09 — Portfolio consumes the library *(in `my-portfolio`)*

**Dependencies:** `EP-06` (components from `EP-05`), `EP-08` (Tabs and the
rest). **Size:** M.

- [ ] Install the package; replace the portfolio's tokens with the library's
      `styles.css` plus the portfolio's color values
- [ ] Replace each extracted component with the library's, adapting to the
      new API (`variant`/`size`/`shape`, native props)
- [ ] Delete the portfolio's copies
- [ ] Replace TabbedNavigation with Tabs where it fits

---

## EP-10 — Backlog from the portfolio

Component work that was still open in the portfolio's roadmap when it
decided to consume the library (2026-11-04): it is built here now, not
there. **Dependencies:** none; each item ships when the portfolio needs it.
**Size:** S each.

- [ ] Chip: keyboard navigation inside a row of interactive chips (roving
      tabindex, arrow keys), as Tabs already does
- [ ] Skeleton: optional shimmer, off under `prefers-reduced-motion`
      (design it first; the portfolio's Skeleton is static today)
- [x] Carousel (M3): scrolling row of items with the M3 layouts (multi-browse,
      uncontained, hero) — design reference: Figma kit node `55141-14172`;
      code reference: the portfolio's `ProjectCarousel`
      (`client/src/features/home/components/`), extracted, not rewritten
      (2026-11-15; multi-browse masks items by scroll position instead of
      the kit's fixed keylines, see the component's docs)
- [x] FAB (M3 / Expressive): small, regular, large and extended, with the
      icon as a slot — design reference: Figma kit node `58016-36879`
      (2026-11-15; also the kit's 80px medium size, and `href` renders an
      `<a>`)
- [x] NavigationRail: a `footer` slot for two icon buttons at the bottom
      (as the portfolio's `Sidebar` has them), and the FAB in the `header`
      slot — reference: Figma kit node `58016-36879` (2026-11-15; the FAB
      in the `header` is shown with the FAB's story)
- [x] Tabs `bar` variant: the portfolio's Tab Bar (its `TabbedNavigation`,
      Figma "Tab Bar" in the portfolio's file, node `1329-368`) as a variant
      of Tabs, with its sliding selection pill and `sticky` mode, so the
      project page keeps its look with the tabs' roles and keyboard
      (2026-11-15)
- [x] Toolbar (M3 Expressive): floating (horizontal or vertical) and docked,
      standard and vibrant; an ARIA toolbar with one Tab stop and the arrow
      keys, or a `<nav>` for a row of links with `as="nav"` — design
      reference: the portfolio's "Dock" (portfolio file, node `1732-1251`),
      an instance of the kit's Toolbar (2026-12-19; it doesn't recolor its
      items, so a vibrant toolbar takes tonal or filled ones)
- [ ] `./color`: optional secondary and tertiary source colors, for brands
      with more than one color (the portfolio's `EP-20`, project themes)
- [x] Button as a link: `href` renders an `<a>` (the portfolio's buttons
      that change page), and `onRippleEnd` lets an app navigate after the
      press ripple has faded, as the portfolio's `navigates` did (2026-11-04,
      `0.3.0`)
- [x] Menu beside its anchor: `right-*` / `left-*` placements, for the
      portfolio's language menu next to the navigation rail (2026-11-04,
      `0.3.0`)

---

## 3. Component definition of done

The definition of done lives in
[`CONTRIBUTING.md`](../../CONTRIBUTING.md#component-definition-of-done), so
there is one copy to keep up to date. Every component story in `EP-05` and
`EP-07` closes against it.
