# Design system

The interface should feel like a calm research instrument: dense where data is, quiet everywhere else. Tokens live in `apps/web/src/app/globals.css`; components in `packages/ui` and `packages/visualizations`.

## Colour

All colour is a CSS variable with a light and a dark value (`data-theme` on `<html>`, remembered in `localStorage`, defaulting to the system preference).

| Token | Use |
|---|---|
| `--bg`, `--surface`, `--surface-2`, `--line` | page, cards, inset areas, borders |
| `--fg`, `--muted` | text (never use a series colour for text) |
| `--accent` (+ `-soft`, `-fg`) | links, primary actions, selection |
| `--nav*` | the navy sidebar, same in both themes |
| `--positive`, `--caution`, `--danger` (+ `-soft`) | **status only**: verified / caveat / lapsed or error. Always paired with an icon or label |
| `--synthetic` | anything fictional or simulated. Every synthetic result wears this badge |
| `--series-1…8` | categorical chart colours, in fixed order. A colour belongs to an entity, not to its rank; a ninth series is grouped as "Other" |
| `--seq-1…7` | sequential blue ramp for magnitudes (maps, heat) |
| `--div-neg`, `--div-mid`, `--div-pos` | diverging scale for change, neutral grey midpoint |
| `--missing` | "no data / suppressed" on maps — visibly different from every data class |

The categorical palette passes the dataviz validator for colour-vision-deficiency separation in both themes. In the light theme four hues fall below 3:1 against white, so charts never rely on colour alone: legends, direct labels and a table view are always present.

## Type, spacing, shape

System UI font stack; tabular numerals (`.num`) for all figures. Base 16px; page titles 1.5rem semibold; card titles 1rem semibold; supporting text 0.875rem in `--muted`. Cards: 8px radius, 1px border, no shadow. 20px gaps between cards. Body text is capped at about 75 characters per line.

## Components (`packages/ui`)

`Card`, `CardTitle` (title, sub, action slot), `Badge` (neutral / accent / positive / caution / danger / synthetic), `Callout`, `Button` (primary / secondary / ghost / danger), `Field`, `DataTable` (sortable, paginated, missing values last), `StatCard` (value + period + scope + source + verification, with an expandable definition, methodology and limitations), `NotAvailableCard`, `SourceList`, `DefinitionList`, and the three states every data view must handle: `Loading`, `EmptyState`, `ErrorState`.

App-level: `PageHeader` (breadcrumbs, title, description, badges, save / copy link / cite / print), `Library` and `ContentBrowser` (searchable, faceted record grids), `ContentDetailPage`, `ConfirmButton` (two-step inline confirmation — no blocking browser dialogs), `CommandPalette` (Ctrl/⌘ K or `/`).

## Data display rules

1. A number never appears without its period and source; the definition and limitations are one click away.
2. Missing is a dash with a reason, never 0.
3. One y-axis per chart. Two measures on different scales get two charts.
4. Every chart has a title that states the finding or the measure, a source line, and "View as table", CSV, SVG and PNG.
5. Maps are state-level choropleths with a legend, a ranked list and a full data table beside them.
6. Synthetic data is labelled in the title area, in the notice, and inside exported files.
7. Legal or safety caveats use a `Callout` at the top of the page, not small print at the bottom.

## Accessibility

Target: WCAG 2.2 AA. Semantic landmarks and a skip link; one `h1` per page; visible focus rings; all controls reachable and operable by keyboard; `aria-pressed` / `aria-expanded` / `aria-current` on toggles, disclosures and steps; live regions for results that update; 24px minimum target size for stand-alone links and buttons; `prefers-reduced-motion` respected; charts and the map have text alternatives and table views. Automated axe checks run in `tests/e2e/routes.spec.ts` for both themes.

## Responsive behaviour

Below 1024px the sidebar becomes a drawer; grids collapse to one column; wide tables scroll inside their card rather than the page. `tests/e2e/mobile.spec.ts` asserts there is no horizontal page overflow at phone width.

## Print

`@media print` hides navigation and controls (`.no-print`), forces the light palette and expands collapsed assessment sections, so any page, the brief builder and the private assessment report print cleanly or save as PDF.

## Writing

Plain language first, technical term second. Sentence case. Say what a thing is before why it matters. State uncertainty and limits directly. Avoid alarm: describe hazards and threats in terms of how they are managed.
