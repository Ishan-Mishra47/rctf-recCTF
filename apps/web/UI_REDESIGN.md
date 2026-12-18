# UI Redesign: Event Hub and Competition Workspaces

This document records the presentation direction applied to `@rctf/web` (`apps/web`). It uses the observed structure and layout language of SekaiCTF 2026 as a reference, with matte vintage-computing details, warm pale surfaces, muted color, and geometric arcade-machine line art. It retains rCTF branding, existing event data, and existing API and interaction logic. The visual treatment avoids pixel art, glossy effects, and stock-like generated illustration.

## Reference Structure Spec

Observed reference pages:

- **Home:** Event identity and archived status sit beside a large rounded navigation panel. The panel prioritizes Challenges and Scoreboard, then provides secondary event links. A fixed menu remains at the upper right; social links sit near the lower left.
- **Challenges:** A compact search and category selector accompany a scrollable list of challenge rows. Rows show points, title, category, difficulty/status and tags. Selecting a row opens a larger challenge detail surface with author, description, files/connections, solves and a leading-solves strip. Mobile keeps the search and menu accessible while the challenge list scrolls.
- **Info:** A narrow section selector sits beside a large content surface. This structure is not added to rCTF because there is no equivalent info route/content model.
- **Scoreboard:** The supplied screenshot shows a prominent Scoreboard home card, but the reference `/scores` route rendered blank during inspection; no detailed scoreboard design is inferred from that route.

Across the observed pages, the layout uses generous rounded panels, large display headings, compact metadata, colored section cards, subtle outlines and shadows. The page has soft, blurred background imagery and simple iconography. At a narrow viewport the navigation and content stack, while list and detail content remain easy to reach. The screenshots and browser inspection did not establish exact tablet breakpoints, interaction timing, or every scroll effect, so those details are not claimed as reference findings.

No reference logo, event name, copy, artwork, sponsor content, icon, or font is reused.

## Mapping to rCTF

| Observed reference pattern                     | Existing rCTF surface      | Applied treatment                                                                                                                                                                                                           |
| ---------------------------------------------- | -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Event identity beside a destination panel      | Home (`/`)                 | Event name and status from existing client config, with links to existing Challenges and Scoreboard routes. Existing configured home content and sponsor data remain below.                                                 |
| Category rail, challenge list, selected detail | Challenges (`/challenges`) | A distinct route-level workspace with category filters, searchable one-column challenge rows, solve status/points and a persistent selected-challenge preview. Existing full details dialog and deep links remain in place. |
| Large content sections and compact metadata    | Scoreboard (`/scores`)     | Clear Scoreboard heading with top teams, rankings and score history sections; existing filters, graph, solve matrix, self-team dock and pagination remain reachable.                                                        |
| Fixed menu and route navigation                | Shared app navigation      | Existing desktop navigation and mobile menu remain, including account, team and admin actions.                                                                                                                              |
| Reference information sections                 | No equivalent rCTF route   | Omitted. No dates, prizes, FAQs, or sponsor records are invented. Existing configured home content and sponsors are retained.                                                                                               |

## Tokens and presentation

The light palette in `src/styles/color.css` uses warm ivory, soft painted-enamel surfaces, and muted teal, rose, sage, amber, and lavender accents. Shared tokens carry this treatment through navigation, forms, dialogs, charts, challenge states, admin tables, profiles, authentication, and scores. Hardware details are part of the surfaces themselves: matte cabinet colors, inset seams, small ventilation marks, and restrained physical shadows. Challenge rows use a single hardware-like body and integrated status readout, with no console illustration nested inside. The backdrop uses quiet, hand-drawn geometric arcade-machine silhouettes over a warm paper tone. It avoids pixel art, synthetic glow, grain, scanlines, and stock-like generated illustration. On fine-pointer devices, an arcade reticle follows the pointer and switches to native cursors for text fields and precision controls. Touch devices and reduced-motion preferences keep the native cursor. Self-hosted fonts remain in use. Category hue assignment remains deterministic and shared with the existing challenge and scoreboard components. No external assets, fonts, requests or dependencies were added by this pass.

The route-level layout uses responsive grid-to-stack behavior. Challenge rows are compact, keyboard focus remains visible, and category filters retain their tab semantics. Reduced-motion behavior continues to be controlled by the existing global styles and presentational components.

## UI-only files changed in this pass

- `src/routes/+page.svelte` — event hub structure and styling.
- `src/routes/challenges/+page.svelte` — route identity and app frame.
- `src/routes/challenges/list/list.svelte` — remove unused map styling and use the list workspace presentation.
- `src/lib/ui/cartridge-tile.svelte` — compact horizontal challenge row presentation.
- `src/lib/ui/info-panel.svelte` — challenge-detail hardware panel and guidance.
- `src/lib/components/arcade-cursor.svelte` — desktop arcade cursor with native text/precision cursor fallbacks.
- `src/lib/components/retro-backdrop.svelte` — pale vector arcade-machine silhouettes in the page background.
- `src/routes/+layout.svelte` — mount the background/cursor decoration and match browser chrome color.
- `src/lib/ui/card.svelte` and `src/lib/ui/panel.svelte` — matte hardware surface styling.
- `src/styles/color.css`, `src/styles/shape.css`, and `src/styles/theme-visibility.css` — light palette, softened physical depth, and light brand assets.
- `src/lib/components/navigation.svelte` — light navigation surface.
- `src/routes/scores/+page.svelte` — scoreboard page heading and loading language.
- `src/routes/scores/leaderboard/leaderboard.svelte` — clearer ranking section labels.

The palette pass covers the shared shell and all existing route families: home, auth, challenges and details, scores and graph, profile/settings, admin, integration, and error views. This is a source-level consistency review; each route was not individually rendered at every viewport. Existing click, keyboard, deep-link, search, filter, solve, graph, and pagination handlers were retained.
