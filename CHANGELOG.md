# Changelog

All notable changes to the `markdy` project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.6.3] - 2026-12-04

### Fixed
- **Group Collision Separation & Swimlane Corridors (`@markdy/core`)**: Fixed `separateGroupCollisions` to skip groups that intentionally share a bridge node, detect interleaved `ranksOverlap` intervals so concurrent groups separate perpendicular to topological flow without horizontal layout explosions, enforce same-rank spacing after group shifts, expand swimlane tier height with `effectiveTitleBand` alignment for clear inter-lane corridors, and increase vertical (`TB`) tree indentation (`indentStep = 56`).
- **Orientation Hysteresis, Orthogonal Bypass & Pill Port Snapping (`@markdy/renderer-dom`)**: Prevented `scaleScene` relayout recursion with `scaleScene(false)` and tighter orientation hysteresis bands; scoped horizontal/vertical obstacle bypasses via `localObstacleBandY`/`localObstacleBandX` so detours clear nearby blockers without vaulting unrelated swimlanes; added `softObstacles` penalties for placed edge label plates; guarded elbow turns against overlapping node intervals; refined `headerPenalty` for terminal top-port drops into target groups; and anchored `snapPortToNodeShape` direction checks to node centers so `pill`, `diamond`, and `circle` ports never flip across the node interior.
- **Studio Topbar & Mobile/Tablet Gallery Polish (`@markdy/website`)**: Tightened desktop topbar spacing on `/playground/` so the status pill stays untruncated at `1440px`, removed duplicate emoji markup on the Paste control, replaced hardcoded `29` blueprint counts with live registry counts on `/` and `/playground/`, kept mobile/tablet canvas headers single-row, and fixed CSS Grid `min-width: 0` and `grid-auto-rows: max-content` constraints so blueprint cards render cleanly without clipping or horizontal overflow across `375px` and `768px`.

## [1.6.2] - 2026-11-27

### Fixed
- **Chromium Multi-Line Edge Labels, WAAPI Fill Resolution & Plate Clearance (`@markdy/renderer-dom`)**: Replaced `<tspan>` multi-line edge labels with stacked `<text class="markdy-edge-label-line">` elements, resolved concrete hex colors for `computeEdgeLabelColor` instead of `color-mix(...)`, moved `paint-order: stroke fill` onto `<text>` elements, animated structural edge label leaves to `opacity: 1`, and accounted for plate horizontal padding + drop shadow clearance during `placeFlowLabel` collision checks so adjacent edge plates never overlap.

## [1.6.1] - 2026-11-26

### Fixed
- **Trailing Colon Support Before Quoted Flow/Edge Labels (`@markdy/core`)**: Stripped trailing `:` on target/source tokens before quoted edge and beat flow labels (`splitTargetLabel` in `parser.ts`) so idioms like `edge e1: Agent -> ClientSDK: "Dispatch"` resolve cleanly without `unknown node 'ClientSDK:'` warnings or dropped edges.
- **Chromium Edge Pill WAAPI Layer Sync & SVG Shadow Rect (`@markdy/renderer-dom`)**: Removed inline CSS `drop-shadow(...)` filters from SVG `<rect class="markdy-edge-plate">` elements and grouped the plate, vector offset shadow (`markdy-edge-plate-shadow`), and `<text>` inside `.markdy-edge-label-group` animated atomically, eliminating multi-line `<tspan>` label displacement during scaled WAAPI opacity reveals.
- **Unconstrained Natural-Height Containment Fit Scaling (`@markdy/renderer-dom`)**: Prevented `diagram.ts` from subtracting 24px from natural `aspect-ratio` height when `fitViewActive` is enabled on height-unconstrained article embeds (`!isHeightConstrained`), preserving crisp width-first readability instead of crushing wide embeds into shallow horizontal strips.

## [1.6.0] - 2026-11-26

### Added & Enhanced
- **Dedicated Diagram Converter Workbench (`/convert/`, `@markdy/website`)**: Added a browser-based interactive converter page supporting Auto-Detect, Mermaid (Flowchart, Sequence, State), D2, PlantUML & C4, Graphviz DOT, Draw.io XML, Excalidraw JSON, Docker Compose, Kubernetes YAML, and Terraform State with spacious 2-column studio default (+ 3-column toggle), file drag-and-drop, CodeMirror output, live settled WAAPI preview, theme/layout overrides, SVG/`.markdy` export, and 1-click handoff to `/playground/`.
- **Homepage & Docs Universal Ingestion Upgrade (`@markdy/website`)**: Upgraded Homepage `#ingestion` with a 9-format selector, editable live transpilation calling `@markdy/compat`, and converter handoff, plus expanded the 9-card `#ingestion` section on `/docs/` with responsive wrapping across mobile and desktop viewports.
- **Universal Auto-Detect & Extended Transpilers (`@markdy/compat`, `@markdy/cli`)**: Added Graphviz DOT (`transpileDotToMarkdy`), Excalidraw JSON (`transpileExcalidrawToMarkdy`), Mermaid `stateDiagram`/`stateDiagram-v2` + subgraph membership ownership tracking + reply (`-->>`) and activation parsing improvements, D2 scoped container alias resolution, and unified `detectDiagramFormat` + `transpileToMarkdy` pipeline.
- **Playground Import Modal & Site Navigation (`@markdy/website`)**: Wired D2, PlantUML, Graphviz DOT, and Excalidraw into `/playground/` import modal and added `/convert/` links across Homepage, Examples, Docs, Blog, `sitemap.xml`, and `llms.txt`.

### Fixed
- **Ordered Orthogonal Port Slotting & Loopback Corridor Preservation (`@markdy/renderer-dom`, `@markdy/core`)**: Slotted concurrent outgoing/incoming orthogonal ports monotonically left-to-right / top-to-bottom, snapped slight offsets cleanly into plumb connections, filtered multi-tier loopback bypass edges from displacing forward spine ports, and routed cross-group downward elbows cleanly above target group header pills instead of slicing horizontally across group badges.
- **Universal `diamond`/`pill` Layout, Cycle-Safe Ranking & C4 Spacing (`@markdy/core`)**: Enabled universal diamond decision nodes and pill endpoints across themes, prevented cycle-breaking inversion in `assignRanks`, added parent-barycenter alignment with non-overlapping group separation, and widened horizontal gaps for labeled multi-tier flows.
- **Reliable Sequence Label Rasterization Under Scaled WAAPI Scenes (`@markdy/renderer-dom`)**: Animated sequence lines, label plates, and text elements in lockstep via `syncAnimationGroup` without parent `<g>` compositing traps or CSS drop-shadow filters on SVG plates, preserving `animations.length` and vector SVG/frame opacity capture.

## [1.5.9] - 2026-11-24

### Added & Changed
- **Studio CAD Themes & Blueprint Gallery (`@markdy/website`)**: Added CAD themes, cloud containers, brand icons, blueprint preset to the playground palette (#282), and 10 production CAD architecture blueprints (#283).
- **Modern Web Guidance Compliance (`@markdy/website`)**: Applied declarative `<dialog>` `closedby` dismiss, `color-scheme` sync in playground theme switching, and `.mwgrc` configuration (#284).
- **`responsiveLayout` Prop in `@markdy/astro`**: Exposed `responsiveLayout?: boolean | "auto"` via `data-markdy-responsive-layout` and forwarded it to `createDiagram()`, allowing host embeds (like blogs with explicit `layout=LR` diagrams) to opt into automatic `LR -> TB` portrait stacking on narrow mobile viewports while preserving `"auto"` defaults.

### Fixed
- **Zero-Error Rocket Loader Rescue (`@markdy/astro`)**: Replaced the malformed `<img src="data:image/gif;base64,!" onerror="...">` Rocket Loader fallback with a valid 1x1 transparent GIF using `onload`, eliminating spurious `net::ERR_INVALID_URL` browser console/network errors on pages embedding `<Markdy />` while keeping the `data-cfasync="false"` script rescue intact.

## [1.5.8] - 2026-11-14

### Added & Enhanced
- **🏛️ Cloud Architecture CAD Engine & Official Vector Brand Registry (`@markdy/core`, `@markdy/renderer-dom`, `@markdy/cli`)**:
  - **New `cad` & `cad-dark` Themes**: Introduced an "Engineered Paper" aesthetic inspired by clean cloud architecture blueprints. Features a crisp graph-paper grid (`24px x 24px` linear gradients), cool paper palette, Geist display typography, and JetBrains Mono monospace technical labeling.
  - **Cloud Infrastructure Bounding Containers**: Automatic vendor role detection for architecture groups:
    - AWS Cloud VPC (`data-vendor="aws-vpc"`: solid `#8C4FFF` border with soft lavender tint)
    - AWS Public Subnet (`data-vendor="aws-public"`: dashed `#7AA116` border with subtle lime tint)
    - AWS Private Subnet (`data-vendor="aws-private"`: dashed `#00A4A6` border with clean teal tint)
    - Google Cloud Platform (`data-vendor="gcp"`: solid `#4285F4` border with blue tint)
    - Microsoft Azure (`data-vendor="azure"`: solid `#0078D4` border with azure tint)
    - Monorepo & Tooling (`data-vendor="tooling"`: solid `#0284C7` border with sky tint)
  - **Modern Dev & Cloud Stack Vector Symbols**: Registered 16 native zero-dependency vector symbols with official brand colors and normalization aliases in `@markdy/core`:
    - `vercel`, `nextjs` (alias: `next`), `hono`, `neon`, `clerk`, `stripe`, `supabase`, `turborepo` (alias: `turbo`), `drizzle`, `bun`, `vitest`, `biome`, `inngest`, `tailwind` (aliases: `tailwindcss`, `tw`), `react`, and `astro`.
  - **Dynamic SVGL CDN Fallback**: Implemented `resolveBrandLogoUrl(slug)` linking unbundled icons directly to `https://svgl.app/library/${slug}.svg` with non-blocking async decoding and graceful fallback to semantic glyphs on network failure.
  - **Collision-Free Halo Text Strokes**: Edge labels across DOM interactive renderer and pure vector SVG exporter now utilize `paint-order: stroke fill; stroke: var(--md-canvas); stroke-width: 3.5px; stroke-linejoin: round;` to ensure labels remain perfectly readable without visual line obstruction.
  - **100% Standalone Offline HTML & Direct SVG CLI Exporter (`@markdy/cli`)**:
    - `markdy render <file.markdy> --out <file.svg>`: Directly compiles and outputs pure vector SVGs without running a dev server or headless browser.
    - `markdy render <file.markdy> --out <file.html> --offline`: Generates self-contained, air-gapped HTML documents embedding the vector blueprint with zero external network or CDN dependencies.
  - **Canonical Blueprint Example**: Added `examples/32-cloud-architecture-cad.markdy` demonstrating cloud groups, modern stack logos, and multi-beat interactive choreography.

## [1.5.7] - 2026-09-30

### Changed & Enhanced
- **🎯 4-Corner Minimalist Micro-Controls Architecture (`@markdy/renderer-dom`)**:
  - **Sleek 20x20 Micro-Pill Controls**: Refined `.markdy-controls` buttons to a lean `20px x 20px` footprint with `2px` container padding, `2px` item gap, and `11px` vector icons. Yields an ultra-compact `26px` total height pill that lets diagrams breathe without visual clutter.
  - **Top-Left Floating Fullscreen Action**: Relocated `.markdy-control-fullscreen` from the bottom-left controls bar directly to the top-left corner (`top: 8px; left: 8px`) as a dedicated floating glassmorphic button (`22px x 22px`).
  - **Balanced 4-Corner Layout**: Establishes a natural framing geometry across viewports:
    - Top-Left: Fullscreen toggle (`.markdy-control-fullscreen`)
    - Top-Right: Studio playground launch (`.markdy-studio-link`)
    - Bottom-Left: Micro playback & tools pill (`.markdy-controls`)
    - Bottom-Right: Subtle attribution watermark (`.markdy-badge`)
  - **Responsive Touch & Hover Polish**: Maintained desktop hover-reveal (`opacity: 0 -> hover: 0.75`) and permanent touch-ready mobile visibility (`opacity: 0.75`), with unified dark mode styling across all core palettes (`midnight`, `blueprint`, `terminal`, `graphite`, `nebula`).

## [1.5.6] - 2026-09-30

### Changed & Enhanced
- **🎨 Modern Minimalist Floating Embedding Architecture (`@markdy/renderer-dom`, `@markdy/astro`)**:
  - **Eliminated Obstructive Bottom Strip**: Removed the heavy full-width footer bar (`.markdy-footer`) in favor of a transparent, zero-height overlay that lets diagram viewports fill 100% of the host card area with continuous 11px rounded borders.
  - **Floating Micro-Pill Controls**: Transformed `.markdy-controls` into a sleek floating micro-pill at the bottom-left corner with glassmorphic backdrop blur (`blur(8px)`), subtle 1px border, and comfortable 24px x 24px buttons with 13px vector icons.
  - **Quiet Watermark Attribution**: Styled `.markdy-badge` ("Powered by Markdy") as a floating discreet watermark at bottom-right corner (`opacity: 0.35`, hover `0.8`), linking canonically to `https://markdy.com/`.
  - **Built-in Responsive Studio / Playground Button**: Mounted `.markdy-studio-link` at the top-right corner pointing to `https://markdy.com/playground/#code=<hash>`. Desktop displays smooth reveal on hover (`opacity: 0 -> hover: 0.75`), while touch/mobile screens maintain permanent touch-ready visibility (`opacity: 0.75`).
  - **Zero-Custom-Code Integration**: Exposed `studioLink?: boolean` in `@markdy/astro` and `@markdy/renderer-dom` so downstream blogs and documentation sites require zero CSS overrides and zero wrapping containers.

## [1.5.5] - 2026-09-30

### Changed & Enhanced
- **🏷️ Canonical Homepage Branding for "Powered by Markdy" Attribution (`@markdy/renderer-dom`)**:
  - Pointed the footer attribution badge (`.markdy-badge`) directly to the official homepage (`https://markdy.com/`) instead of generating a compressed playground hash URL.
  - Preserved the dedicated **Code** modal action (`Open in Studio ↗`) for interactive playground inspection and code forking, providing clean separation between brand discovery and developer experimentation.
  - Package registry synchronization and clean dist-tags publishing.

## [1.5.4] - 2026-09-30

### Changed & Enhanced
- **🏷️ Canonical Homepage Branding for "Powered by Markdy" Attribution (`@markdy/renderer-dom`)**:
  - Pointed the footer attribution badge (`.markdy-badge`) directly to the official homepage (`https://markdy.com/`) instead of generating a compressed playground hash URL.
  - Preserved the dedicated **Code** modal action (`Open in Studio ↗`) for interactive playground inspection and code forking, providing clean separation between brand discovery and developer experimentation.

## [1.5.3] - 2026-09-29

### Fixed
- **🐛 Reset View Button Hidden in Fullscreen on Small Viewports (`@markdy/renderer-dom`)**:
  - Removed `.markdy-control-reset-view` from both `@media (max-width: 360px)` and `@container markdy-root (max-width: 360px)` hide rules that were causing the Reset View button to remain invisible even in fullscreen mode on 375px-width containers (e.g., iPhone SE viewport at 385px logical pixels). The `@container` query matched the 375px container despite the viewport being 385px, overriding the JS `setProperty("display", "inline-flex", "important")` call.
  - Added dedicated `.markdy-fullscreen-host .markdy-control-reset-view { display: inline-flex !important; }` rule ensuring the button is always visible when fullscreen is active, regardless of container or viewport width.

## [1.5.2] - 2026-09-29

### Changed & Enhanced
- **🎯 Fullscreen Interaction & View Reset Guarantees (`@markdy/core`, `@markdy/renderer-dom`)**:
  - **Automatic Gesture Activation**: Interaction listeners (wheel zoom, pointer pan, touch pinch, double-click reset) are now automatically active whenever fullscreen mode is supported, allowing immediate fluid manipulation inside fullscreen without requiring explicit `interaction:` block declarations.
  - **Fullscreen Reset View Availability**: The Reset View button (`.markdy-control-reset-view`) is automatically mounted whenever fullscreen is enabled (remaining hidden in inline view via `display: none` and cleanly revealed in fullscreen mode via `display: inline-flex`), allowing users to easily restore 100% center framing after zooming or panning.

## [1.5.1] - 2026-09-29

### Changed & Enhanced
- **🎯 Fullscreen-Unified Interaction & Toolbar Streamlining (`@markdy/renderer-dom`)**:
  - **Removed Hand Button**: Deprecated and removed `.markdy-control-interact` from the player toolbar to eliminate toolbar slot clutter and touch hijacking on mobile devices (375px-390px).
  - **Seamless Fullscreen Interaction**: Fullscreen mode now serves as the single unified gateway to interactive gestures. Entering fullscreen automatically activates pan, wheel zoom, touch pinch, and mouse drag. Exiting fullscreen automatically resets transforms and deactivates gesture listeners, keeping inline reading completely stable without gesture interception during page scrolling.
  - **Conditional Reset View Button**: The Reset View button (`.markdy-control-reset-view`) is hidden in inline view and only revealed when in Fullscreen mode.
- **📥 Intuitive Download Icon for GIF Export (`@markdy/renderer-dom`)**:
  - Replaced the abstract filmstrip icon on the GIF export control with the standard vector download tray icon, making animated GIF export immediately recognizable alongside SVG export.
- **📚 Ecosystem Documentation & Example Modernization (`examples/`, `website/`, `docs/`)**:
  - Cleaned up obsolete `interact true` keys across all 80 example blueprints, showcase templates, and playground code snippets.
  - Updated `docs/SYNTAX.md` to document the unified fullscreen interaction model and download export icons.

## [1.5.0] — 2026-09-13

### Changed & Enhanced
- **📐 Linear/Apple Clean Footer Symmetrical Layout (`@markdy/renderer-dom`)**:
  - **Left-Aligned Controls Toolbar**: Switched `.markdy-controls` to `display: inline-flex; width: auto; justify-content: flex-start;` and removed legacy `margin-left: auto` from `.markdy-controls-tools`. All controls (`interact`, `speed`, `fullscreen`, `gif`, `theme`) now group tightly on the far left of the footer.
  - **Opposing Symmetrical Badge Placement**: Preserved `margin-left: auto` on `.markdy-badge` inside the flexbox footer, ensuring all tool controls sit pinned on the far left, balanced symmetrically against the attribution badge on the far right.
- **✨ Enhanced "Powered by Markdy" Typography & Whitespace Spacing (`@markdy/renderer-dom`)**:
  - **Dedicated Brand Span & Whitespace Protection**: Wrapped the attribution in `<span class="markdy-badge-prefix">Powered by</span> <span class="markdy-badge-brand">Markdy</span>` with explicit `gap: 4px` in `.markdy-badge`, preventing flexbox anonymous text node whitespace collapse.
  - **Refined Contrast Hierarchy**: Styled `"Powered by"` with muted opacity (`0.85`, `font-weight: 400`, `letter-spacing: 0.02em`) and `"Markdy"` with semi-bold contrast (`font-weight: 600`, `letter-spacing: 0.03em`) across both light and dark themes.
  - **Touch-Friendly Padding**: Added subtle `padding: 3px 6px; border-radius: 5px;` with gentle hover highlight for a crisp, tactile feel.
- **🏛️ Standardized Canonical Player Configuration Across All 66 Examples (`examples/`, `website/`)**:
  - Upgraded all 35 showcase blueprints and 31 core examples to the canonical `player:` block featuring always-fit zero-config, `interact true` (touch pan & zoom toggle), `speeds "0.25"`, `fullscreen true`, `gif true`, and `progress none`.
  - Synchronized Homepage Studio and Playground default snippet templates.
- **🔒 Monorepo Workspace Protocol Normalization & Environment Hardening (`@markdy/core`, `@markdy/astro`, `@markdy/cli`, `@markdy/mcp-server`, `@markdy/vscode`)**:
  - Normalized all internal `@markdy/*` package dependencies to `workspace:*`, ensuring deterministic `pnpm-lock.yaml` synchronization and eliminating CI `--frozen-lockfile` mismatches.
  - Added `PlayerControlsInput` type and safe `globalThis` runtime detection for seamless cross-runtime compilation across Node, language server, and browser targets.

## [1.4.18] — 2026-09-13

### Fixed & Enhanced
- **🌓 Host Background Lightness Detection & Modern CSS Color Functions (`@markdy/renderer-dom`)**:
  - **Clean Host Element Boundary**: Updated host background luminance inspection to evaluate `container.parentElement` rather than the diagram container itself, preventing the diagram from misreading its own rendered canvas background during dynamic theme synchronization.
  - **Modern Color Support**: Enhanced `isDarkBgColor` to natively support `oklch(...)` and `oklab(...)` color formats used by Tailwind CSS 4 and modern frontend frameworks.

## [1.4.17] — 2026-09-13

### Added & Enhanced
- **🎨 Configurable Default Themes for Light and Dark Modes (`@markdy/core`, `@markdy/renderer-dom`, `@markdy/astro`)**:
  - **MarkdyScript DSL Specification**: Author diagrams with custom light and dark default themes using flexible syntax variations:
    - `scene "Title" theme=auto theme.light=doodle theme.dark=nebula`
    - `theme: light=doodle dark=nebula`
    - `theme: doodle / nebula`
    - `theme.light: doodle` and `theme.dark: nebula`
    - `default_themes: light=doodle dark=nebula`
  - **Dynamic Cascading Resolution**: Runtime theme detection cascades seamlessly across:
    1. Script explicit default themes (`ast.meta.defaultThemes`).
    2. Component / diagram options (`defaultThemes`, `defaultLightTheme`, `defaultDarkTheme`).
    3. Container DOM attributes (`data-markdy-theme-light`, `data-markdy-theme-dark`).
    4. Global host setting (`window.__MARKDY_DEFAULT_THEMES__` / `document.documentElement`).
    5. Core library fallbacks (`paper` for light, `nebula` for dark).
  - **Astro Integration**: `<Markdy />` island accepts `defaultThemes`, `defaultLightTheme`, and `defaultDarkTheme` props, stamping container dataset attributes for hydration and real-time host theme synchronization via `MutationObserver`.

## [1.4.16] — 2026-09-13

### Changed
- Refined responsive diagram auto-scale bounds and framing logic.

## [1.4.15] — 2026-09-13

### Fixed & Enhanced
- **🎞️ First-Class Animated GIF Export & Restored "Powered by Markdy" Badge (`@markdy/core`, `@markdy/renderer-dom`, `docs`)**:
  - **First-Class GIF Export**: Promoted `gif` export button to be enabled by default alongside `svg` whenever diagram controls are active (`gif: resolveControl(configuredControls.gif)`). Added direct one-click animated GIF export with frame capture and optimized LZW encoder.
  - **Uncompromised "Powered by Markdy" Attribution**: Completely restored the full `"Powered by Markdy"` badge across all viewports and mobile container queries. Now that heavy playback controls and beat chips have been removed, the toolbar fits with generous breathing room on mobile ($\ge 360\text{px}$) with zero horizontal overflow.
  - **Mobile Icon Controls**: Maintained compact 25px icon-only buttons for export tools (`svg`, `gif`, `theme`) on mobile screens without hiding essential diagram utilities.

## [1.4.14] — 2026-09-13

### Removed & Streamlined
- **🚫 Eliminate Cluttered Playback Media Controls & Beat Chips (`@markdy/core`, `@markdy/renderer-dom`, `docs`)**:
  - **Philosophy Alignment**: Re-anchored Markdy as a diagram-as-code architecture motion DSL, not a video player. Deprecated and permanently removed distracting DOM playback affordances (`play`/`pause`, `restart`/`reload`, `prev_beat`, `next_beat`, tabular time counters, and beat chip badges).
  - **Ultra-Lean Canvas & View Utilities**: Dedicated the single-row footer toolbar exclusively to diagram navigation, zoom/pan framing, and export utilities (`fit`, `reset_view`, `fullscreen`, `theme`, `svg`, `gif`, `share`, `code`, and "Powered by Markdy" badge).
  - **Preserved Programmatic & Keyboard Navigation**: Preserved underlying programmatic JavaScript APIs (`diagram.play()`, `diagram.pause()`, `diagram.seek()`, `diagram.nextBeat()`, `diagram.prevBeat()`) and keyboard shortcuts (<kbd>Space</kbd>, <kbd>←</kbd>/<kbd>→</kbd>, <kbd>Home</kbd>) for interactive applications and presentations without polluting default embedded card views.

## [1.4.13] — 2026-09-13

### Fixed & Enhanced
- **📱 Mobile Footer Controls Overflow & Responsive Badge Formatting (`@markdy/renderer-dom`)**:
  - **Adaptive Badge Truncation**: Encapsulated the `"Powered by "` label in a `.markdy-badge-prefix` span element, dynamically dropping the prefix on tablet/mobile containers ($\le 520\text{px}$) to display a clean `"Markdy"` chip.
  - **Zero Mobile Overflow Shield**: On narrow mobile viewports and containers ($\le 440\text{px}$), automatically hidden the `.markdy-badge` link to reserve 100% of the single-row footer toolbar for playback controls, beat steppers, and fullscreen toggles, eliminating horizontal text collision and clipping (`ered by Markdy`).
  - **Compact Reset Control Boundary**: Hidden the secondary `.markdy-control-reset` button on ultra-narrow viewports ($\le 360\text{px}$) where Fit view and double-click to reset are already active, guaranteeing zero horizontal layout overflow across all mobile screens.

## [1.4.12] — 2026-09-13

### Fixed & Enhanced
- **🎬 Default Full Embedded Player in `<Markdy />` (`@markdy/astro`, `@markdy/core`)**:
  - **Embedded Player by Default**: Enabled `controls: true` by default in `<Markdy />` Astro component props and client hydration. Every embedded diagram across blogs and documentation now out-of-the-box renders the interactive footer player (edge-to-edge timeline scrubber, play/pause, time counter, beat stepping, speed pills, and fullscreen toggle).
  - **Beat Chapter Navigation**: Updated `prevBeat` and `nextBeat` control resolution in `@markdy/core` to respect `hostControlDefault`, enabling seamless beat stepper navigation on multi-beat scenes.
- **📱 Bullet-Proof Pseudo-Fullscreen & iOS WebKit CSS Selector Invalidation Fix (`@markdy/renderer-dom`)**:
  - **CSS Selector Invalidation Resolution**: Resolved a subtle CSS parser behavior where grouping vendor-prefixed selectors (`:-moz-full-screen`, `:-ms-fullscreen`) in the same comma-separated selector list caused WebKit (iOS Safari) and Blink (Chrome) to discard the entire `.markdy--pseudo-fullscreen` rule block according to CSS specs.
  - **Dedicated Standard Rule Blocks**: Separated standard classes (`.markdy-fullscreen-host`, `.markdy--pseudo-fullscreen`, `:fullscreen`) into dedicated, vendor-independent rule blocks, guaranteeing that `position: fixed !important; inset: 0 !important; height: 100dvh !important; width: 100dvw !important;` and iOS safe area insets apply with 100% reliability on iPhone and iPad.

## [1.4.11] — 2026-09-13

### Changed & Enhanced
- **🎬 Real Embedded Footer Player (`@markdy/renderer-dom`, `website`)**:
  - **Edge-to-Edge Scrubber Track**: Mounted interactive progress scrubber across the top edge of the footer controls toolbar with smooth hover expansion (3px → 5px), circular thumb handle, hover timestamp tooltip, and beat chapter ticks.
  - **Single-Row Controls Toolbar**: Cleanly grouped Play/Pause, Rewind/Restart, Prev/Next beat, Tabular timestamp readout (`0.0s / 12.0s`), Active Beat Chip badge, compact Segmented Speed controls, Fit view toggle, Reset view, Fullscreen toggle, and "Powered by Markdy" badge.
  - **De-cluttered Playground Head**: Removed duplicate custom playback buttons in playground canvas header, natively delegating to Markdy's built-in embedded footer player.
- **📱 Hardened iPhone & iOS WebKit Fullscreen Support (`@markdy/renderer-dom`)**:
  - **Robust iOS Detection**: Detects all iOS devices (iPhone, iPad, iPod, and iPadOS on MacIntel with touch points) where native DOM element `requestFullscreen` is unsupported, smoothly activating pseudo-fullscreen without errors.
  - **Zero-Margin Viewport Fit**: Overrides container margins, borders, border-radii, and `aspect-ratio` inline styles to `margin: 0 !important; border: none !important; border-radius: 0 !important; aspect-ratio: auto !important; height: 100dvh !important; width: 100dvw !important;`.
  - **Safe Area Inset Respect**: Appropriately applies `env(safe-area-inset-top)` and `env(safe-area-inset-bottom)` to prevent content or controls from overlapping iPhone notches, Dynamic Island, or the home indicator bar.
  - **Dual Scroll Lock**: Locks both `document.body` and `document.documentElement` overflow to `hidden` while active, properly restoring on exit or Escape.
  - **Responsive Exit Icon**: Toggles between outward expand icon and Lucide-standard collapse/shrink icon (`fullscreenExit`) for clear visual feedback on mobile.

## [1.4.10] — 2026-09-13

### Fixed & Enhanced
- **⚡ Orientation Adaptation Reflow Race Condition Fix (`@markdy/renderer-dom`)**:
  - **Deterministic Unconstrained Flow**: Fixed a critical reflow race condition in `scaleScene()` where reading `viewport.clientHeight` immediately after updating `viewport.style.aspectRatio` read the stale unreflowed height from the previous orientation. This falsely triggered `isHeightConstrained = true` and collapsed portrait fit scores into an oscillation loop back to landscape.
  - Aligned `isHeightConstrained` directly with `hasInitialHeightConstraint`, allowing unconstrained flow containers to transition smoothly to portrait (TB) and render with full natural height.

## [1.4.9] — 2026-09-13

### Fixed & Enhanced
- **📐 Compact Framing, Zero-Void Bounding Box & Tight Responsive Margins (`@markdy/core`, `@markdy/renderer-dom`)**:
  - **Eliminated Artificial Canvas Whitespace**: Removed the artificial `plan.meta.width / 2` floor in `computeSymmetricContentSpan`. The symmetric content span now snugly wraps the actual visual elements, preventing scenes with large canvas headers (e.g. `width=860`) from forcing massive 119px/64px side voids.
  - **Balanced, Compact Container Margins**: Refined responsive `targetRatio` to `0.95` on mobile (tight 8–12px side clearance for maximum readability) and `0.90` on desktop (balanced, modern 30–36px breathing room, eliminating >180px of empty side void).
  - **Accurate Natural Height & Unconstrained Flow**: Aligned `naturalHeight` in `scaleScene` with `symmetricContentW`, ensuring unconstrained flow containers (e.g. blog posts and doc pages) are correctly recognized as `resolvedFit = "width"` rather than falsely falling into letterboxed `"contain"` mode.
  - **Eliminated Phantom Beat Caption Letterboxing**: In `computeDiagramContentBounds`, removed `maxY = Math.max(maxY, plan.meta.height - 18)` which previously forced diagram height to canvas bounds and added >140px of bottom void. Replaced with compact 36px pill clearance.
  - **Zero Phantom Title Spacing in Core**: In vertical layout (`TB`), removed hardcoded `TITLE_BAND = 84` when no scene title is declared, reclaiming 84px of top void and centering nodes cleanly within their allocated canvas.

## [1.4.8] — 2026-09-13

### Fixed & Enhanced
- **🎯 Symmetric Visual Centering & Seamless Viewport Ambience (`@markdy/renderer-dom`)**:
  - **Dead-Center Visual Axis**: Implemented `computeSymmetricContentSpan` to anchor the diagram's design center (`plan.meta.width / 2`) precisely at `containerWidth / 2`. Eliminates severe lopsided offsets (e.g. 72px asymmetry) previously caused by one-sided loopback edges or annotations extending bounding boxes asymmetrically.
  - **Balanced Vertical Margins**: Centered vertical content within the viewport when `scaledContentH <= vHeight`, ensuring equal top and bottom breathing room without clamping to awkward offsets. Enforces safe 16px minimum top margin when content overflows.
  - **Seamless Viewport Background & Ambience**: Moved ambient grid (`::before`) and spotlight/vignette gradients (`::after`) from `.markdy-scene-root` to `.markdy-viewport`. Eliminates diagonal offsets, clipped grids, and white blank seams at card boundaries, seamlessly integrating with the card frame and frosted glass footer.
  - **Symmetric Viewport Aspect Ratio**: Derived `aspectRatio` on `.markdy-viewport` from symmetric content dimensions, preventing awkward vertical elongation and letterboxing.
  - **Precision Scale Transform Alignment**: Synchronized `scene.style.transform = scale(roundedScale)` directly with `--markdy-scale` precision.

## [1.4.7] — 2026-09-13

### Changed & Enhanced
- **Modern Minimalist Card Frame & Clean-Room Embedding Standards (`@markdy/renderer-dom`, `@markdy/astro`)**:
  - **Quiet Modern Card Aesthetics**: Added subtle 1px card border (`rgba(148, 163, 184, 0.22)` light, `rgba(255, 255, 255, 0.09)` dark), 12px border radius, and frosted-glass footer backdrop (`rgba(248, 250, 252, 0.85)` / `rgba(15, 23, 42, 0.85)`) adhering strictly to modern minimalist Linear/Apple design standards.
  - **Zero Gaudy Neon Glows**: Eliminated radioactive `#10b981` green glows and shadows on active toggles (`[aria-pressed="true"]`) such as `Fit` view; replaced with sleek dark slate (`#0f172a` in light mode, `#f8fafc` in dark mode).
  - **Astro Island Progress Defaults**: Set `progressBar` and `sceneBoundaryProgress` to default to `false` in `<Markdy />` Astro component embeds to eliminate unwanted boundary progress rings in static documentation and blog posts.
  - **Mobile Responsive Controls Folding**: Under `@media (max-width: 640px)` and container queries (`<520px`), button text labels are automatically hidden to convert buttons into sleek 25x25px square icon pills. Secondary utility actions (`svg`, `share`, `code`, `theme`) and speed groups fold away on mobile, leaving essential playback and view controls on a single row with zero horizontal overflow or text truncation.
  - **Polished SSR Skeleton Placeholder**: Upgraded SSR placeholder from raw text `▶ markdy` button to a clean, quiet skeleton card with a subtle vector Markdy badge, preventing unstyled layout jumps before hydration.

## [1.4.6] — 2026-09-13

### Fixed & Enhanced
- **📱 Mobile-First Adaptive Portrait Flow & Bold Orientation Scoring (`@markdy/core`, `@markdy/renderer-dom`, `website`)**:
  - **Undeclared `layoutMode` defaults to `"auto"`**: When diagrams do not explicitly declare `layout LR` or `direction TB`, `layoutMode` now automatically defaults to `"auto"` with `explicitDirection: false`, enabling full responsive adaptability across all unconstrained scenes.
  - **Genuine Mobile Phone Screen Prioritization**: In `@markdy/renderer-dom`, viewports with width $\le 440\text{px}$ (all mobile phones) strictly prioritize portrait flow (`TB`), preventing multi-rank horizontal diagrams from crushing into unreadable microscopic scale (<0.20).
  - **Unblocked Orientation Scoring in Constrained Cards**: Removed overly conservative locks in `scaleScene()` that prevented portrait switching in fixed/aspect-ratio cards where $W / H \ge 1.0$. If a diagram in landscape is unreadably crushed (width scale $< 0.65$) while portrait fits comfortably ($\ge 0.70$), it now cleanly adapts to portrait.
  - **Dynamic Dimension Recalculation on Re-layout**: `layoutForDirection()` now clears explicit scene dimensions whenever orientation is being adapted, ensuring vertical layouts calculate appropriate height and width bounds instead of carrying over landscape presets.
  - **Clean Hysteresis**: Added a $1.25\times$ fit margin between portrait and landscape switching to completely eliminate any potential layout oscillation loops.
  - **Examples Gallery & Card Sizing**: Removed hardcoded `aspect-ratio: auto !important` overrides in the gallery, allowing diagrams to preserve their native aspect ratios. Enhanced mobile card frames with $4:3$ aspect ratio ($280\text{px}$ minimum height) for superior vertical diagram readability.

## [1.4.5] — 2026-09-13

### Fixed & Enhanced
- **🧭 First-Class `layout auto` Directive & Smart Readability Scoring (`@markdy/core`, `@markdy/renderer-dom`)**:
  - Added first-class DSL support for `layout auto`, `direction auto`, `rankdir auto`, and scene property `layout=auto` / `direction=auto` / `rankdir=auto`.
  - Added `layoutMode?: "auto" | "explicit"` to `SceneMeta`, ensuring `layout auto` sets `explicitDirection: false` and cleanly signals responsive orientation adaptation.
  - Added `auto` to `@markdy/core` IntelliCode autocomplete keyword completions.
  - Refactored orientation adaptation in `@markdy/renderer-dom`: orientation re-evaluation now runs even when `fit` is active, and is no longer blocked by explicit container width/height hints.
  - Implemented smart readability scoring in `scaleScene()`: evaluates candidate scale between horizontal (`LR`) and vertical (`TB`) layouts. Multi-tier diagrams in narrow content columns (such as blog article prose ~672px) automatically adapt to vertical layout to maintain high readability scale (80–95%) without microscopic shrinking.
  - Preserved hysteresis between mobile (<608px) and desktop (>672px), respecting explicit direction (`layout TB` / `layout LR`) and constrained-height split panes (e.g. 580x430).

## [1.4.4] — 2026-09-13

### Fixed & Enhanced
- **🎯 Default Fit Active & Viewport Interaction Safeguards (`@markdy/core`, `@markdy/renderer-dom`, `@markdy/astro`)**:
  - `fit` now defaults to `true` (active / selected) whenever undeclared or when fit control is enabled, ensuring diagrams start fully framed within container bounds with the camera layer pinned against unintended zoom clipping.
  - Controls toolbar `Fit` button now mounts in selected state (`aria-pressed="true"`) by default.
  - Added `defaultFit?: boolean` and `fit?: boolean` options to `DiagramOptions` and `<Markdy fit={...} />` Astro component for explicit opt-in/opt-out.
  - Added flat `fit` setting support (`fit: true/false`, `fitView: true/false`) to `@markdy/core` parser directives map.
  - Viewport interaction gestures (`zoom`, `pan`, `doubleClickToReset`) now default to `false` when undeclared, preventing diagrams in articles from capturing scroll events or trapping mobile touches while preserving `clickToPlay` for tap playback toggle.

## [1.4.3] — 2026-09-06

### Fixed & Enhanced
- **📐 Aspect-Ratio Aware Auto-Layout for Split & Square Desktop Containers (`@markdy/renderer-dom`, `website`)**:
  - Resolved issue where desktop split studios and square preview containers (e.g. 580px wide × 430px tall) were prematurely treated as mobile portrait screens due to naive `width < 640px` breakpoint, incorrectly forcing multi-tier diagrams into vertical stacking (`TB`).
  - Added aspect-ratio ($W / H$) and constrained container height checks to `detectContainerOrientation()`: keeps horizontal layout (`LR`) when $W / H \ge 1.0$, preventing tall vertical tier overflow.
  - Expanded adaptive layout scoring in `scaleScene` to support `"medallion"`, `"swimlane"`, `"timeline"`, `"gantt"`, `"layers"`, and `"loop"`, with a guard ensuring landscape containers ($W / H \ge 1.0$) are never forced into portrait stacking.
  - Set homepage Live Studio stage to `fitMode: "contain"` with `targetWidthRatio: 0.96` so all blueprints fit cleanly without vertical clipping.
- **🟩 Boundary Progress Bar Edge Tracking & Aspect Normalization (`@markdy/renderer-dom`)**:
  - Fixed boundary progress bar slicing through diagram centers by dynamically computing aspect angle normalization from rendered client dimensions.
  - Converted boundary wrapper to sticky positioning with negative margins to track perimeter borders across all scale modes.
- **🎬 Animated GIF & High-DPI PNG Exporters (`@markdy/renderer-dom`)**:
  - Added native `diagram.exportGif()` and `diagram.exportPng()` APIs backed by a lightweight, zero-dependency pure TypeScript GIF encoder.

## [1.4.2] — 2026-09-06

### Fixed & Enhanced
- **📱 iOS iPhone WebKit Pseudo-Fullscreen Support (`@markdy/renderer-dom`, `website`)**:
  - Fixed diagram fullscreen control button not activating on iPhone (Google Chrome and Safari on iOS).
  - Apple WebKit restricts the HTML5 Fullscreen API on iPhones to `<video>` elements and stubs `Element.prototype.webkitRequestFullscreen` without throwing errors on DOM elements. Added `isNativeFullscreenSupported()` detection to reliably engage CSS pseudo-fullscreen overlay mode (`markdy--pseudo-fullscreen` & `markdy-fullscreen-host`) on iPhones and unsupported sandbox environments.
  - Added background body scroll locking (`document.body.style.overflow = "hidden"`) during pseudo-fullscreen to prevent mobile gesture scrolling beneath diagrams.
  - Implemented Dynamic Viewport units (`100dvh` / `100dvw`) and safe-area insets (`env(safe-area-inset-top)` / `env(safe-area-inset-bottom)`) so the fullscreen stage and bottom player controls fit mobile displays cleanly without collision with the iPhone dynamic island or home indicator bar.
  - Synchronized Playground Studio canvas fullscreen theatre mode with identical iOS safe checks and dynamic viewport sizing.

## [1.4.1] — 2026-09-05

### Fixed & Enhanced
- **🎛️ Restored & Polished Player Footer in Playground Studio (`website`)**:
  - Removed accidental CSS suppression rule (`display: none !important`) that hid `.markdy-footer` on the playground canvas stage.
  - Upgraded `.markdy-footer` styling with high-contrast frosted glassmorphism (`backdrop-filter: blur(12px)`), theme-adaptive contrast, and clean boundary docking.
  - Added dedicated **Player** tab to the Component & Token Palette shelf with 1-click canonical `player:` presets (Full Motion Player, Interactive Controls, Timeline & Speeds, Clean Presentation).
  - Added quick Play/Pause and Restart toggle buttons in the Canvas Header toolbar with bidirectional icon state synchronization.
- **🌲 Clean Indented Trunk Routing for Portrait Trees (`@markdy/renderer-dom`)**:
  - Introduced `routeTreeEdgePoints` geometry routing specifically tailored for hierarchical tree diagrams (`type=tree`).
  - In mobile portrait viewports (`direction: TB` indented outline), dynamic beat connector lines route straight down along the dedicated indentation trunk corridor (`from.x + 18`) and branch horizontally at 90° directly into the left edge of each child card, eradicating top-looping detours and node collisions.
  - Added multi-channel lane separation (`lane * 4`) to prevent connector overlapping when concurrent flow streams diverge from a parent node.
  - Automatically wraps narrow tree flow edge labels into compact multi-line badges (`maxAvailableWidth < 70`), keeping text comfortably contained within indentation gutters without overflowing into node boundaries.
  - Fully synchronized pure-vector SVG exporter (`svg-exporter.ts`) with identical tree trunk routing mechanics.
- **🎨 Borderless Icon Presentation & Full-Scale Logos (`@markdy/renderer-dom`)**:
  - Removed redundant opaque badge background boxes and borders from node item icons, letting SVGs render cleanly with their authentic brand silhouette.
  - Scaled SVG logo dimensions directly to fill the icon container box (up to 28px–32px), dramatically improving icon prominence, clarity, and visual punch across both light and dark themes.

## [1.4.0] — 2026-09-05

### Added & Enhanced
- **📱 Responsive Portrait Architecture for Specialized Archetypes (`@markdy/core`, `@markdy/renderer-dom`)**:
  - **Hierarchical Tree (`type=tree`)**: Replaced 2-column mobile layout with an indented hierarchy outline (DFS pre-order) ensuring full card width, 0.82x–1.0x mobile scale factor, zero connector collisions, and orthogonal vertical elbow buses (`radius=10px`).
  - **Timeline & Event Lifecycle (`type=timeline`)**: Added native vertical timeline layout (`direction: TB`) with stacked milestone rows, centered event tracks, and safe vertical clearance.
  - **Gantt Roadmap (`type=gantt`)**: Added vertical phase-stacked layout for mobile screens, replacing squeezed horizontal phase columns with comfortable vertical task streams.
  - **Medallion Lakehouse (`type=medallion`)**: Added vertical 4-tier row-stacked layout (`Bronze -> Silver -> Gold -> Consumers`) with centered horizontal lanes for portrait screens.
  - **Nested Security & Cloud Perimeter (`type=nested`)**: Added vertical container bounds calculation (`layout TB`) with proportional top-to-bottom nesting clearance.
  - **Venn Set Overlaps (`type=venn`)**: Calibrated 3-circle centroid offset (`+0.25 * radius`) and title band clearance, preventing upper circle clipping; introduced forward intersection lens routing (`distance < r1 + r2`) with centered label plates (min 90px).
- **🛡️ Safe Boundary Clearance & Zero-Clipping Guard (`@markdy/renderer-dom`)**:
  - Anchored content bounds to zero (`Math.min(0, ...)`), preventing negative offsets from clipping outer node edges.
  - Dedicated multi-line `effectiveTitleBand` headroom (up to 120px) for long titles on mobile screens.
  - Generous shadow and stroke padding (24px safe zone) preventing glow/elevation effects from being clipped by canvas boundaries.
- **⚡ Layer Stacking & Vector Export Hardening (`@markdy/renderer-dom`)**:
  - Raised tree bus layer `zIndex: 52` above frosted-glass group backdrops (`zIndex: 48`), keeping connection lines crisp and visible.
  - Updated SVG pure-vector exporter to support vertical tree bus elbow paths.

## [1.3.3] — 2026-09-05

### Added & Enhanced
- **📱 Width-First Responsiveness & Adaptive Orientation Engine (`@markdy/renderer-dom`, `@markdy/core`)**:
  - Implemented Width-First auto-scaling formula: `fitScale = (containerWidth * targetRatio) / contentWidth` (targeting 95%–100% container width fill factor).
  - Dynamically detects container and screen orientation: automatically switches diagram structure to vertical Top-to-Bottom (`direction: TB` / `rankdir: TB`) on mobile portrait viewports, and horizontal Left-to-Right (`direction: LR` / `rankdir: LR`) on desktop landscape viewports.
  - Added native DSL parser support for graphviz-standard `rankdir=TB` and `rankdir=LR` keywords in `@markdy/core`.
- **✂️ Tight Whitespace Cropping & Bounding Box Optimization (`@markdy/renderer-dom`)**:
  - Overhauled `computeDiagramContentBounds` with strict margin stripping, reducing redundant canvas border bloat down to a crisp 10px safe margin around actual nodes and group clusters.
  - Safely bounds beat captions (`.markdy-beat-caption-layer`), annotations, sequence message lifelines, and diagram titles to eliminate visual clipping.
- **⚓ Top-Anchored Vertical Positioning & Zero-Void Layout (`@markdy/renderer-dom`)**:
  - Eliminated awkward 150px–200px empty vertical voids on portrait viewports by replacing blind centering with safe top-anchoring (`topSafeMargin = 8px–18px`).
  - Set viewport `aspectRatio` directly to content bounds `${bounds.width} / ${bounds.height}`, ensuring containers and canvases wrap diagrams with tailored precision.
- **🎨 Responsive Studio & Playground Containers (`website`)**:
  - Refactored homepage preview and interactive playground stage containers to use auto-adjusting heights on mobile (`height: auto !important; min-height: 380px; max-height: 85vh`), eradicating conflicting rigid aspect-ratios.
  - Created canonical showcase blueprint `examples/31-width-first-responsive-autoscale.markdy`.

## [1.3.2] — 2026-09-05

### Added & Enhanced
- **📐 Content-Adaptive Canvas Sizing & Anti-Whitespace Optimization (`@markdy/core`)**:
  - Eliminated arbitrary 1024x576 / 1152x648 minimum dimensions that previously caused compact 2–4 node diagrams to appear lost in empty whitespace.
  - Implemented true content-driven adaptive sizing starting from 480x240 for compact flows, scaling dynamically up to 2560x1800 for complex enterprise architectures.
  - Dynamically computes required bounds across all diagram archetypes: Flowcharts, Sequence Lifelines, Hierarchical Trees, Swimlanes, Pyramids, Medallion Lakehouses, and Gantt roadmaps.
  - Fixed Gantt phase and milestone span calculations so tasks and timelines fit the canvas boundary horizontally and vertically.
- **🏷️ Auto-Scaling Node Dimensions with Zero Text Trimming (`@markdy/core`, `@markdy/renderer-dom`)**:
  - Enforced zero-trim policy across all node cards, decision diamonds, pills, and circles: text labels, technical badges, and metrics are never truncated with ellipsis.
  - Dynamically auto-scales card dimensions based on label length, multiline wrapping, and accompanying metadata badges.
  - Geometrically calibrated diamond decision shapes to comfortably contain multi-line condition text within inscribed diamond bounds.
- **🖼️ Responsive Embed Frames & Viewport Theme Matching (`@markdy/renderer-dom`)**:
  - Embedded diagrams now automatically adopt `aspectRatio: ${plan.meta.width} / ${plan.meta.height}`, providing seamless framing across desktop, tablet, and mobile orientations without awkward letterboxing.
  - Container viewports inherit the active diagram theme background, eliminating dark/light border mismatches.
  - Restored canvas boundary clipping (`overflow: hidden`) so storyboard camera zoom and pan animations stay framed cleanly within the canvas without bleeding onto outer page UI.
- **🔒 Interaction Safety on Showcases & Documentation Previews (`@markdy/renderer-dom`, `website`)**:
  - Disabled pan, zoom, and node drag interactions across homepage hero, gallery showcase cards, and playground preview panes to prevent accidental canvas shifting during scrolling.
  - Disabled intrusive click-to-play overlays on showcase demo cards.
- **🤖 Autonomous CI Visual Regression Synchronization (`.github/workflows/ci.yml`)**:
  - Added automated CI visual baseline synchronization with `contents: write` permissions to prevent headless font rasterization drift across runner environments.

## [1.3.1] — 2026-09-04

### Added & Enhanced
- **🌊 Progressive Connection Reveal & Node Entrance Synchronization (`@markdy/core`, `@markdy/renderer-dom`)**:
  - Eliminated premature node pop-in on beat 1: nodes participating in connection flows remain gracefully hidden until flows originate from or arrive at them.
  - Core compiler (`compiler.ts`): Refactored auto-generated `__intro` cue injection to exclude flow-participating nodes from blunt `t=0` reveal (preserving sequence lifeline participants upfront).
  - DOM edge runtime (`edges.ts`): Decoupled `from` and `to` reveal timings. Source nodes enter at departure (`startMs`), while destination nodes reveal upon flow arrival (`startMs + durMs * 0.65`), immediately punctuated by an arrival micro-pulse.
  - Enforced `{ fill: "both" }` keyframe persistence on delayed entrance animations to prevent initial opacity flash.
- **⚡ Synchronized Structural Edge Delivery (`@markdy/renderer-dom`)**:
  - Structural topology edges now calculate the exact arrival timestamps of both endpoints (`Math.max(tFrom, tTo)`), staying hidden until both nodes exist and fading in synchronously.
  - Eradicated floating wires and disconnected arrowheads in empty canvas space.
- **🎬 Camera Framing & Viewport Restoration (`examples/showcase`)**:
  - Restored full-cluster camera framing (`frame $nodes`) across multi-beat architectures, eliminating HUD title collisions and ensuring downstream client responses stay centered in view.
- **👁️ Rigorous Visual & Performance Verification**:
  - 100% pass across 123 tests, 79 canonical example blueprints, 5 visual regression baselines (0.000% diff), and sub-frame render budgets (<1.2ms compile, <8.1ms mount, <3.5MB JS heap).

## [1.3.0] — 2026-09-04

### Added & Enhanced
- **⚡ Deterministic Architecture Intelligence & Recipe Synthesizer (`@markdy/core`, `@markdy/cli`)**:
  - Dynamic heuristic recipe synthesizer: generates valid `.markdy` AST in <2ms with zero LLM API token consumption.
  - 14 canonical production architecture recipes: Multi-Tier Cache-Aside, Event-Driven EDA with Kafka & CDC, CQRS & Event Sourcing, OAuth2 PKCE, Zero-Trust Enclave, Active-Active Multi-Region Resilient Quorum, Agentic ReAct Tool Orchestrator, Canary Deployment, OTel Distributed Tracing, Edge Serverless Mesh, Saga Orchestration, Medallion Lakehouse, Vector Search RAG, and Sharded Microservices.
  - Interactive CLI discovery & synthesis: `markdy guide "<query>"`, `markdy guide "<query>" --synthesize`, and `markdy recipe <id>`.
- **🛡️ 12-Point Quality Gate & Responsive Viewport Verifier (`@markdy/core`, `@markdy/cli`)**:
  - Deterministic 12-point architecture validation: syntax validity, responsive desktop ladder (1440x900 to 2048x1320), node collision safety, typography & label legibility floor (<50 chars), architecture governance & clean architecture rules, dynamic port routing clarity, code provenance anchor validation (`@src`), native vector symbol resolution, theme contrast (WCAG AA), orphan node isolation, DFS circular deadlock detection on synchronous request flows, and viewport connectivity density (<4.5 flows/node for 60fps motion).
  - Synchronous AST fingerprinting with deterministic receipt generation (`markdy verify <file> --quality strict --json`).
- **🔄 Universal DSL Ingestion (`@markdy/compat`, `@markdy/cli`)**:
  - Upgraded `@markdy/compat` to a public publishable package with standalone programmatic APIs.
  - D2 Transpiler: 1-click import from D2 declarative scripts (`markdy import arch.d2 --from d2`), preserving containers, shapes, and bidirectional connectors (`<->`, `..>`).
  - PlantUML Transpiler: 1-click import from PlantUML (`markdy import arch.puml --from plantuml`), supporting packages, rectangles, sequence syntax, and C4 macros (`Person`, `Container`, `ContainerDb`, `Rel`).
- **🏗️ C4 Hierarchical Architecture Engine (`@markdy/core`, `@markdy/cli`)**:
  - Full C4 model hierarchy: L1 System Context, L2 Containers, L3 Components, and L4 Code Provenance.
  - Automatic C4 level inference and cross-level containment validation (`markdy c4 <file>`).
  - View extraction pipeline: exports isolated standalone sub-blueprints per C4 level (`markdy c4 <file> --export-views --out ./views`).
  - Multi-beat narrative storyboard zoom generator (`markdy c4 <file> --storyboard`).
- **🔍 Architecture Drift Detection & In-Tree Auto-Healing (`@markdy/core`, `@markdy/cli`)**:
  - Real filesystem scanner matching `@src` code provenance anchors against repository files (`markdy drift <file> --repo ./my-app`).
  - Non-destructive auto-healing using directory-aware Levenshtein fuzzy distance (`--fix`) to reconnect moved files and discover unmapped physical services.
- **⚡ Dynamic Port Multiplexing & Dual-Highway Edge Routing (`@markdy/renderer-dom`)**:
  - Balanced multi-lane fan-in and fan-out with non-collinear orthogonal routing and smooth fillet transitions.
  - Dual-highway bidirectional separation: forward requests (`->`) and reverse responses (`<-`) occupy parallel lanes, eliminating label-on-connector collisions.
- **🎴 Contextual Share Cards & Visual Blast Radius Lens (`@markdy/renderer-dom`)**:
  - High-impact 1600×900 social & documentation share cards: Standard Showcase Card, Route Pathfinder Card (hop telemetry & path isolation), and Blast Radius Reach Card (root fault isolation & cascading risk tiers).
- **💎 31 Native Vector Badges (`@markdy/core`, `@markdy/renderer-dom`)**:
  - Built-in zero-CDN vector icons for cloud, infrastructure, databases, and AI: AWS, GCP, Azure, K8s, Docker, Postgres, Redis, Kafka, Nginx, Envoy, Vault, OPA, Keycloak, Prometheus, Datadog, Spark, Flink, Snowflake, Delta, Gemini, and more.

## [1.2.0] — 2026-08-30

### Added & Enhanced
- **🎨 Theme Ecosystem Expansion (10 Built-in Themes)**:
  - Added **`ink`** theme: Classic technical blueprint and deep monochrome ink-wash aesthetic with sharp high-contrast strokes.
  - Added **`draft`** theme: Architectural drafting aesthetic featuring subtle engineering gridlines, paper textures, and graphite pencil accents.
  - Added **`doodle`** theme: Organic hand-drawn marker aesthetic with playful curves and relaxed typography.
  - Theme library now spans 10 cohesive styles: `paper` (default), `editorial`, `midnight`, `blueprint`, `graphite`, `nebula`, `sketchy`, `terminal`, `ink`, and `doodle`.
  - Full synchronization across `@markdy/core`, compiler, Intellicode autocomplete, syntax diagnostics, `@markdy/renderer-dom`, SVG exporter, `@markdy/mcp-server`, `markdy-vscode` extension, Web Studio Playground, and documentation.
- **🎞️ Native Animated GIF Export Engine (`@markdy/renderer-dom`, `@markdy/website`, `markdy-vscode`)**:
  - Integrated high-performance client-side NeuQuant color quantizer and LZW GIF encoder (`gif-encoder.ts` & `gif-exporter.ts`).
  - Added **Export to Animated GIF** in Web Studio Playground with configurable framerate, scale, and capture progress tracking.
  - Added `markdy.exportGif` command and webview bridge in the VS Code / Cursor / Windsurf extension for 1-click GIF recordings.
- **📐 Standalone Vector SVG Exporter Overhaul (`@markdy/renderer-dom`)**:
  - Completely overhauled SVG exporter to emit pure, self-contained vector SVGs with embedded CSS styles, fonts, linear gradients, and exact geometry coordinates.
  - Eliminated `foreignObject` dependencies, ensuring seamless vector rendering in Figma, Google Slides, GitHub READMEs, and headless rasterizers.
- **🔀 Smart Obstacle Avoidance & Multi-Line Flow Wrapping**:
  - Added dynamic obstacle avoidance algorithms in `geometry/path.ts` and `edges.ts` to route connector paths smoothly around intervening node cards.
  - Intelligent multi-line label wrapping on flow connectors to prevent text collisions on dense multi-lane architectures.
- **🏷️ Rich Node Layouts & Technology Badges**:
  - Added `tech` metadata badges and improved content layout structuring for node components (`nodes.ts`).
  - Harmonized icon dimensions, padding, and corner radii across compute, storage, messaging, security, and network node kinds.
- **📐 Adaptive Multi-Tier Auto-Sizing & Host Theme Detection**:
  - Auto-scaling bounding box calculator for single-row pipelines and complex multi-rank diagrams, removing the requirement for manual `width` and `height` scene directives.
  - Symmetrical vertical and horizontal margin balancing for dynamic scenes.
  - Added host theme detection to mount diagrams in matching light/dark mode environments automatically.
- **🤖 AI-First Diagram Workflow & Ecosystem Integration**:
  - Published comprehensive AI workflow architecture guides with vector illustrations (`ai-paradigm-flow.svg`).
  - Synchronized MCP server tooling, prompt libraries, and AI subagent debug skills.
  - Replaced legacy marketplace badges with active `vsmarketplacebadges.dev` and Open VSX badges.

## [1.1.7] — 2026-08-30

### Updated & Polished
- **Official Brand & Mascot Launch Assets**:
  - Refreshed high-resolution action mascot launch banners (`male-markdy-ads.webp` & `male-markdy-ads.png`).
  - Synchronized optimized WebP delivery assets across documentation and website public static directories (`website/public/images/male-markdy-ads.webp`).
- **Publishing & CI Workflow Resilience**:
  - Enhanced Open VSX Registry publishing tolerance in release and VS Code extension workflows for idempotent runs and conflict resilience.

## [1.1.6] — 2026-08-30

### Added & Enhanced
- **Official Open VSX Registry & Multi-Editor Support (`markdy-vscode`)**:
  - Registered publisher namespace `hoangyell` on Eclipse Open VSX Registry ([`hoangyell.markdy-vscode`](https://open-vsx.org/extension/hoangyell/markdy-vscode)).
  - First-class support for **Cursor**, **Windsurf**, and **VSCodium** via native Open VSX index and CLI commands (`cursor --install-extension hoangyell.markdy-vscode`).
  - Added unified multi-IDE installation matrices and direct 1-line CLI installers in `packages/vscode/README.md`, root `README.md`, and `docs/GETTING_STARTED.md`.
  - Added automated dual-publishing CI/CD in `.github/workflows/publish-vscode.yml` and `.github/workflows/release.yml` for concurrent publishing to VS Code Marketplace and Open VSX Registry.
  - Added `publish:vsce`, `publish:ovsx`, and `publish:all` npm convenience scripts to `packages/vscode/package.json`.
  - Upgraded release assistant script (`scripts/publish-vscode-marketplace.mjs`) to automate dual-dashboard management.

## [1.1.5] — 2026-08-30

### Fixed & Enhanced
- **Publish Pipeline & Registry Resilience (`scripts/publish-packages.mjs`)**:
  - `isVersionPublished()` now executes within `cwd: pkgPath`, properly inheriting local `.npmrc` authentication tokens and scoped registry credentials for GitHub Packages (`https://npm.pkg.github.com`).
  - Added graceful `409 Conflict` / `E409` handling so already-published packages are skipped cleanly without failing the multi-package release workflow.
  - Synchronized workspace versions across `@markdy/astro` and example starters.
- **De-cluttered Visual Canvas Studio Header (`@markdy/website`)**:
  - Removed cramped canvas playback and paste buttons (`canvas-paste-btn`, `canvas-play-btn`, `canvas-replay-btn`) from the preview panel header bar.
  - Kept essential quick controls: Playback Speed, Theme Selector, Reset Viewport (`F`), and Export CTA.
  - Keyboard shortcuts <kbd>Space</kbd> (Play / Pause) and <kbd>R</kbd> (Restart animation from beat 1) continue to operate directly on the diagram engine.
  - Paste remains readily available on the main topbar and editor toolbars.
- **Documentation & README Anchor Deep Links**:
  - Fixed MCP client configuration deep links with explicit HTML anchor tags (`#cursor-setup`, `#vscode-setup`, `#claude-setup`, `#antigravity-setup`, `#cline-setup`, `#windsurf-setup`, `#zed-setup`).
  - Enhanced code block contrast and styling on standalone MCP installation pages (`/mcp/cursor`, `/mcp/vscode`).
- **Export Modal Fast Copy**:
  - Added 1-click **Copy SVG** and **Copy PNG** buttons to the Export dialog for immediate pasting into slides, docs, Figma, and chat apps.

## [1.1.4] — 2026-08-30

### Added
- **1-Tap Mobile Paste Experience (`@markdy/website`)**:
  - Integrated instant `[ 📋 Paste ]` action into the mobile Segmented Mode Switcher (`Canvas | Code | Paste`) on phone viewports (`<= 768px`).
  - Placed `[ 📋 Paste ]` as the **first action** on the Canvas toolbar (`WAAPI Motion Canvas`), ensuring it is always immediately accessible and never scrolled off or obscured on mobile viewports.
  - Automatically parses, compiles, choreographs 60fps WAAPI motion graphics, and switches to the live visual Canvas in one tap.
- **1-Click MCP Server Installation & Deep Links (`@markdy/mcp-server`, `@markdy/website`)**:
  - Direct 1-click OS protocol URL scheme installation for **Cursor** (`cursor://anysphere.cursor-deeplink/mcp/install?...`) and **VS Code / GitHub Copilot** (`vscode:mcp/install?...`).
  - Added dedicated standalone installation routes `/mcp/cursor` and `/mcp/vscode` with auto-redirection.
  - 1-command native terminal configuration for **Claude Code** (`claude mcp add markdy -- npx -y @markdy/mcp-server`) and **Google Antigravity** (`agy mcp add markdy -- npx -y @markdy/mcp-server`).

### Changed & Refined
- **Streamlined Editor Panel Header (`@markdy/website`)**:
  - Removed redundant `Reset` and `Run` buttons from the authoring toolbar (relying on Markdy's reactive real-time compilation engine).
  - Relocated `＋ Insert` into the primary right-hand actions group alongside `📋 Paste`, `✨ Format`, and `📄 Copy`, completely eliminating button collision and overlap on narrow screens.
- **Unified 29 Architecture Blueprints Nomenclature**:
  - Standardized terminology repo-wide to **`29 Architecture Blueprints`** across all documentation, live galleries, VS Code extension, Wiki, and README files.
- **High-Resolution Lossless WebP Visual Assets**:
  - Upgraded split editor interface captures to 1731×909 lossless WebP assets (`docs/images/markdy-split-editor.webp` and `website/public/images/markdy-split-editor.webp`, 220 kB, 95% quality).
- **Responsive Breakpoint & Topbar Polish (`@markdy/website`)**:
  - Added `@media (max-width: 1200px)` breakpoint: automatically hides verbose status pill node metrics (`9 nodes · 14 flows` -> `🟢 Synced`) and collapses secondary global links, ensuring 100% clean layouts without wrap glitches on iPad and small laptops.
- **Complete Accessibility & Markup Audit**:
  - Verified 100% of interactive `<button>`, `<a>`, and `<input>` elements have descriptive `aria-label`, `title`, or readable text.
  - Ensured all image assets have descriptive `alt` tags and all decorative SVGs are annotated with `aria-hidden="true"`.

## [1.1.3] — 2026-08-30

### Fixed
- **Studio Layout Grid Collapse Fix (`@markdy/website`)**:
  - Moved the Studio Quick Start onboarding banner and screen-reader announcer outside the 3-column workspace CSS grid (`.workspace`).
  - Fixed an issue where first-time visitors (or users in Incognito mode) experienced a collapsed, blank right pane when viewing query parameter links such as `/playground/?example=url-shortener-architecture` because the banner occupied a grid cell intended for the code editor panel.

## [1.1.2] — 2026-08-30

### Added
- **Resilient MDX Indentation Recovery (`@markdy/core`)**:
  - Automatically recovers `player:` configuration blocks and group directives (`playback:`, `controls:`, `interaction:`, `chrome:`) when embedded inside MDX JSX template strings where processors (e.g. `@astrojs/mdx`, `remark-mdx`) strip leading spaces.
  - Fully backward-compatible with 2-space, 4-space, 8-space, and tab indentation styles.
- **CI/CD Multi-Format Diagram Validator (`@markdy/cli`)**:
  - Added `markdy check [files/globs...] [--dist <dir>] [--strict] [--arch-rules] [--json]` command.
  - Recursively extracts and validates MarkdyScript blocks from Markdown (`.md`), MDX (`.mdx`), base64-encoded SSR HTML bundles in `--dist`, and native `.markdy` files.
- **Full System Capability & Compatibility Matrix**:
  - Added comprehensive status matrix for Transpilation Inputs (Mermaid, Docker Compose, Kubernetes, Terraform, Draw.io) and Export Targets (WAAPI, SVG, HTML, PNG, Astro, MDX, MCP Server, CI/CD Governance).
- **Studio Onboarding & Scene Synchronization**:
  - Added 3-step dismissible Quick Start onboarding guide in Web Studio with `localStorage` persistence.
  - Added deterministic URL parameter loading (`/playground/?example=<id>`) and synchronized default scene with Homepage demo.
  - Added dynamic "Open in Full Studio ⚡" bridge from Homepage live interactive demo.
- **Mobile Responsive 2-Tab Mode**:
  - Automatically converts Split view into clean full-width `[ 🎨 Canvas ] [ 📄 Code ]` tabs on mobile devices (`<= 768px`).

### Changed & Optimized
- **100% WCAG AA Color Contrast & Accessibility Across All Pages**:
  - Upgraded `--text-muted` from `#94a3b8` to `#64748b` (Slate 500) and tuned badge/pill colors for minimum 4.5:1 contrast ratio.
  - Aligned accessible names (`aria-label`) with visible text labels (`label-content-name-mismatch` eliminated).
  - Achieved **100 / 100 on Accessibility, Best Practices, SEO, and Agentic Browsing** across all pages (Homepage, Studio, Docs, Examples).
- **High-Efficiency WebP Asset Delivery**:
  - Re-encoded hero assets (`hero-bg.webp` -63%) and created dimension-matched WebP icons (`male-markdy-sm.webp` -95%, `3d-icon-sm.webp` -88%), accelerating LCP to 3.0s (FCP 1.8s) on throttled mobile networks.

## [1.1.1] — 2026-08-29

### Added
- **Language Server Code Folding (`foldingRangeProvider`)**:
  - Integrated smart code folding for `.markdy` and `.mdy` files, allowing seamless collapsing and expanding of `beat ...:`, `group ...:`, `player:`, and multi-line comment blocks.
- **Hierarchical Outline Symbols**:
  - Enriched Document Symbol Provider with dedicated symbols for scenes, security perimeter groups, node kinds, and narrative beats.
- **Enhanced Hover Cards**:
  - Contextual markdown tooltips detailing node kinds (`browser`, `gateway`, `service`, `database`, `cache`, `queue`, `storage`, `actor`), flow operators (`->`, `<-`, `~>`, `<->`), and kinetic cues (`glow`, `frame`, `show`).
- **Comprehensive Architecture Article**:
  - Added publication-ready technical deep dive: `docs/marketing/ARTICLE_ANIMATED_ARCHITECTURE_DIAGRAMS.md`.

### Changed
- **Streamlined VS Code Extension Performance**:
  - Removed the resource-heavy GIF export feature to accelerate preview initialization and reduce extension package footprint.

## [1.1.0] — 2026-08-29

### Added
- **Streamlined VS Code Context Menu Architecture**:
  - Reorganized all right-click actions in both Editor and Explorer into a clean, dedicated nested `Markdy >` submenu.
  - Removed repetitive prefixes for clean, scannable action titles (`Live Preview`, `Insert Template...`, `Export SVG`, `Export PNG`, `Export Animated GIF`, `Copy SVG`, `Copy PNG`, `Open in Web Studio`, `Copy Web Link`, `Import Diagram...`).
- **Interactive Click-to-Jump Diagnostic Banners**:
  - Live Preview error banners now track exact error line numbers.
  - Clicking any syntax or lint error banner in the Webview immediately navigates the active editor to and highlights the offending code line.
- **Dynamic Color Theme Synchronization**:
  - Preview Webview automatically listens to VS Code theme changes (`onDidChangeActiveColorTheme`) when set to `Theme: Auto`, dynamically matching Dark, Light, and High-Contrast editor modes without requiring panel reloads.
- **Status Bar Quick Preview Access**:
  - Integrated `$(play) Markdy Preview` status bar action, automatically appearing when `.markdy` or `.mdy` files are active for 1-click preview launching.
- **Preview Keyboard Navigation & Viewport Controls**:
  - Added full keyboard navigation inside Webview: `Space`/`K` (Play/Pause), `R` (Restart), `←`/`J` (Prev Beat), `→`/`L` (Next Beat), `F` (Fit View), `S` (Cycle Playback Speed), `T` (Cycle Theme).
  - Added `⛶ Fit` button in Preview toolbar to instantly reset pan/zoom transforms.

### Fixed
- **Explorer Context Menu Preview Black Screen**:
  - Fixed an issue where right-clicking a `.markdy` file in Explorer and selecting preview resulted in an unrendered blank screen due to missing document target tracking.
- **Theme Override Syntax Parsing Crash**:
  - Fixed an issue where unquoted scene headers (e.g. `theme=editorial`) caused toolbar theme overrides to inject malformed syntax directives, triggering `Render error: line 1: unexpected statement`. Replaced with robust direct DOM renderer API `currentDiagram.setTheme(...)`.

## [1.0.31] — 2026-08-29

### Added
- **VS Code Extension Feature Parity & Ingestion Suite (`markdy-vscode`, `@markdy/compat`)**:
  - **Full Document Formatter**: Integrated `formatScene(ast)` into Language Server for instant `Shift+Alt+F` / format-on-save formatting.
  - **Architecture Governance Linting**: Real-time diagnostic squiggles for structural anti-patterns, bottleneck queues, and un-gated database connections.
  - **QuickFix Code Actions & Auto-Repair**: Added Lightbulb menu actions (`💡 Fix`) and one-click auto-repair (`✨ Auto-Repair Entire Diagram`).
  - **Universal Ingestion Suite**: Transpile Mermaid diagrams, Docker Compose stacks, Kubernetes YAMLs, Terraform state, and Draw.io XML into animated MarkdyScript scenes (`markdy.importArchitecture` and Explorer context menus).
  - **Animated GIF Export**: Zero-dependency GIF89a recorder & exporter (`markdy.exportGif`) with in-progress rendering indicator.
  - **Direct-to-Clipboard Exporters**: One-click SVG and PNG clipboard copying (`markdy.copySvg`, `markdy.copyPng`).
  - **Curated Architecture Templates**: QuickPick palette (`markdy.insertTemplate`, `markdy.newDiagramFromTemplate`) with 6 production-grade architecture models (Kafka Microservices, Kubernetes Cluster, Medallion Lakehouse, OAuth PKCE, Flywheel, Perimeter Isolation).
  - **AI Architecture Prompt Builder**: Generates context-rich LLM prompt bundles embedding current AST and `AGENT.md` guidelines for Cursor, Claude, Copilot, or ChatGPT (`markdy.generateAiPrompt`).
  - **Markdown & MDX CodeLens**: Inline `[▶ Open Markdy Preview]` and `[📐 Export SVG]` CodeLens triggers above embedded ````markdy` blocks.
  - **Web Studio Sharing**: Instant URL compression and browser opener (`markdy.openInWebStudio`, `markdy.copyShareUrl`).
  - **Official Themes Alignment**: Full parity across all 8 official editorial themes (`midnight`, `paper`, `blueprint`, `nebula`, `editorial`, `graphite`, `terminal`, `sketchy`).

## [1.0.30] — 2026-08-25

### Added
- **IntelliCode & Context-Aware Autocompletion Engine (`@markdy/core`, `@markdy/markdy-language-server`, Website Editor)**:
  - Role-weighted context completions (`getIntelliCodeCompletions`) prioritizing logical connection pairs (Client → Gateway → Service → Database / Cache / Queue → Worker).
  - Predictive inline ghost-text suggestions (`predictNextLineSuggestion`) in CodeMirror 6 with <kbd>Tab</kbd> acceptance.
  - Proactive architecture recommendation engine (`getArchitectureSuggestions`) providing 1-click gateway insertion, high-throughput caching layers, group boundary perimeters, and kinetic entrance choreography.
  - Built-in technology catalog (`POPULAR_TECHS`) with 40+ technology presets (PostgreSQL, Redis, Kafka, Kong, Supabase, Cloudflare, S3, Docker, Kubernetes, etc.).
- **Deep Syntax Diagnostics & Deterministic Auto-Healing (`@markdy/core`)**:
  - Damerau-Levenshtein fuzzy matching with contraction expansion (`OrderSvc` → `OrderService`, `ApiGW` → `ApiGateway`) and consonant skeleton matching.
  - Precise diagnostic issue codes (`TYPO_KEYWORD`, `TYPO_NODE_KIND`, `UNDEFINED_NODE_REFERENCE`, `UNQUOTED_STRING_LABEL`, `MISSING_COLON`, `CUE_OUTSIDE_BEAT`, `INVALID_FLOW_OPERATOR`, `FLOW_CYCLE_RETURN_EDGE`, `FOREIGN_DIAGRAM_SYNTAX`).
  - Deterministic auto-repair engine (`repairMarkdyCode`) fixing typos, missing colons, invalid flow operators, and unquoted strings while preserving parallel `&` flows.
  - AI healing prompt generator (`buildAIHealingPrompt`) delivering line-numbered problem snippets, recommendations, and proposed repairs for LLMs.
- **Model Context Protocol (MCP) Server Upgrades (`@markdy/mcp-server`)**:
  - Added `diagnose_markdy_syntax`, `fix_markdy_code`, and `get_intellicode_completions` tools.
  - Added `markdy://spec/grammar-rules` resource containing complete grammar rules, typo resolution guides, and cycle-safety specifications.
- **New Specialized Layout Visual Layers (`@markdy/renderer-dom`)**:
  - `quadrant`: Crosshair vertical and horizontal dividing axes with center hub circle.
  - `swimlane`: Cross-functional horizontal track partition dividing lines.
  - `gantt`: Phase milestone vertical grid columns.
- **Accessible Diagram Toolbar & Code Panel Dialog (`@markdy/renderer-dom`)**:
  - Accessible modal dialog for MarkdyScript source inspection with `aria-expanded`, focus trapping, escape key dismiss, and scroll locking.
  - Toolbar event isolation preventing unwanted viewport pan/zoom or scene click-to-play triggers.
  - Enhanced button hover states, z-index hierarchy, and touch optimizations (`@media (hover: none) and (pointer: coarse)`).
- **CLI Commands & Diagnostics (`@markdy/cli`)**:
  - `markdy suggest <file> [--line N] [--col N] [--json]` for predictive completions and architectural recommendations.
  - `markdy check-all [dir]` for scanning whole project directories.
  - `markdy fmt --fix` / `fmt --repair` for automated self-healing.
- **Agent Skill Packages (`.agents/skills/`)**:
  - Added `markdy-mcp-debug` and `markdy-visual-capture` skills for autonomous agents.

## [1.0.29] — 2026-08-24

### Fixed
- **CI/CD Matrix Multi-Node Resilience (`.github/workflows/ci.yml`)** — Introduced isolated `build:packages` pipeline in root `package.json`, preventing Astro 5 Node 20 engine incompatibilities during matrix testing across Node 20 & 22 while preserving full website build verification on Node 22.
- **Release Workflow Auth Streamlining (`.github/workflows/release.yml`)** — Removed redundant manual `~/.npmrc` token step, fully leveraging `scripts/publish-packages.mjs` for isolated, ephemeral per-package registry credential injection.
- **Repository Hygiene & Branch Pruning** — Closed 11 stale Dependabot PRs and pruned dangling remote branches.

## [1.0.28] — 2026-08-24

### Added
- **Full Model Context Protocol (MCP) Capabilities (`@markdy/mcp-server`)** — Upgraded the official MCP server to support all 3 core protocol primitives:
  - **5 Tools**: `validate_markdy_code` (syntax & Well-Architected governance validation with AI repair prompts), `transpile_to_markdy` (Mermaid, Docker Compose, Kubernetes, Terraform, Draw.io transpilation), `explain_architecture` (AST decomposition & role analysis), `generate_markdy_prompt` (tailored system prompt generation), and `get_architecture_catalog` (runnable golden template catalog retrieval).
  - **3 Resources**: `markdy://spec/agent-reference` (canonical specification bundle), `markdy://templates/catalog` (JSON templates catalog), and `markdy://governance/rules` (Well-Architected rule presets).
  - **3 Prompts**: `create_architecture_diagram` (multi-step design workflow), `audit_architecture` (governance audit workflow), and `transpile_architecture` (migration workflow).
- **Standalone MCP Self-Contained Bundling** — Configured `noExternal: ["@markdy/core", "@markdy/compat"]` in `tsup.config.ts`, bundling workspace dependencies directly into `dist/index.js` for standalone execution via `npx -y @markdy/mcp-server` across Claude Desktop, Cursor, Google Antigravity, Windsurf, and Zed.
- **Canonical AI Agent Specification & Anti-Hallucination Overhaul (`docs/AGENT.md`)** — Restructured into a strict top-to-bottom DAG format with formal TypeScript IDL schema anchors, closed-world vocabulary tables (no open-ended lists), self-contained parameter specifications, and paired contrastive anti-pattern examples (e.g. cycle-prevention with `<-`).

### Changed
- **Synchronized Prompt Mirrors (`scripts/regenerate-all.ts`)** — Refactored `SYSTEM_PROMPT` to incorporate the 4-step structural blueprint and closed node categories, synchronizing `prompts/system-prompt.md`, `prompts/system-prompt.json`, and website public mirrors.
- **MCP Documentation & Client Integration Guides (`packages/mcp-server/README.md`)** — Added complete parameter tables, JSON-RPC payloads, and copy-paste configuration snippets for Claude Desktop, Cursor, Google Antigravity, Windsurf, and Zed.
- **Syntax Reference Polish (`docs/SYNTAX.md`)** — Updated node kind categorizations and clarified return-flow cycle safety for layout engines.

## [1.0.27] — 2026-08-24

### Added
- **GitHub Packages npm Registry Distribution (`HoangYell/markdy-com/packages`)** — Configured dual-registry distribution for all 8 `@markdy/*` packages across both npmjs.com and GitHub Packages (`npm.pkg.github.com`). Added comprehensive authentication and installation documentation in `docs/GITHUB_PACKAGES.md`.
- **Idempotent Publishing Engine (`scripts/publish-packages.mjs`)** — Introduced an automated, registry-agnostic publishing tool with pre-publish version checking, dry-run simulation, private package isolation, and dynamic scope management.
- **Automated Headless Chrome DevTools E2E Suite (`scripts/chrome-devtools-adaptive-test.mjs`)** — Integrated automated headless browser verification using `chrome-launcher` for cross-platform Chrome binary discovery on macOS, Linux, and Windows, validating responsive dimensions, node placement, and Web Animations API timeline execution.
- **Package Manifest & License Completeness** — Distributed MIT licenses across `@markdy/cli`, `@markdy/mcp-server`, and `@markdy/compat`, and completed repository directory linkages for seamless GitHub Packages discovery.
- **Expanded MCP Server Capabilities (`@markdy/mcp-server`)** — Added curated architecture template catalogs, rule presets, and MCP resources (`markdy://spec/agent-reference`, `markdy://templates/catalog`, `markdy://governance/rules`).

### Changed
- **CI/CD Quality & Testing Overhaul (`.github/workflows/ci.yml`)** — Restructured CI into 4 parallelized jobs (`quality`, `test` matrix across Node 20 & 22, `devtools-e2e` with screenshot artifact uploading, and `website` build) with PR concurrency cancellation.
- **Release Automation (`.github/workflows/release.yml`)** — Automated end-to-end publishing to both npmjs.org and GitHub Packages with granular permissions (`contents: write`, `packages: write`, `id-token: write`).

## [1.0.25] — 2026-08-23

### Changed
- **Package Metadata Synchronization & Build Polish** — Synchronized repository references, dependency alignments, and automated prompt generators across the workspace.

## [1.0.24] — 2026-08-23

### Added
- **Dedicated Examples Gallery (`/examples/`)** — Launched a dedicated gallery archive showcasing 30+ real-world distributed architectures, consensus algorithms, data pipelines, and infrastructure layouts. Features real-time search filtering, scene type & domain category chips, lazy-mounted live diagrams, copy actions, and 1-click studio launch.
- **Top-Tier Interview & Advanced Systems Showcase Suite** — Curated 1-per-scene-type premier showcase diagrams across all 17 layout engines: Cache-Aside Architecture, Concurrency Decision Flowchart, Consistent Hash Ring Tree, OAuth 2.0 PKCE Sequence, Distributed 2PC State Machine, OSI Abstraction Layers, Zero-Trust Kubernetes Perimeter, Saga Distributed Transaction Swimlanes, Database WAL & CDC Timeline, Zero-Downtime Migration Gantt, Lakehouse Medallion Pipeline, Gossip Protocol Flywheel, Raft Quorum Constellation, CAP Theorem Trade-Off Quadrant, Telemetry Observability Pyramid, Distributed Database Radar Benchmark, and ACID vs BASE Venn Diagram.

### Changed
- **UI/UX & Design System Alignment** — Standardized semantic design system tokens (`var(--bg-primary)`, `var(--bg-elevated)`, `var(--bg-secondary)`, `var(--text-primary)`, `var(--text-secondary)`, `var(--border)`, `var(--border-hover)`) across Homepage Studio, Gallery, Playground, and Docs. Unified dark/light theme switching and responsive mobile navigation drawers across all pages.
- **Documentation & Articles Synchronized** — Updated root `README.md`, `docs/SYNTAX.md`, `docs/AGENT.md`, `docs/GETTING_STARTED.md`, and all blog articles to accurately reflect all 17 layout engines and 8 semantic themes.

## [1.0.23] — 2026-08-23

### Fixed
- **Polygon-Aware Diamond Rendering & Vertex Artifact Elimination (`@markdy/renderer-dom`)** — Explicitly cleared rectangular `border` and `box-shadow` styles across all diamond node states (`[data-focal]`, `[data-focused]`, `[data-glow]`, and theme overrides). Replaced rectangular inset border clipping artifacts at the diamond's four apex vertices with clean `filter: drop-shadow(...)` outlines and glows that follow the diagonal polygon boundary contour.
- **Shape-Aware Edge Endpoint Port Snapping (`@markdy/renderer-dom`)** — Added geometric boundary port snapping for non-rectangular node shapes (`diamond`, `circle`, `pill`). Edge paths and arrows now seamlessly connect directly to the exact visible perimeter of diamond diagonals, circular radii, and pill caps with zero gaps or overshoots.

## [1.0.22] — 2026-08-23

### Fixed
- **Scoped Fullscreen & Embedded Diagram Host Isolation (`@markdy/renderer-dom`)** — Resolved fullscreen failure on embedded websites (Astro, MDX, React, blogs, docs). The diagram container now self-hosts both the `.markdy-viewport` and `.markdy-footer`, ensuring `requestFullscreen()` targets the diagram itself instead of parent article/document elements. Scoped vendor-prefixed and pseudo-fullscreen CSS rules to `.markdy-diagram-root`, guaranteeing the diagram centers and scales seamlessly to fill the screen while leaving the surrounding host webpage layout untouched.

## [1.0.21] — 2026-08-23

### Added
- **Content-Adaptive Canvas Sizing (`@markdy/core`)** — Automatically derives optimal, visually balanced `width` and `height` dimensions when omitted from `MarkdyScript` (`scene`). Analyzes diagram topology, rank depth, lifeline count, tree span, and item density across all 16 diagram types. Small 1–3 node flows snap to clean compact frames ($1024 \times 576$), vertical flows adapt to portrait/card ratios ($960 \times 784$), and dense architectures scale up smoothly ($1600+ \text{px}$) with 16px integer grid snapping (`snapGrid`). Explicit overrides (`width=... height=...`) are preserved untouched.
- **`computeAdaptiveDimensions(ast, edges)` API (`@markdy/core`)** — Exported standalone helper for previewing, inspecting, or tooling calculated dimensions for any parsed AST.

### Changed
- **In-Tone Focal Surface & Theme Palette Harmony (`@markdy/renderer-dom`)** — Unified node card surfaces so focal nodes (`focal=true`) share the clean base surface of the active theme (`#ffffff` in `editorial`/`paper`, deep navy in `midnight`), emphasizing focus points with an in-tone accent hairline ring (`inset 0 0 0 1.5px var(--md-accent)`) and elevation drop shadows instead of colored gradient blocks.
- **Diamond & Pill Shape Contrast Across All Themes (`@markdy/renderer-dom`)** — Added polygon-aware `filter: drop-shadow(...)` elevation and hairline outlines to diamond nodes across `editorial`, `midnight`, `blueprint`, `graphite`, `nebula`, `terminal`, and `sketchy` themes.

### Fixed
- **Direction-Aware Orthogonal Edge Routing (`@markdy/renderer-dom`, `@markdy/core`)** — Implemented orientation-aware routing for vertical and horizontal diagrams. Downward flows exit cleanly from bottom ports (`source.y2`) and enter top ports (`target.y1`), strictly preventing backward looping detours across flowcharts.
- **Branch Port Offsets & Crossing Minimization (`@markdy/renderer-dom`, `@markdy/core`)** — Added directional branch offsets that shift attachment points toward child nodes to eliminate exit crossings, and implemented a barycenter rank-ordering heuristic that groups child nodes under their parents while honoring author declaration order.
- **Flowchart Layout Direction Overrides (`@markdy/core`)** — Flowcharts default to vertical (`TB`) while respecting explicit `layout LR`, `layout TB`, `layout BT`, and `layout RL` declarations.
- **Toolbar Hover Stacking & Code Modal Z-Index (`@markdy/renderer-dom`)** — Added vertical breathing room to `.markdy-controls` and established a relative stacking context on `.markdy-footer` (`z-index: 100`), preventing button highlight borders from being clipped on hover. Elevated `.markdy-code-panel-overlay` to `z-index: 100000` with active fullscreen host binding.
- **Canvas Boundary Safety for Self-Loops (`@markdy/renderer-dom`)** — Added viewport boundary checks to `selfLoopPath()`, routing loops along bottom/lateral corridors when nodes are positioned near the top canvas border.

## [1.0.20] — 2026-08-23

### Changed
- **Transparent Footer (`@markdy/renderer-dom`)** — Removed background, borders, and backdrop filters from `.markdy-footer` and `--md-footer-bg`/`--md-footer-border`, seamlessly integrating control toolbars on any container background.
- **Hairline Boundary Progress Bar (`@markdy/renderer-dom`)** — Reduced scene-boundary progress bar padding to 1px for a sleek, ultra-crisp hairline indicator with dynamic theme accent fallback in bar mode.

### Fixed
- **Dynamic Theme Switching & Player Theme Toggle (`@markdy/renderer-dom`, `@markdy/core`)** — Fixed player Theme button to dynamically switch themes live across scene backgrounds, node cards, edge paths/dots/defs markers, sequence diagrams, constellation, radar, timeline, group boundaries, annotations, and tree buses via `Diagram.setTheme`. Enabled `theme` control default when `controls: true` is configured.

## [1.0.19] — 2026-08-20

### Changed
- **Predictable player resolution** — Homepage previews no longer apply host playback or progress overrides; their intentionally compact control subset remains. Controls are explicit opt-ins, and single-choice speed selectors are omitted.
- **Unified footer** — Player controls stay left-aligned while the linked `Powered by Markdy` badge occupies the right edge.

### Fixed
- **Safe player formatting** — CLI and Playground formatters preserve grouped `player:` behavior and place the optional block after scene content.
- **Renderer lifecycle** — Code panels are escaped and removed with their diagram; duplicate seek styles and homepage render paths were consolidated.

## [1.0.18] — 2026-08-20

### Changed
- **Gentle Top-Right Floating Badge (`@markdy/renderer-dom`)** — Moved the `Powered by Markdy` badge out of the bottom toolbar into the top-right corner of the diagram canvas as a gentle, semi-transparent floating pill. This prevents the playback control toolbar from wrapping onto a second line and preserves an elegant, minimal watermark.

## [1.0.17] — 2026-08-20

### Fixed
- **Robust Fullscreen Viewport & Fallback Modal (`@markdy/renderer-dom`)** — Enhanced fullscreen handling with multi-vendor browser support (`webkit`, `moz`, `ms`), `:fullscreen` canvas scaling, auto-refit on fullscreen transitions, and automatic CSS pseudo-fullscreen fallback (`.markdy--pseudo-fullscreen`) when native `requestFullscreen()` is blocked by iframe sandboxes or browser permission policies.

## [1.0.16] — 2026-08-20

### Changed
- **Default Speed Segmented Pill (`@markdy/core`)** — Simplified canonical default speeds to `[0.25, 1]` (`0.25x` for slow-motion inspection and `1x` for normal pace) for a clean, minimal 2-option segmented pill across all standalone and embedded players.

## [1.0.15] — 2026-08-20

### Changed
- **Default Player Controls (`@markdy/core`)** — `prev_beat` and `next_beat` now default to `false` (opt-in only), removing the `Prev` and `Next` buttons from the default playback toolbar for a sleeker, uncrowded timeline bar across all embedded and standalone diagrams.

## [1.0.14] — 2026-08-20

### Added
- **Micro-Inspection Speed Pill (`@markdy/core`, `@markdy/renderer-dom`)** — Default speeds updated to `[0.1, 0.25, 0.5, 1, 1.5]`. Features a high-contrast segmented pill UI for ultra-slow motion step-through of complex distributed flows and race conditions.
- **Embedded Source Code Drawer (`<> Code`) with Direct Studio Forking (`@markdy/renderer-dom`)** — Enhanced the `<> Code` modal overlay with an **`Open in Studio ↗`** primary action button, allowing readers of embedded diagrams on third-party documentation/blogs to 1-click fork the diagram into `https://markdy.com/playground#code=...`.
- **Dynamic Theme Switcher Control (`@markdy/core`, `@markdy/renderer-dom`)** — Added `player.controls.theme` support with random dark-to-dark and light-to-light palette toggling across Studio, Playground, and embedded viewports via `markdy-theme-switch` custom events.
- **Glassmorphic Brand Badge (`.markdy-badge`)** — Upgraded the default diagram watermark to an interactive `⚡ Markdy` pill badge with hover elevation and direct playground deep linking.

### Changed
- **Canonical Embed Player Defaults** — Standardized embed defaults across `@markdy/core` and all 49+ showcase `.markdy` files (`keyboard: false` to prevent article scroll-jacking, `badge: true` and `code: true` for viral discovery, `speeds: "0.1 0.25 0.5 1 1.5"` for micro-inspection).
- **Playground MarkdyScript Formatter** — Enhanced `formatMarkdyScript` in `playground.astro` to properly format nested YAML `player:` blocks with 2-space category indentation and 4-space setting indentation.

### Fixed
- **Client Runtime State in Live Studio (`index.astro`)** — Declared missing `autoShuffleTimer` and `isAutoShuffleEnabled` variables in the homepage client script, eliminating runtime reference errors during manual code edits and preset switches.

## [1.0.13] — 2026-08-19

### Fixed
- **Diamond / Decision Node Rendering (`@markdy/renderer-dom`)** — Decision (`decision` kind) and diamond-shape nodes no longer render a glyph/icon inside the rhombus body. The clipped geometry leaves too little horizontal room for an icon alongside the label, causing truncation and visual noise. Diamond nodes now render label-only with a centred body and tighter horizontal padding (`padding: 6px 16%`), matching the visual convention of standard flowchart diamond shapes. Updated the visual gate test so the "every node has a glyph" assertion correctly exempts diamond-shape nodes.
- **Structural Edge Layer Z-Index (`@markdy/renderer-dom`)** — Raised the `markdy-structural-edge-host` layer z-index from `45` to `55`, placing it correctly between the group boundary layer (`z:48` → edges draw above group fills) and the scene node layer (`z:60` → nodes always sit on top of edges). Edges connecting nodes inside or across group boundaries are now fully visible and no longer obscured by group background panels.

## [1.0.12] — 2026-08-19

### Added
- **`fullscreen` Player Control Flag (`@markdy/core`, `@markdy/renderer-dom`)** — Declarative `fullscreen true/false` flag inside `player.controls:`. Features native HTML5 Fullscreen API integration with dynamic `aria-pressed` synchronization and `fullscreenchange` lifecycle tracking.
- **Micro-Icon Glyphs & Thematic Tokens (`@markdy/renderer-dom`)** — Added crisp CSS pseudo-element icons for all player buttons (`▶`/`⏸`, `⏮`, `⏭`, `↺`, `⛶ Fit`, `⊙ Reset`, `⛶ Full`, `📥 SVG`, `🔗 Share`) alongside dark-mode and theme-specific styling tokens across all 8 themes.

### Changed
- **Playground & Live Studio Respect DSL `player:` Directives** — Removed overriding host options in `playground.astro` and `index.astro` so that user-defined `player:` directives in MarkdyScript are 100% authoritative in both the Playground and Homepage Live Studio.
- **Pixel-Perfect Single-Row Toolbar** — Refined toolbar button padding, gaps, and slider dimensions so all 14 player affordances comfortably sit on a single desktop row without wrapping, with clean centered wrapping on mobile viewports.
- **Streamlined Live Studio Header** — Consolidated homepage studio actions (`🔀 Shuffle`, `Run ▶`, `Paste`, `Copy`, `Popout ↗`) and compiler status pill into the topbar, eliminating duplicated SVG/Share buttons.
- **Showcase Example Parity** — Updated showcase examples (`url-shortener-architecture.markdy`) to showcase all 23 player flags across playback, controls, interaction, and chrome.

## [1.0.11] — 2026-08-19

### Added
- **Unified `player:` block (`@markdy/core`)** — One declarative home for everything outside the diagram scene itself, organised into four groups so every leaf belongs to exactly one concern:

  ```markdy
  player:
    playback:
      autoplay false
      loop true
      rate 1.5
    controls:
      play true
      restart true
      prev_beat true
      next_beat true
      seek true
      speed true
      speeds "0.5 1 2"
      fit true
      reset_view true
      svg true
      share true
    interaction:
      zoom true
      pan true
      click_to_play true
      double_click_to_reset true
      keyboard true
    chrome:
      badge false
      progress boundary
      color "#3b82f6"
  ```

  - **Opt-in by declaration**: declaring a group turns it on and every affordance inside defaults to on, so authors only list what they want to switch off. A group disables itself when all of its affordances are `false`, which removes the need for a separate `enabled` flag to keep in sync.
  - **Scope-local aliases**: `speed` means playback rate at the player root but the speed buttons inside `controls:`, which the previous flat model could not express. Keys accept camel case or snake case and `key value`, `key: value`, or `key = value`.
- **New player controls (`@markdy/renderer-dom`)**:
  - **Fit** — frames every item in the scene using real content bounds and pins the camera, so `frame`/`focus` zoom cues (e.g. `zoom=1.18`) stop moving the view while active. Implemented with an inline `!important` transform that outranks cue animations in the cascade.
  - **Prev/Next beat** — time-aware beat stepping that mounts only when a scene has more than one beat.
  - **Seek bar**, **configurable speed options** (`speeds "0.25 1 3"`), **SVG export**, and **Share**.
  - **SVG** exports the settled final frame so no revealed node is missing, and loads the exporter through a dynamic import to keep the default bundle lean. **Share** copies a compressed `#code=` link, aimed at the Markdy playground by default and redirectable with the new `shareUrl` option.
- **Keyboard shortcuts** — <kbd>←</kbd>/<kbd>→</kbd> step beats, <kbd>Space</kbd> toggles playback, <kbd>Home</kbd> restarts. Opt-in through `interaction: keyboard true` because the listener is window-level and captures space and arrow keys.
- **`Diagram.nextBeat()` / `Diagram.prevBeat()`** — public beat navigation derived from the current playhead.

### Changed
- **`@markdy/core` owns player resolution** — new `player.ts` module holds the schema, a single alias registry, `applyPlayerSetting`, and `resolvePlayer`. The parser's `player:` block, `scene` properties, top-level directives, `SCENE_KEYS`, and the language-server keyword list all derive from that one source instead of four hand-maintained lists, and hosts resolve behaviour through `resolvePlayer` rather than re-deriving defaults.
- **Live Studio and homepage now use the built-in player** — removed the duplicated transport UI (play, restart, rewind, speed buttons, timeline scrubber, step buttons, beat/scene jump selects, canvas "Fit", and the topbar SVG and Share buttons) along with their handlers and CSS. Auto-shuffle, grid, zoom in/out, Import, Live Director, PNG/GIF export, and theme remain, since they are not player duplicates.
- **`@markdy/mdx` no longer overrides scene configuration** — `remarkMarkdy()` previously injected `autoplay=false`, `loop=false`, and `progressBar=false` as explicit props, which silently outranked a scene's own settings. The transform now adds no implicit props, so a diagram behaves the same in DOM, Astro, and MDX. Pass `remarkMarkdy({ defaults: { autoplay: false, loop: false, progressBar: false } })` to restore the previous static-page behaviour.

### Deprecated
- `SceneMeta.controls`, `interactiveViewport`, `autoplay`, `loop`, `copyright`, `playbackRate`, and `progressColor` are now mirrors of `meta.player`, kept populated for existing consumers. Legacy top-level directives, flat `player:` keys, and inline `scene` properties such as `controls true`, `interactive true`, and `speed 1.5` are normalised into the grouped model and continue to work.

## [1.0.10] — 2026-08-18

### Added
- **Circuit-Grade Orthogonal Routing & Line Bridges (`@markdy/renderer-dom`)**:
  - **CAD-Style Semicircular Line Bridges**: Added automatic perpendicular crossing detection with direction-consistent 5px semicircular arc bridge hops (`A 5 5 0 ...`) over intersecting connector paths.
  - **Strict Node Collision Avoidance**: Preserved all node bounding boxes in obstacle pathfinding grids, preventing connector paths from ever penetrating or cutting across component card bodies, text, or icons.
  - **Smart Anchor Selection & Return Highways**: Forward Left-to-Right flows strictly route right-face to left-face; backward return loops route through dedicated top or bottom perimeter highway corridors with outward port extensions ($\ge 18\text{px}$).
  - **Collision-Free Label Placement**: Evaluates multi-segment candidate anchor positions with step offsets, preventing adjacent edge labels from overlapping in tight corridors.
  - **Subtle Layered Label Backdrops**: Layered label badges above connector lines with opaque theme-matched fills and subtle border strokes.

## [1.0.9] — 2026-08-18

### Added
- **Modern Diagram Rendering Engine Upgrade** — Re-architected Markdy's layout and rendering pipeline for publication-grade HTML/SVG presentation across all 18 diagram archetypes:
  - **Circuit-Grade Orthogonal Routing & Stubs**: Enforced $18\text{px}$ initial perpendicular exit/entry stubs ensuring filleted corners ($r=14\text{px}$) never cut into card boundaries; added `cleanCollinearPoints` pruning of redundant collinear vertices.
  - **Adaptive Space-Aware Layout Math**: Bounded safe content canvas calculations in `layoutRanked` eliminating right-side clipping on wide flows (e.g. 8-stage CI/CD pipelines) and clustering nodes by group within ranks.
  - **Radar Benchmark Web Layer (`type=radar`)**: Added concentric regular polygon grid rings, radial spoke axes from center to each metric card, and subtle translucent benchmark polygon overlays.
  - **Milestone Timeline Track (`type=timeline`)**: Added a central horizontal baseline track with circular milestone pips, vertical stem lines, and focal pulse styling.
  - **Executive Value Pyramids (`type=pyramid`)**: Dynamically widens tier card widths from apex to base, creating an executive pyramid hierarchy.
  - **Concentric Security Perimeters (`type=nested`)**: Concentric boundary frames with clean top-left badges enclosing a centered focal Hardware Security Enclave (HSM) core.
  - **Gantt Chart Centering & Spacing (`type=gantt`)**: Adaptive row spacing and centered baseline positioning for staggered phase spans.
  - **Modern Card Glassmorphism & Elevation**: Specular top highlights (`inset 0 1px 0 rgba(...)`), multi-layer drop shadows, role-colored icon containers, and container boundary differentiation.
- **Comprehensive Unit Testing Suite** — Added 155 automated unit tests across `@markdy/core` and `@markdy/renderer-dom` verifying all DSL syntax constructs, geometry routing math, layer renderers, 18 diagram archetypes, and 8 themes.

## [1.0.8] — 2026-08-17

### Added
- **Authoritative AGENT.md Refactor** — Redesigned the canonical AI reference guide with a universal 4-step mental model, canvas sizing math, and 8 production-ready golden architectural templates (Microservices, RAG/AI Agents, Kafka Fanout, Kubernetes, GitOps CI/CD, OAuth2 Auth, Multi-Region HA, and Decision Trees).
- **Automated Documentation Quality Gate** — Extended `verify:examples` to automatically extract, parse, and validate all `markdy` code fences in `docs/AGENT.md` ensuring 100% of documentation examples remain syntactically valid and runnable.
- **Docs Keyboard Search Shortcuts** — Added `Cmd+K`, `Ctrl+K`, and `/` keyboard shortcuts to immediately focus and select the documentation search bar.

### Changed
- **Article Typography & Link Contrast** — Standardized text block links and breadcrumbs with high-contrast palette values and distinct underlines.

## [1.0.7] — 2026-08-17

### Performance
- **Dynamic Module Code-Splitting** — Switched homepage interactive studio to dynamically load `@codemirror/*` and `@markdy/renderer-dom` inside `requestIdleCallback`, dropping initial page JavaScript bundle from 614 KB to 17 KB.
- **100/100 Google Lighthouse Scores** — Reached 100/100 Performance, 100/100 Best Practices, and 100/100 SEO across all key routes (`/`, `/docs/`, `/agent/`, `/blog/`, `/playground/`).
- **Zero Cumulative Layout Shift (CLS = 0.000)** — Stabilized hero stages and typography rendering with `display=optional` and reserved responsive dimension boundaries.

### Added
- **Playground Live Director Theatre Mode** — Added a 1-click fullscreen cinematic presentation theatre mode with frosted glass blur dock and auto-restart on stage focus.
- **Playful Mascot Integrations** — Embedded axolotl mascots, 3D wordmark, and AI agent graphics with low-priority non-blocking lazy loading.

### Accessibility
- **WCAG 2.2 Compliance** — Sequential heading hierarchy (`h1` $\rightarrow$ `h2` $\rightarrow$ `h3`), `role="tablist"` / `role="tab"` / `aria-selected` state synchronization, distinct link underlines in text blocks, and touch target sizing.

## [1.0.6] — 2026-08-16

### Performance
- **Hero Image Preloading & Resource Prioritization** — Preloaded hero background image (`/og-image.webp`) in the HTML `<head>` with `fetchpriority="high"`, `loading="eager"`, and explicit intrinsic dimensions, driving Largest Contentful Paint (LCP) down to 520ms.
- **Zero-Shift Font Strategy (CLS = 0)** — Switched web font loading to `font-display: optional` with DNS preconnect, eliminating layout reflows and font-swapping shifts for a perfect Cumulative Layout Shift score (0.00).
- **Asynchronous & Lazy Image Loading** — Configured all blog diagram images, mascots, and brand marks with `loading="lazy"`, `decoding="async"`, and explicit aspect ratio dimensions.
- **Edge Asset Caching** — Added long-term immutable caching headers (`Cache-Control: public, max-age=31536000, immutable`) for all `/images/*`, `/*.webp`, `/*.svg`, and `/_astro/*` bundles in `website/public/_headers`.

## [1.0.5] — 2026-08-16

### Added
- **Markdy Visual Capture Workspace Skill** — Added reusable agent automation (`.agents/skills/markdy-visual-capture/`) for capturing crisp 2× Retina playground diagrams and generating decorated 16:9 landscape documentation assets.
- **Mascot & Brand Visual Identity** — Added transparent mascot artwork (`mascot.webp`), 3D hexagon M pin icon, and master WebP Open Graph image (`og-image.webp`).

### Changed
- **Redesigned Homepage Hero Section** — Elevated the landing page hero into a modern showcase stage using `og-image.webp` as the visual foundation, with a seamless frosted glass wash for crisp typography readability and responsive light/dark theme support.
- **High-DPI Landscape Documentation Assets** — Upgraded all 32 diagrams across `docs/images/` and `website/public/images/` to 16:9 landscape format, decorated with the Markdy axolotl mascot, 3D icon pins, and step-by-step architecture notes.
- **GitHub README Showcase** — Embedded the official mascot banner and vector logo directly into the root `README.md`.

## [1.0.4] — 2026-08-16

### Added
- **"Core Philosophy" docs section** — The docs sidebar and mobile TOC have long linked to a `#concepts` anchor with no matching section. Added the missing "Core Philosophy" section covering diagrams-as-code, the parser/renderer split, timeline-driven motion, and semantic node kinds.

### Changed
- **Unified "Copy" button styling** — Standalone copy-to-clipboard buttons next to code blocks (blog articles, docs code cards, homepage framework/ingestion snippets, the AI agent page) now share one consistent style instead of five slightly different bespoke ones. Copy buttons that are part of a multi-button toolbar (playground toolbar, homepage Studio tools, paired prompt actions) were intentionally left as-is so they stay visually consistent with their sibling buttons.

## [1.0.3] — 2026-08-16

### Fixed
- **Article code blocks readable in light theme** — Blog article code cards hardcoded a dark-theme text color, making snippets nearly invisible against the light-theme code background. Text color now follows the theme.

### Added
- **Vanilla JavaScript integration example** — The homepage framework quickstart and the docs "Framework Integrations" section now include a plain `@markdy/renderer-dom` / `createDiagram` example alongside Astro, MDX/React, and CLI.

### Changed
- **Homepage framework tabs now lead with JavaScript** — Supersedes the 1.0.2 change; the framework quickstart now defaults to the framework-agnostic JavaScript example first, since Astro and MDX are built on top of it, followed by Astro, MDX/React, and CLI tooling last.

## [1.0.2] — 2026-08-16

### Fixed
- **Code-card language detection now respects explicit block metadata** — Studio eligibility checks on article and docs code cards now honor `data-lang`, preventing JavaScript or text examples that embed Markdy strings from being misclassified as runnable Markdy scenes.
- **Framework example snippets now declare intended languages** — Blog examples that should remain JavaScript or literal fenced text now opt out of Studio auto-detection with explicit `data-lang` values.

### Changed
- **Homepage framework tabs now lead with Astro** — The framework quickstart tab order and default active panel now prioritize the Astro integration path while retaining MDX/React and CLI snippets.

## [1.0.1] — 2026-08-16

### Added
- **Embedded playground popout** — The "Powered by Markdy" badge on embedded scenes now opens the hosted playground with the current MarkdyScript preloaded.

### Fixed
- **Viewport-independent exports** — SVG exports now capture the full scene instead of the current interactive pan and zoom transform.
- **Resilient export resource inlining** — External image and CSS resources are cached, time-bounded, and safely replaced when unavailable so exports do not hang or fail on unreachable assets.

### Changed
- **Focused web export actions** — The homepage and playground topbars now emphasize SVG export while keeping heavier raster/GIF export paths out of the primary toolbar.

## [1.0.0] — 2026-08-16

### Added
- **Canvas-safe PNG and GIF exports** — Added shared resource inlining for renderer DOM exports so external images and CSS `url()` assets are embedded as data URIs before canvas rendering.

### Fixed
- **Cross-origin export failures** — Prevented tainted-canvas failures in PNG snapshots and animated GIF frame capture when diagrams include externally hosted assets.

### Changed
- **Playground editor controls** — Refined the playground source editor header into separate selector and action rows, improving toolbar grouping, spacing, and primary Run button placement.

## [0.8.28] — 2026-08-16

### Added
- **Focused Visual & Code Authoring Studio (`/playground/`)** — Redesigned the playground into a modern visual and code authoring environment with segmented view modes (`⚡ Split`, `🎨 Canvas`, `📝 Code`), live status indicators with real-time node & flow counters, and a Code Formatter (`✨ Format` / `Cmd+S`).
- **Token Palette Shelf with Drag & Drop Flow** — Added 5 categorized shelves (Nodes, Flows, Layouts, Themes, Beats) with semantic icons, drag-and-drop onto the canvas with visual drop cards, and automatic MarkdyScript AST code generation.
- **Canvas Direct Manipulation & Contextual HUDs** — Added interactive node selection with Floating Node HUD (kind selector, inline rename, pulse animation trigger, frame grouping, node deletion), directional connector ports (N, S, E, W) with rubber-band bezier curves, and Flow connection popovers.
- **Canvas Viewport & Background Grid Controls** — Added interactive Zoom In (`+`), Zoom Out (`−`), Fit to View (`⛶ Fit`), and Background Grid toggles (`▦ Dots / Mesh / Plain`).
- **Collapsible Architecture Inspector Drawer** — Integrated 4 inspector panels: Entities (live node and flow counts), Health & Suggestions (with 1-click fixes), AI Prompt Architect (generates system prompts embedding the current AST and `AGENT.md`), and Diagnostics & Lint.
- **Animated GIF Export Engine in `@markdy/renderer-dom`** — Added `exportDiagramAsGif` with multi-frame Web Animations API sampling, complementing existing vector SVG and 2x Retina PNG exporters.
- **Showcase Gallery Search & Category Filters** — Enhanced gallery with alias expansion search (`k8s`, `kafka`, `oauth`, `sql`, `db`, `async`, `cicd`, `pipeline`, `stream`) and categorized filter chips.

## [0.8.27] — 2026-08-16

### Added
- **AI Agent & Docs Header Metadata** — Added authoritative specification metadata blocks (Current Version, Time Updated, Specification Version, Last Updated, Status, and Canonical URLs) across `docs/AGENT.md`, `docs/SYNTAX.md`, `docs/TUTORIAL.md`, `docs/GETTING_STARTED.md`, `docs/GUIDES.md`, `docs/TROUBLESHOOTING.md`, `docs/COMPARISONS.md`, and `docs/ARCHITECTURE.md`.
- **Dynamic Documentation Endpoints** — Dynamically synchronized version, timestamp, and spec metadata across `/agent/`, `/docs/`, `/llms.txt`, and `/llms-full.txt`.
- **Automated Version Synchronization** — Integrated `pnpm run regen` directly into the release script so every future release automatically updates documentation metadata, prompts, and machine-readable endpoints from `package.json`.
- **Copy Actions on Documentation Snippets** — Added 1-click copy buttons for universal ingestion commands and framework code snippets on the documentation hub.

### Changed
- **Mobile UX & Safe-Area Inset Handling** — Added safe area inset support (`var(--sat)`, `var(--sab)`), responsive fluid typography (`clamp()`), and momentum touch scrolling (`-webkit-overflow-scrolling: touch`) across layouts, code blocks, and table containers.

## [0.8.26] — 2026-08-16

### Added
- **Complete In-Browser Documentation Hub (`/docs/`)** — Interactive quickstart, complete grammar and scene declaration tables, 13 semantic node kinds, 6 flow operators, and official Model Context Protocol (MCP) server integration reference for Claude Desktop and Cursor.
- **Interactive Studio Visual Canvas & HUD (`/playground/`)** — Added 3 view modes (Canvas, Split, Code), direct-manipulation node selection with Floating HUD (`⚡ Pulse`, `🔍 Frame`, `🗑️ Delete`), storyboard beat track, and 1-click universal ingestion modal.
- **Hero Split-Pane Live Studio (`/`)** — Embedded live interactive compiler and Web Animations API DOM stage directly on the homepage hero with 1-click architecture presets (Cache-Aside, Kafka Stream, K8s Ingress, OAuth2).
- **High-DPI 2x Retina PNG & Vector SVG Export** — Standalone export utilities in `@markdy/renderer-dom` for SVG and crisp raster PNG snapshots.
- **Native URL State Compression** — Built-in LZ-based compression (`compressMarkdyToUrlHash` / `decompressMarkdyFromUrlHash`) for compact `#code=~m...` shareable URLs.

### Changed
- **Architecture Governance Linter & AST Validation** — Strict rule validation across cloud well-architected guardrails, cycle detection, and security boundary isolation.
- **Global Design Tokens & Elevations** — Standardized modern HSL palette, dark/light theme palettes, layered elevations, and focus rings.

### Fixed
- **Universal Ingestion Transpilation Handlers** — Fixed async Draw.io parsing and Mermaid transpiler result object extraction in studio import modal.
- **Architecture Governance Audit in Studio** — Corrected AST passing and violation report formatting.

## [0.8.25] — 2026-08-15

### Fixed
- **MCP server npm publishing** — The Release workflow now builds, publishes, and lists `@markdy/mcp-server` so its npm package page resolves after release.

## [0.8.24] — 2026-08-15

### Changed
- **Venn diagram routing** — Venn set nodes now use square circle geometry and circle-to-circle flow arrows route directly between circular boundaries instead of rectangular card anchors.
- **Homepage package grid alignment** — The final package card now follows the grid flow instead of being centered as an orphan.

### Fixed
- **Fintech governance showcase spacing** — Widened the high-throughput fintech governance scene so LR-ranked cards and arrows no longer overlap in the homepage playground preview.

## [0.8.23] — 2026-08-15

### Fixed
- **Homepage editor startup** — Removed an invalid spread of the `TECHNICAL_NODE_KINDS` role lookup object so the homepage playground script initializes and rendered Markdy scenes hydrate locally and in production.

## [0.8.22] — 2026-08-15

### Changed
- **CLI import loads compatibility tooling on demand** — `markdy import` now lazy-loads `@markdy/compat`, keeping normal CLI startup paths lighter while preserving all supported import formats.
- **Diagram-cycle diagnostics stay mode-aware** — Forward-flow cycle warnings now apply to architecture and flowchart diagrams without flagging loop-oriented layouts that intentionally circle back.

### Fixed
- **Renderer embeds without `ResizeObserver`** — `@markdy/renderer-dom` now renders and tears down cleanly in browser/embed hosts that do not expose `ResizeObserver`, while still using resize observation when available.
- **Quoted cue captions no longer become targets** — Cue target parsing now ignores trailing quoted captions such as `glow Decide "focal gate"` instead of warning about a missing target named after the caption.

## [0.8.21] — 2026-08-15

### Added
- **Expanded architecture example library** — Added new numbered examples (`05` through `19`) and a broadened showcase set covering ingestion, governance, swimlanes, pyramids, radar comparisons, fan-in bottlenecks, timelines, Gantt roadmaps, Venn overlap, and containment scenarios.
- **Compatibility toolkit foundation (`@markdy/compat`)** — Introduced a dedicated compatibility package with source modules, tests, and release gate wiring to improve cross-format and integration workflows.
- **MCP server package scaffold** — Added a new `@markdy/mcp-server` workspace package to support model-context protocol integration work.

### Changed
- **Core compiler and renderer capabilities** — Updated core compiler/runtime modules and renderer-dom behavior, including new utilities and extended feature coverage in tests and snapshots.
- **CLI and docs refresh** — Expanded CLI implementation/tests and refreshed docs, tutorials, and website content to reflect the richer architecture-focused examples and workflows.

## [0.8.20] — 2026-08-15

### Added
- **In-script controls & presentation directives** — MarkdyScript now supports declaring runtime and embed directives directly in code (e.g. `controls true`, `interactive true`, `progressColor "#3b82f6"`, `speed 1.5`, `loop false`), both as top-level directives and inline `scene` properties, making scenes self-contained across the CLI, Astro, and MDX.
- **Custom progress bar colors & gradients** — Support solid colors (`progressColor="#3b82f6"`) or multi-stop gradients (`progressColor="#ec4899, #8b5cf6"`) in both MarkdyScript and renderer options, with rainbow remaining as the default.

### Changed
- **Left-aligned diagram controls in footer** — The built-in toolbar now sits on the left of the footer with active press tactile feedback, while the "Powered by Markdy" badge is aligned to the far right.

## [0.8.19] — 2026-08-15

### Changed
- **Diagram controls move below scenes** — The built-in toolbar now sits in the footer beside the "Powered by Markdy" badge instead of overlaying scene content.

## [0.8.18] — 2026-08-14

### Changed
- **Embedded controls enable viewport interaction** — `controls` now enables wheel zoom, drag pan, and view reset automatically so Astro/MDX embeds only need one flag for the full interactive toolbar experience.

## [0.8.17] — 2026-08-14

### Added
- **Embedded diagram controls** — Added an opt-in `controls` flag for renderer, Astro, and MDX embeds that shows play/pause, restart, speed, and view reset controls.

## [0.8.16] — 2026-08-14

### Fixed
- **Fixed-frame viewport panning** — Dragging an interactive diagram now pans the content behind the scene frame instead of moving the whole scene surface out of view.

## [0.8.15] — 2026-08-14

### Added
- **Interactive diagram viewport** — `@markdy/renderer-dom` now supports opt-in wheel zoom and drag pan through `interactiveViewport`, with website demos enabling the Figma-like viewport controls while preserving click-to-pause.

### Changed
- **Calmer normal playback** — `1x` is now Markdy's normal playback speed, so `0.5x` is half of the new normal and `2x` is twice the new normal.

## [0.8.14] — 2026-08-11

### Fixed
- **Silent MDX/JSX indent recovery** — `@markdy/core` now treats successful recovery from host-stripped colon-body indentation as normal parsing behavior instead of emitting browser-visible warnings through `@markdy/renderer-dom`.

## [0.8.13] — 2026-08-11

### Fixed
- **Colon-body indent loss** — `@markdy/core` now recovers `group` / `beat` / `pattern` colon bodies when hosts (MDX/JSX template literals) strip leading indentation, instead of failing with empty groups or top-level cue errors. A diagnostic warning is emitted when the soft-body fallback runs.
- **Astro HTML attribute stripping** — `@markdy/astro` encodes MarkdyScript as `data-markdy-code-b64` so HTML attribute whitespace normalization cannot destroy indented diagram source before hydration.

## [0.8.12] — 2026-08-11

### Added
- **Focused diagram modes** — Added opt-in `architecture`, `flowchart`, `tree`, `state`, and `sequence` layouts with cycle-safe state placement, tree buses, sequence lifelines, activation spans, and self-loop routing.
- **Editorial scene system** — Added the `editorial` theme, semantic visual primitives, structural edge selectors, annotations, group zones, shape-aware nodes, and a read-only icon registry.
- **Nebula constellation mode** — Added an opt-in `nebula` theme and `constellation` layout with focal-node halos, orbit rings, deterministic stars, and radial signal examples.

### Changed
- **Renderer composition** — Structural and animated edges now remain addressable during playback; fan-out routing uses distinct attachment lanes and emphasis cues resolve `$edges`.
- **Documentation surfaces** — Updated the homepage, playground registry, agent prompts, package READMEs, tutorials, guides, and related articles with the new themes and focused modes.

### Removed
- **Repository cleanup** — Removed unused internal design reference material from `docs/`.

## [0.8.11] — 2026-08-09

### Changed
- **Homepage crawl paths** — Added curated featured article links and matching JSON-LD so search crawlers can reach the strongest diagram-as-code guides directly from the homepage.
- **Privacy disclosure accuracy** — Updated the privacy policy to disclose cookie-free Cloudflare Web Analytics metrics and refreshed the privacy metadata.

### Fixed
- **Canonical privacy URL** — Normalized the homepage footer privacy link to `/privacy/` to avoid sending crawlers through the non-canonical redirect.
- **Unused third-party script** — Removed the unused Iconify CDN script and obsolete runtime scan hook from the website shell.

## [0.8.10] — 2026-08-09

### Added
- **AI documentation discovery** — Publish the canonical agent guide at `/AGENT.md`, a crawlable `/agent/` mirror, and generated `/llms.txt` plus `/llms-full.txt` endpoints from `docs/AGENT.md` so ChatGPT, Gemini, crawlers, and coding agents can find the latest MarkdyScript syntax without duplicate manual docs. Website, README, package docs, and the CLI `docs`/`ai` output now point AI tools at these hosted canonical URLs.
- **Diagram-native roadmap article** — Added a “Why Markdy focuses on animated architecture diagrams” article that explains the shift from general animation syntax toward semantic system diagrams, using developer feedback as the product narrative without amplifying the original discussion thread.

### Changed
- **Single-source AI prompts** — The generated `prompts/system-prompt.*` now direct agents to the canonical hosted guide first, keeping every AI surface pointed at one source of truth.
- **Diagram-native public positioning** — Refreshed homepage, docs, article, package, prompt, and marketing copy around Markdy’s diagram-native path (`scene`, semantic nodes, groups, beats, flows, and cues), and reshaped `/llms.txt` into a concise LLM-friendly index with canonical links and descriptions.

### Fixed
- **`regen` no longer clobbers `docs/SYNTAX.md`** — `scripts/regenerate-all.ts` previously overwrote the hand-maintained syntax reference with a stale stub; it now only regenerates the vocabulary-derived system prompts.

## [0.8.9] — 2026-08-09

### Added
- **`var` named constants** — Top-level `var name = value` declarations (colors, durations, etc.) can be referenced with `$name` and are substituted deterministically at parse time, so AI-generated scenes that reach for color variables now work.
- **Multi-line group members** — `group name:` can list members on indented lines in addition to the inline `group name: A B C` form.
- **Natural cue synonyms** — `pulse`, `highlight`, and `emphasize` are accepted and map to `focus`/`glow`, so common AI emphasis verbs produce valid scenes.

### Fixed
- **Flow labels with arrows** — Flow labels containing `->`, `<-`, `~>`, or `--` (for example `"STORE key -> value"`) no longer break the flow-chain parser; operators inside quoted labels are ignored when splitting.
- **Hash comments vs hex colors** — `#` only starts a comment in the conventional `# text` form, so bare hex values like `var c = #3b82f6` are no longer mistaken for comments.
- **Clearer AI-syntax errors** — `camera ...` statements and unknown cues now report actionable messages (pointing to `frame` and the valid cue list), and beat names may include digits/dots so timestamp-style names parse.

## [0.8.8] — 2026-08-09

### Changed
- **Concise AI example prompt** — Tightened the homepage AI example prompt into a single natural-language request that still guides assistants to a complete, correct Markdy scene.

### Fixed
- **Unsupported AI syntax diagnostics** — Non-Markdy drawing, timeline, and imperative camera output now fails with actionable guidance instead of misleading node-kind errors, and the agent guide stays positive-only so prompts do not seed unsupported syntax.

## [0.8.7] — 2026-08-09

### Changed
- **Human-first AI prompt examples** — Simplified public AI prompt examples so users describe the diagram idea in natural language while the agent guide handles Markdy-specific syntax choices.

### Fixed
- **AI-generated syntax tolerance** — The parser now accepts common LLM variants such as `#` comments, quote-safe `//` handling inside URLs, brace-delimited beat/pattern blocks, inline scene layout, quoted property values, and leading-`&` parallel cue continuations.
- **Playground editor/preview visibility** — The dedicated playground editor now scrolls internally while the preview pane stays sticky beside it, so authors can keep watching the animation while typing longer MarkdyScript scenes.

## [0.8.6] — 2026-08-09

### Added
- **Dedicated playground page** — Added `/playground/`, a spacious browser workspace for learning and testing MarkdyScript with curated examples moved outside the main work area, adjustable editor/preview split panes, CodeMirror editing, diagnostics, beat jumping, timeline scrubbing, playback speed controls, snippet insertion, and shareable scene URLs.
- **Playground SEO article** — Added `/blog/markdy-playground/`, a search-focused guide for learning, testing, validating, and sharing animated architecture diagrams in the browser.
- **Camera framing cues** — Added `frame` cues for guiding attention through large architecture diagrams. Authors can frame nodes, groups, or `frame $nodes` to reset smoothly back to the full diagram for loop-friendly scenes.
- **Beat captions** — Optional beat labels such as `beat trace "Follow the request":` now render as timed caption pills over the scene, making architecture walkthroughs easier to follow without extra overlay code.
- **Reference diagnostics** — The parser now warns about unresolved flow endpoints, cue targets, group members, and named styles, giving AI-generated MarkdyScript faster and more actionable validation feedback.

### Changed
- **More expressive storytelling examples** — Refreshed the URL shortener showcase and beats/groups tutorial example with camera framing, captions, and full-diagram reset cues while keeping the homepage example set curated.
- **Styled node rendering** — Named node styles now affect rendered cards (`fill`, `stroke`, `text`, and `accent`) while preserving the premium gradient treatment for custom fills.
- **Example quality gate** — `verify:examples` now treats warnings as failures so shipped examples stay parse-clean, diagnostic-clean, and safe for users or LLMs to copy.

### Fixed
- **Focus zoom parameter** — `focus ... zoom=` now controls the rendered pulse scale instead of always using the same hard-coded emphasis.
- **Formatter round-tripping** — `markdy fmt` now preserves non-style node props such as `icon=`, `image=`, and `logo=` instead of dropping them.
- **Cue property parsing** — Cues with multiple properties, such as `frame API zoom=1.2 dur=500ms`, now parse every property instead of only the first one.

## [0.8.5] — 2026-08-06

### Changed
- **Cleaner playground examples** — Removed long example descriptions from the homepage picker and shared registry, leaving a compact example list with source links; docs showcase cards now use concise architecture-pattern chips instead of paragraphs.
- **Responsive embedded preview** — Stacked the playground layout earlier on tablet and short landscape screens so the embedded preview no longer gets clipped horizontally.
- **Refreshed preview asset** — Regenerated `markdy-output-preview.webp` from the latest preview image for smaller social/docs imagery.

### Fixed
- **Playground syntax colors** — Restored CodeMirror token highlighting in the homepage editor by wiring MarkdyScript stream tokens to highlight tags correctly.

## [0.8.4] — 2026-08-06

### Changed
- **Diagram-native runtime naming** — Renamed the DOM runtime API to `createDiagram`/`Diagram`/`DiagramOptions` to match the animated-architecture-diagram direction, and removed the old `createPlayer`/`Player`/`PlayerOptions` compatibility aliases. Updated the internal scene node layer/dataset naming (`markdy-scene-node`) accordingly.
- **AI-first architecture docs** — Refreshed README, package READMEs, agent prompts, website copy, and marketing drafts so Markdy is described as a concise DSL for animated architecture diagrams from plain text.
- **MDX diagram component** — Renamed the MDX runtime component to `MarkdyDiagram`, with `remarkMarkdy` now emitting that component name by default.
- **Migration map** — Use `createDiagram` instead of `createPlayer`, `Diagram` instead of `Player`, `DiagramOptions` instead of `PlayerOptions`, `MarkdyDiagram` instead of `MarkdyPlayer`, and `SYSTEM_NODE_TYPES` instead of `SYSTEM_ACTOR_TYPES`.

### Removed
- **Legacy compatibility exports** — Removed `SYSTEM_ACTOR_TYPES` from `@markdy/stdlib-systems` and removed custom parser recognizers for old syntax; statements outside the diagram grammar now fail through the strict parser path.
- **Pre-0.8 cartoon docs** — Deleted the historical actor/figure/timeline material (`.github/AI_Instructions.md`, `PLAN.md`, `RESEARCH.md`, `docs/ANIMATION_SYSTEMS_ROADMAP.md`) and rewrote the stale renderer-internals, docs-page, and language-server copy that still described sprites, figures, and face-swaps.

## [0.8.3] — 2026-08-05

### Added
- **Paper-first renderer themes** — Added polished paper, blueprint, and graphite theme families alongside the existing dark theme, with upgraded node cards, role-aware icons, softer shadows, cleaner edge labels, and image/logo support for richer architecture scenes.
- **CI/CD delivery showcase** — Added a curated paper-theme pipeline example that demonstrates grouped reveals, request/dependency/event edges, focus cues, and production-style delivery storytelling.

### Changed
- **Paper is now the default theme** — New scenes, fallback theme resolution, homepage examples, Learn MarkdyScript tutorials, public prompts, docs, and article snippets now lead with the light `paper` theme instead of `midnight`.
- **Homepage playground uses more of the stage** — The embedded scene preview now fills the available width and keeps a tighter landscape frame to reduce wasted blank space.
- **Canvas auto-layout breathing room** — Reduced conservative safe margins and title band reservation so generated diagrams have more usable space and fewer cramped node boxes.

### Fixed
- **Node text readability** — Simplified node labels, removed redundant type copy, and tightened wrapping so longer system names fit better without cheap-looking borders or cramped icons.

## [0.8.2] — 2026-08-04

### Added
- **Playback controls for embedded previews** — Added playback-rate support across the DOM renderer, Astro, and MDX integrations, plus YouTube-style speed buttons in the homepage playground.
- **Semantic node cards** — Replaced visible node-kind text with compact, role-aware SVG icons while preserving semantic metadata, accessible labels, and role coloring.
- **Scene-boundary progress control** — Added `sceneBoundaryProgress` as the preferred option for hiding or showing the rainbow scene-boundary progress indicator.

### Changed
- **Showcase readability** — Rebalanced curated showcase scenes with cleaner spacing, smaller default node cards, and simpler source ids that render readable labels automatically.
- **MarkdyScript onboarding** — Reworked the homepage learning path into progressive how-to tutorials that build from the smallest scene shell to a production architecture explainer.
- **Scene-first documentation** — Updated the landing page, README, and getting-started guide so `.markdy` files and CLI validation are the primary authoring path, with `createPlayer` positioned as a custom embed API.

### Fixed
- **Technical label casing** — Improved generated labels for ids such as `ApiGateway`, `UrlMappingDb`, `CdnEdge`, `kubectl`, and `etcd` so examples can avoid redundant quoted labels.

## [0.8.1] — 2026-08-03

### Fixed
- **Flow-label overlap (`@markdy/renderer-dom`)** — Parallel edges between the same node pair now separate into lanes, and edge labels are placed to avoid node boxes and already-placed labels (with a halo for legibility), so dense diagrams stay readable.
- **Playground editor initialization** — Fixed a missing editor-theme import that left the homepage playground blank (`baseTheme is not defined`).

### Changed
- Refreshed package descriptions/keywords and site metadata for the diagram-native positioning (animated architecture & system diagrams), and added a `/blog/` article cluster for discoverability.

## [0.8.0] — 2026-08-03

### Changed
- **MarkdyScript 0.8 — diagram-native redesign (breaking)** — Replaced actor/timestamp syntax with nodes, beats, flow operators (`->`, `<-`, `~>`, `--`), groups, patterns, and semantic themes (`midnight`, `paper`). Auto-layout, edge routing, and beat scheduling are built in. Figure/story/preset syntax removed.

### Fixed
- **Flow-edge labels** — Inline labels on flow targets (`A -> B "label"`) were folded into the target node id, producing a phantom node so the renderer silently dropped every labeled edge. Labels are now parsed correctly and node ids stay clean.
- **`markdy fmt` round-trips** — Formatting is now idempotent for response (`<-`) edges (previously the arrow direction flipped on each pass) and no longer leaks internal `__pos_` keys when formatting positional `use` calls.
- **Edge routing** — Flow edges now route orthogonally around other nodes instead of drawing straight through them, and a pulse travels along the edge as it reveals.
- **Language server** — Removed duplicate diagnostics reported for a single parse error.
- Completed the 0.8 migration cleanup: dropped dead figure/actor renderer modules, rebuilt the diagram-native geometry helpers, and updated `@markdy/stdlib-systems` and the Astro starter to the new vocabulary.
- Migrated all demos, examples, and docs to 0.8 diagram syntax: replaced the old numbered examples/presets with fresh node/flow/beat/pattern examples (now covered by `verify:examples`), rewrote `AGENT.md` and `TUTORIAL.md`, refreshed every package README, and rebuilt the homepage "Learn" cards (all playground snippets are valid 0.8). Historical planning docs are annotated as pre-0.8.


## [0.7.29] — 2026-08-02

### Fixed
- **Flow-edge labels no longer overlap** — Edges now appear at their scheduled time and persist, assembling the diagram instead of showing every label from the first frame. Labels are placed with collision avoidance so they never sit on top of nodes, the title caption, or one another, and the traveling dot fades on arrival to leave a clean line and arrowhead.

### Changed
- **Learn MarkdyScript rebuilt around architecture diagrams** — The step-by-step guide now teaches the real production recipe (systems nodes, grouped reveals, chaptered `request`/`response`/`emit` flows, polish, and camera direction) with practical, runnable examples instead of one-off story scenes.

## [0.7.28] — 2026-08-02

### Added
- **Actor groups** — Added `group <name> = actorA, actorB` declarations so one event can target multiple actors, with `stagger=N` support for cascaded fan-out timing.
- **Production architecture gallery** — Replaced the curated playground set with five complete system-design diagrams: URL Shortener, Twitter Timeline Service, YouTube Processing Pipeline, OAuth/OIDC Login Flow, and Kubernetes Cluster Architecture.

### Changed
- **Generic visual primitives** — Replaced story-specific showcase surface actors with reusable primitives and friendly aliases (`surface`, `terminal`, `stat`, `matrix`, `track`, `dot`, `chips`, and `glyph`) so advanced scenes can be composed for any scenario instead of relying on hardcoded examples.
- **Technical diagram vocabulary** — Expanded the systems DSL with broad software-engineering node families for architecture, cloud, frontend/backend, data, messaging, Kubernetes, Docker, CI/CD, auth, observability, state machines, flowcharts, distributed systems, and programming concepts.
- **Reference & prompt accuracy** — Documented the full action surface (premium effects, system flow edges, extended easings) and systems vocabulary across `docs/AGENT.md`, the syntax reference, and the generated AI prompt, and derived `system-prompt.json` from the canonical `@markdy/core` vocabulary so the docs, prompt, and engine can no longer drift.
- **Legacy showcase compatibility** — Preserved the earlier bespoke showcase actor names as non-advertised compatibility aliases that render through the generic primitive layer.

## [0.7.27] — 2026-08-02

### Added
- **Premium playground showcases** — Replaced the simple homepage playground set with polished Cyber Parking, ASCII Parking Garage, Parking Game Loop, and UTF-8 Byte Visualizer scenes that demonstrate complex HTML/CSS surfaces, animated HUDs, terminal views, game-style motion, and byte-level education flows.
- **Showcase surface actors** — Added an initial bespoke showcase-surface experiment for detailed dashboard, terminal, game, and byte-visualization scenes.

### Changed
- **Renderer safe framing** — Added an automatic safe-frame actor layer so large or animated scene content is scaled and translated back inside the viewport instead of being clipped.
- **Flow routing accuracy** — Improved system connection geometry with scale-aware actor bounds, better route scoring, scene clamping, and lane-aware label placement to keep dense diagrams readable.

## [0.7.26] — 2026-07-31

### Changed
- **Homepage learning polish** — Refined the Learn MarkdyScript section and homepage layout copy for clearer onboarding before the playground/gallery refresh.

## [0.7.25] — 2026-07-31

### Changed
- **Natural default easing** — `enter` and `fade_in` now default to `out` easing, while `exit` and `fade_out` default to `in` easing when no explicit `ease=` is provided, making bare entrance and exit animations feel less mechanical.
- **Syntax docs clarified** — Documented the action-specific easing defaults while preserving `linear` as the default for other actions and explicit `ease=` overrides.

## [0.7.24] — 2026-07-30

### Fixed
- **Website favicon fallback** — Added a legacy `/favicon.ico` route so browser favicon probes resolve to the shipped site icon instead of returning a 404.

## [0.7.23] — 2026-07-30

### Added
- **Website SEO foundation** — Expanded site-wide metadata, Open Graph/Twitter previews, structured data, crawler hints, `llms.txt`, a web manifest, and a square site icon so search engines, social previews, and AI tools can better understand Markdy.
- **Documentation landing page** — Added an indexable `/docs/` page that points developers to the tutorial, syntax reference, AI agent guide, examples, and quickstart install command.
- **Homepage intent content** — Added use-case, FAQ, and promotion sections to answer common animation DSL questions and give visitors clearer paths to GitHub, npm, and AI-agent docs.

### Changed
- **Privacy copy accuracy** — Updated the privacy page to reflect that Markdy.com does not currently run analytics scripts or advertising pixels.

## [0.7.22] — 2026-07-30

### Changed
- **Learn section balance** — Added a final Captions & Camera card to the homepage Learn MarkdyScript guide so the desktop grid no longer ends with an orphan card.
- **Camera syntax onboarding** — Expanded the learning path with runnable examples for anchored captions plus `camera.pan`, `camera.zoom`, and `camera.shake`.

## [0.7.21] — 2026-07-19

### Changed
- **README output preview unified** — Added a single shared output-preview image embed across root, examples, and package READMEs so users can quickly see real Markdy render output.
- **Visual docs simplified** — Replaced prior screenshot-heavy visual-guide sections with clearer text-based package-position maps in package docs.
- **Website visual cleanup** — Removed the homepage image-card visual guide section and deleted the older generated showcase image assets.

## [0.7.20] — 2026-07-19

### Changed
- **Documentation visuals optimized to WebP** — Converted the newly added Markdy visual guide and Love Story result assets from PNG to WebP for smaller image payloads.
- **Cross-package image links refreshed** — Updated homepage and package README visual embeds to reference the new `.webp` assets consistently.
- **Website showcase alignment** — Kept the homepage visual guide cards in sync with package-level README visuals for clearer ecosystem storytelling.

## [0.7.19] — 2026-07-19

### Changed
- **Homepage package showcase details** — Added clearer package-level descriptions and practical usage examples on the homepage so new users can understand each package's role faster.
- **Website button accessibility and ergonomics** — Improved button accessibility and interaction behavior in the website layout for better keyboard and screen-reader usability.

## [0.7.18] — 2026-07-19

### Changed
- **Love Story default refresh** — Replaced the older homepage Love Story with the newer chapter-based `Full Story` variant from recent history so the default demo is once again the best version.
- **Homepage example curation** — Reduced the playground picker to a tighter showcase of five stronger demos: Love Story, Feature Tour, Fight Beat, @+ Timing, and Modifiers.
- **Copilot shipping shortcut** — Added repo-level Copilot instructions so short prompts like `ship it` can map to the full commit, PR, merge, release, and tag workflow for this repository.

## [0.7.17] — 2026-07-19

### Added
- **Restored homepage default scene** — Brought back the original Love Story example as a shipped scene file and made it the default playground example again.

### Changed
- **Homepage example curation** — Reduced the homepage example picker to a smaller, stronger set of scenes so the sidebar focuses on the best demos.
- **Preview sizing behavior** — Adjusted the playground preview to scale scenes up while preserving their original aspect ratio, rather than using a crop/zoom style fill.
- **Default preview framing** — Start the Love Story default example from a more meaningful moment so the preview is visually informative on first load.

## [0.7.16] — 2026-07-19

### Changed
- **Homepage layout polish** — Rebalanced the package showcase into a more intentional desktop/tablet layout so the section no longer leaves an awkward orphan card row.
- **Playground UX cleanup** — Improved the homepage playground copy, source-link labeling, preview spacing, and stage scaling so examples fit more comfortably and read more clearly.
- **Mobile landing-page refinement** — Tightened the hero, CTA stack, and usage tabs/code sample on small screens to improve above-the-fold density and readability.

### Fixed
- **Website example loading** — Made homepage example-file loading work consistently in both `astro dev` and `astro build` environments.

## [0.7.15] — 2026-07-19

### Added
- **New package: `@markdy/cli`** — Added a first-party CLI for linting, formatting, explaining, rendering, and local preview/playground workflows.

### Changed
- **Language server publishing** — Scoped the language-server package to `@markdy/language-server` and updated install/docs references accordingly.
- **Release pipeline coverage** — Updated the npm release workflow to build and publish the new CLI package and to publish the scoped language-server package name.
- **Landing page + playground refresh** — Updated the website package showcase and switched the playground example picker to read from the shipped `examples/` corpus with source links.
- **Agent docs refresh** — Updated `docs/AGENT.md` with corrected integration snippets plus CLI and language-server guidance.

### Fixed
- **Workspace lint stability** — Added local workspace path mappings so recursive TypeScript linting no longer depends on prebuilt sibling package artifacts during release validation.

## [0.7.14] — 2026-07-19

### Internal
- **Follow-up release cut** — Published `0.7.14` as a no-feature-change release to keep the release train moving after `0.7.13`.
- **No runtime behavior changes** — Parser, renderer, website, MDX integration, and language-server behavior are unchanged from `0.7.13`.

## [0.7.13] — 2026-07-19

### Added
- **New package: `@markdy/mdx`** — Added a lightweight MDX integration package with a remark plugin and lazy React player for embedding Markdy scenes in MDX content.
- **Shared language server package** — Added the Markdy language server package for editor integrations and LSP-powered diagnostics/completion.

### Fixed
- **MDX prop normalization** — Normalized MDX props for better framework compatibility across downstream MDX runtimes.

### Changed
- **Release automation** — Expanded `release.sh` into a more complete end-to-end release flow covering validation, release PR creation, merge, tagging, and release monitoring.
- **Website analytics cleanup** — Removed the delayed Google Analytics tracking snippet from the website.

## [0.7.12] — 2026-07-18

### Improved
- **System edge routing quality** — Upgraded `request` / `response` / `emit` flow rendering to obstacle-aware orthogonal/elbow routing in `@markdy/renderer-dom`, reducing line overlap with intermediate actors in dense scenes.
- **Dense-scene coverage** — Added renderer tests for 3-actor, 5-actor, and 10-actor system layouts plus fire-and-forget dashed-edge behavior verification.

## [0.7.11] — 2026-07-18

### Added
- **System actor pack foundation** — Introduced optional actor-pack registration in `@markdy/core` via `registerActorPack`, enabling external actor/action vocabularies without adding runtime dependencies to core.
- **New package: `@markdy/stdlib-systems`** — Added first-party systems pack with actor types `service`, `db`, `queue`, `client` and flow actions `request`, `response`, `emit`.
- **Flow rendering baseline** — Added DOM renderer support for system actor cards and animated request/response/emit flow edges.

### Improved
- **Parser diagnostics for larger system scenes** — Added non-fatal warnings for actor-count threshold and long actor-label overflow risk.
- **Coverage** — Added parser and renderer tests for systems pack registration and flow-action handling.

### Internal
- Added `@markdy/stdlib-systems` to workspace build/test/lint flow and release publishing pipeline.

## [0.7.10] — 2026-07-18

### Internal
- **Repository metadata normalization** — Standardized today's commit authorship metadata on active refs to a single committer identity for maintainership consistency.
- **No runtime behavior changes** — Parser, renderer, and Astro runtime behavior are unchanged from `0.7.9`.

## [0.7.9] — 2026-07-18

### Fixed
- **Robust string escaping in parser** — Hardened `@markdy/core` parsing for quoted values so scripts embedded in Markdown/MDX/JS strings are less error-prone:
  - supports both single-quoted and double-quoted string literals
  - correctly handles escaped quotes (`\"`, `\'`) while parsing comments and comma-delimited params
  - supports common escapes (`\\`, `\n`, `\r`, `\t`)
  - preserves unknown escape sequences instead of silently dropping backslashes
- **Regression coverage** — Added parser tests for escaped quotes, commas/hash inside strings, backslash-heavy paths, single-quoted literals, and unknown-escape preservation.

### Docs
- Updated [AGENT.md](docs/AGENT.md) and [SYNTAX.md](docs/SYNTAX.md) to reflect the expanded string-literal and escaping behavior.

## [0.7.8] — 2026-07-18

### Internal
- **Dependency refresh (July 2026)** — Consolidated and applied the open Dependabot updates across the monorepo:
  - `astro` to `^7.1.1` in `website` and `packages/astro` dev dependencies.
  - `@astrojs/sitemap` to `^3.7.3`.
  - `@codemirror/autocomplete` to `^6.20.3`.
  - `wrangler` to `^4.112.0`.
  - `lighthouse` to `^13.4.0`.
  - `tsx` to `^4.23.1` (root and `packages/compat`).
  - `@types/node` to `^25.9.5` in `packages/compat`.
- **CI maintenance** — Updated `actions/checkout` to `v7` in CI and release workflows.
- Regenerated `pnpm-lock.yaml` after dependency updates.

## [0.7.7] — 2026-07-18

### Changed
- **Clearer product positioning** — Updated core messaging across the repository and website to describe Markdy as a **text-to-motion animation DSL** and explicitly clarify that it is not a static diagram generator.
- **Landing page copy refresh** — Updated homepage title, hero, footer tagline, and SEO metadata to reduce Mermaid-style diagram confusion and set expectations earlier.
- **Package discoverability** — Replaced the `mermaid-alternative` keyword with `text-to-motion` in root and `@markdy/core` package metadata.

### Community
- **Discussions path fixed** — Enabled GitHub Discussions and updated issue template guidance to route usage questions to Discussions Q&A.
- **Issue follow-up** — Replied on issue #33 with clarification and the new Discussions link.

### Internal
- **Release template wording** — Updated GitHub release workflow body copy to match the new text-to-motion positioning.

## [0.7.6] — 2026-05-26

### Internal
- **Dependency bundle (May 2026)** — Consolidated 9 stale dependabot PRs into a single bundle (#22) and regenerated the workspace lockfile. No runtime changes to the published packages. Notable bumps: `jsdom` 26.1.0 → 29.1.1 (renderer-dom devDep, 3 major versions, all 14 renderer-dom tests still pass), `vitest` 4.1.4 → 4.1.7, `astro` 6.1.5 → 6.2.1, `@codemirror/view` 6.41.0 → 6.43.0, `@codemirror/search` 6.6.0 → 6.7.0, `@lezer/lr` 1.4.8 → 1.4.10, `wrangler` 4.81.1 → 4.94.0, `lighthouse` 13.1.0 → 13.2.0.
- **CI** — Updated `softprops/action-gh-release` from v2 to v3 in the release workflow (#8).

## [0.7.5] — 2026-05-16

### Fixed
- **Rocket Loader autoplay backup trigger** — Added a true belt-and-suspenders rescue path in `@markdy/astro`: an `<img onerror>` inline event handler that re-injects every type-mangled module script as a fresh `type="module"` script with `data-cfasync="false"`. Inline event handlers are never rewritten by Rocket Loader, so this still fires when the primary `<script data-cfasync="false">` rescue gets rewritten and never executes. The handler is intentionally minimal — it only handles the common case (A) where Rocket Loader mangles `type="module"` — but that is enough to bootstrap Markdy hydration even when Cloudflare ignores the cfasync opt-out for the inline rescue script. Fixes the autoplay regression on heavily-Rocket-Loader-processed pages such as `/vi/five-days-five-years-apple-m5-kernel-exploit/`.

### Internal
- Inline rescue script now builds the comment- and script-tag-closing regex patterns from string parts using `\x3c`/`\x3e` escapes, so the literal HTML tokens `<!--`, `-->`, and `</script>` no longer appear in the source. This prevents Astro's JSX parser and the HTML parser from misinterpreting the regex literals.

## [0.7.4] — 2026-05-16

### Fixed
- **Cloudflare Rocket Loader autoplay** — The `@markdy/astro` rescue script now opts out of Rocket Loader via `data-cfasync="false"` and re-injects rescued module scripts with the same opt-out. This keeps Markdy hydration executable on Rocket Loader pages where inline rescue scripts were being rewritten to a custom `*-text/javascript` type, fixing autoplay on Vietnamese article pages such as `/vi/five-days-five-years-apple-m5-kernel-exploit/`.

## [0.7.3] — 2026-05-04

### Fixed
- **Rocket Loader commented-out scripts** — Cloudflare Rocket Loader sometimes wraps `<script type="module" src="...">` in an HTML comment (`<!--<script ...></script>-->`) instead of just mangling the `type` attribute. The existing rescue logic only queried the live DOM for `script[type$="-module"][src]`, which is invisible when the tag is inside a comment. The rescue script in `@markdy/astro` now also parses `document.documentElement.innerHTML` as a raw string to find and re-inject commented-out module scripts, fixing both autoplay and click-to-play on sites with Rocket Loader enabled.

## [0.7.2] — 2026-05-04

### Fixed
- **Play button support** — Explicitly clicking the `▶ markdy` placeholder in `@markdy/astro` will now force the animation to play, overriding an `autoplay=false` dataset value.
- **Interactive viewport** — Added a click listener to the `viewport` in `@markdy/renderer-dom` to let users easily toggle play/pause on the animation. If the animation has already ended, clicking it will seamlessly restart it from the beginning.

## [0.7.1] — 2026-05-04

### Fixed
- **Click-to-play placeholder** — The `▶ markdy` SSR placeholder in `@markdy/astro` is now clickable. Clicking it immediately hydrates and starts the animation without waiting for the `IntersectionObserver` callback. `cursor: pointer` is also set on the placeholder to signal interactivity.
- **Autoplay on first navigation** — Autoplay no longer requires a full page refresh (F5) when arriving from an external link. `IntersectionObserver` threshold lowered from `1.0` to `0.25`, and `initAll()` now proactively hydrates any `.markdy-root` element that is already inside the viewport at page-load time via `getBoundingClientRect()`, bypassing the observer entirely for those elements.

## [0.7.0] — 2026-04-20

### Added
- **Chapters** (`scene "title" { ... }`) — Support for named blocks of events on a unified timeline.
- **Relative Timing Shorthand** (`@+N:`) — Introduced `@+0.3:` to specify offsets relative to the end of the previous event.
- **Camera Dynamics** — Added `camera` primitives like `camera.pan()`, `camera.zoom()`, and `camera.shake()` for cinematic control.
- **Caption Actor** — Added `caption` actor type with `at top/bottom` positioning keywords.
- **Unified Modifiers** — New comma-separated modifier syntax: `with scale=1.5, rotate=45`.
- **Mandatory Actions** — Added `!action()` prefix for "must-understand" actions that error on older parsers.
- **Exit Action** — Added `exit` action to complement `enter`, sliding actors off-screen.
- **Presets & Expansion** — Support for `preset <name>` expansion at parse-time.

### Improved
- **Parser Robustness** — Added soft-warnings for unknown tokens instead of hard errors.
- **Type Checking** — Initial parse-time type checking for figure-specific actions (`jump`, `wave`, `pose`, etc.).
- **Documentation** — Updated `PLAN.md` and `RESEARCH.md` for v2 foundation.

## [0.6.0] — 2026-04-18

### Added
- **Expressive Character Actions** — Introduced high-level gesture and movement actions for `figure` actors in `@markdy/renderer-dom`. These simplify animation logic by replacing complex part rotation chains:
    - `jump(height, dur)`: Natural jumping motion with squash and stretch.
    - `bounce(intensity, count, dur)`: Diminishing vertical bounce effect.
    - `wave(side, dur)`: Context-aware waving gesture (oscillates specified arm).
    - `nod(dur)`: Intuitive head-nodding gesture.
    - `pose({ arms, legs, ... }, dur)`: Set multiple body part rotations simultaneously in a single command.
- **Layering Support** — Added `z` modifier to actors, allowing explicit control over rendering order (z-index) within a scene.
- **Theme-Aware Playground** — The website playground now automatically adapts scene background colors when switching between Light and Dark modes.

### Fixed
- **UI Contrast** — Adjusted `text-muted` color variables on the website for improved accessibility and readability in both themes.
- Updated documentation and playground examples to showcase new gestures and layering capabilities.

## [0.5.8] — 2026-04-12


### Fixed
- **Backslash-escaped variable interpolation** — `\${varname}` (the form produced by `String.raw` template literals in MDX) is now correctly resolved by the parser. Previously, only `${varname}` was matched, causing scenes embedded in MDX via `<Markdy code={String.raw\`...\`} />` to silently fail when using `var`, `def`, or `seq` features. The fix applies to all interpolation paths: var declarations, actor args/positions, event params, scene properties, def body templates, and seq body params.
- Added 10 new regression tests covering backslash-escaped vars across every parser code path.

## [0.5.7] — 2026-04-12

### Fixed
- **Dark mode text contrast** — `text` actors and speech bubbles no longer inherit the page's dark-mode body color when rendered inside a light-background scene.
- Speech bubbles now explicitly set `color: "#222"` so text is always readable against the white bubble background regardless of OS/browser theme.
- Added `bgToTextColor()` helper in `@markdy/renderer-dom`: computes perceived luminance (ITU-R BT.601) from the scene `bg` color and sets a contrasting `color` on the scene root element. `text` actors inherit this automatically — `#1a1a1a` on light scenes, `#f0f0f0` on dark scenes.

## [0.5.6] — 2026-04-12

### Fixed
- Extracted `totalDurationMs` as a single constant in `createPlayer` — eliminates three redundant `(ast.meta.duration ?? 0) * 1000` recalculations per frame in the rAF tick loop.

### Changed
- Release script now also bumps the root `package.json` version alongside package versions.

### Website
- Added `theme-color` meta tags for light (`#fafafa`) and dark (`#0f172a`) color schemes to improve browser chrome theming on mobile.

## [0.5.5] — 2026-04-12

### Fixed
- Version sync and lockfile update across all packages (`@markdy/core`, `@markdy/renderer-dom`, `@markdy/astro`).

## [0.5.4] — 2026-04-12

### Added
- `progressBar` option (`boolean`, default `true`) — renders a rainbow `conic-gradient` border that traces top→right→bottom→left as playback progresses.
- `copyright` option (`boolean`, default `true`) — renders a small "Powered by Markdy" link below the animation viewport.

### Fixed
- Compute the progress bar start angle from the scene aspect ratio so it visually starts at the top-left corner for non-square viewports.
- Place the copyright badge outside the scene container so it is not clipped by `overflow:hidden`.

### Docs
- Updated API tables and integration examples in README and package READMEs to document `copyright`, `progressBar`, and `loop`.

## [0.5.3] — 2026-04-12

### Added
- `copyright` option (`boolean`, default `true`) — renders a small "Powered by Markdy" link below the animation viewport, linking to markdy.com.
- `progressBar` option (`boolean`, default `true`) — renders a rainbow `conic-gradient` border that traces top→right→bottom→left as playback progresses.
- Both options are available in `createPlayer()` (`@markdy/renderer-dom`) and the `<Markdy />` Astro component.

### Fixed
- Copyright badge is now placed outside the container element to avoid `overflow:hidden` clipping.
- Rainbow progress bar starts from the top-left corner (315°).

### Docs
- Updated API tables in root README, `@markdy/renderer-dom` README, and `@markdy/astro` README to document `copyright`, `progressBar`, and `loop` options.

## [0.5.0] — 2026-04-11

### Changed
- Bumped package versions to 0.5.0

## [0.3.0] — 2026-04-11

### Added
- Automated release script (`scripts/release.sh`) — bumps versions across all packages, commits, tags, and pushes in a single command.
- Release workflow documentation in [CONTRIBUTING.md](CONTRIBUTING.md).

### Changed
- Updated `README.md` with `pnpm run release <version>` in the Scripts table.

### Improved
- Inlined CSS stylesheets and optimised Google Fonts loading on the website for better Lighthouse performance scores.

## [0.2.0] — 2026-04-11

### Changed
- Bump `actions/checkout`, `actions/setup-node`, and `pnpm/action-setup` from v4 to v6.
- Remove leftover `packages: write` permission from release workflow (GitHub Packages support was removed in v0.1.3).

### Fixed
- Add missing `LICENSE` files to each published package directory (required by `package.json` `files` field).
- Remove dev-only scratch scripts (`run-preview.js`, `test-parse.js`) from the repository.
- Fix `cd markdy` → `cd markdy-com` in README Development section.

## [0.1.3] — 2026-04-11

### Fixed
- Remove GitHub Packages publishing steps from release workflow until a `markdy` GitHub org is created. npm and GitHub Releases remain active.
- Clean up release workflow — remove orphaned GitHub Packages job configuration.

## [0.1.2] — 2026-04-11

### Added
- GitHub Packages publishing alongside npm in the release workflow (later reverted in v0.1.3).

## [0.1.1] — 2026-04-11

### Fixed
- CI and Release workflows now use Node.js 22 (required by Astro 6).
- Release workflow builds only publishable packages (not website) to reduce build time.

## [0.1.0] — 2026-04-11

### Added
- Core AST parser with support for `scene`, `actor`, and timeline animations (`@markdy/core`).
- Browser-native Web Animations API (WAAPI) DOM renderer with timeline scrubbing (`@markdy/renderer-dom`).
- Official framework-agnostic Astro component wrapper (`@markdy/astro`).
- Out-of-the-box support for `emoji` powered articulated stick figures.
- Initial interactive documentation and playground website (`markdy.com`).
- High-performance CodeMirror 6 editor integration for the playground.
- StackBlitz `astro-starter` boilerplate for zero-friction user testing.

### Optimized
- Microscopic bundle size achieving ~30kb total parsing + rendering cost.
- Lazy-loaded Google Analytics and icon assets to hit 100/100 Lighthouse metrics.
- Added comprehensive `sitemap.xml` automation and `JSON-LD` structured data.
- SEO-injected rich metadata targeting GSAP and Framer Motion alternatives.

### Security & DX
- Established rigorous Contributor Covenant Code of Conduct.
- Added official Enterprise-readiness Security Disclosure policies.
- Automated vulnerability scanning via `dependabot`.
- Professionalized GitHub Issue, Bug Report, and PR workflows.
