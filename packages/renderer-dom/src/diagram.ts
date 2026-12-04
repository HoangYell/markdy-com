/**
 * Markdy diagram runtime — renders a RenderPlan via WAAPI.
 */
import {
  compressMarkdyToUrlHash,
  computeAdaptiveDimensions,
  compilePlan,
  parse,
  parseAndCompile,
  resolvePlayer,
  resolveTheme,
  type BeatRange,
  type DefaultThemesConfig,
  type Diagnostic,
  type PlayerControlsConfig,
  type PlayerProgress,
  type RenderPlan,
  type ThemeTokens,
} from "@markdy/core";
export type { DefaultThemesConfig };
import {
  buildCueAnimations,
  buildStructuralEdgeAnimations,
  createEdgeSceneId,
  updateEdgeLayerTheme,
  type EdgeRuntime,
  type EdgeRuntimeMap,
} from "./edges.js";
import { mountAnnotations } from "./annotations.js";
import { mountConstellationLayer } from "./constellation.js";
import { mountQuadrantLayer } from "./quadrant.js";
import { mountSwimlaneLayer } from "./swimlane.js";
import { mountGanttLayer } from "./gantt.js";
import { mountRadarLayer } from "./radar.js";
import { mountTimelineLayer } from "./timeline.js";
import { mountGroupBoundaries } from "./groups.js";
import { applyDeclaredNodeStyle, createNodeEl, createTitleEl, ensureNodeStyles } from "./nodes.js";
import { mountSequenceLayer, updateSequenceLayerTheme } from "./sequence.js";
import { mountTreeBuses } from "./tree.js";
import { applyThemeToScene, applyThemeVariables, ensureSceneStyles } from "./theme.js";
import { exportDiagramAsVectorSvg, type SvgExportOptions } from "./export/svg-exporter.js";
import { exportDiagramAsPng, type PngExportOptions } from "./export/png-exporter.js";
import { exportDiagramAsGif, type GifDiagramExportOptions } from "./export/gif-exporter.js";

const NORMAL_PLAYBACK_RATE = 4 / 5;
const MIN_VIEWPORT_ZOOM = 0.5;
const MAX_VIEWPORT_ZOOM = 3;
const VIEWPORT_ZOOM_STEP = 0.0015;
const DRAG_CLICK_THRESHOLD_PX = 4;
const BEAT_NAV_EPSILON_S = 0.05;
const MARKDY_PLAYGROUND_URL = "https://markdy.com/playground/";
const MARKDY_HOMEPAGE_URL = "https://markdy.com/";

function encodeCodeForPlaygroundHash(code: string): string {
  return encodeURIComponent(btoa(encodeURIComponent(code)));
}

export interface DiagramOptions {
  container: HTMLElement;
  code: string;
  autoplay?: boolean;
  loop?: boolean;
  copyright?: boolean;
  /**
   * Configurable default themes for light and dark modes when the script theme is auto or undeclared.
   * e.g. { light: "doodle", dark: "nebula" }
   */
  defaultThemes?: DefaultThemesConfig;
  /** Custom default light theme for auto mode (e.g. "doodle", "paper"). */
  defaultLightTheme?: string;
  /** Custom default dark theme for auto mode (e.g. "nebula", "midnight"). */
  defaultDarkTheme?: string;
  /**
   * Maps node `image=`/`logo=` values to resolved URLs. Lets a host (Astro,
   * MDX) remap DSL asset references to CDN/data URLs. Values not present here
   * are used verbatim as the image `src`.
   */
  assets?: Record<string, string>;
  /** @deprecated Prefer sceneBoundaryProgress. */
  progressBar?: boolean | string;
  /** Show rainbow progress around scene boundary, or specify a custom color/gradient. Defaults to true. */
  sceneBoundaryProgress?: boolean | string;
  /** Custom progress bar color or gradient. Defaults to rainbow. */
  progressColor?: string;
  /** @deprecated Prefer progressColor. */
  progressBarColor?: string;
  /** Playback speed multiplier. Defaults to 1, where 1 is Markdy's normal pace. */
  playbackRate?: number;
  /** Host interaction override. `true` enables default gestures; `false` suppresses script interaction. */
  interactiveViewport?: boolean;
  /** Host click-to-play override. `false` disables toggling playback on viewport click. */
  clickToPlay?: boolean;
  /** Base URL for the Share control. Defaults to the Markdy playground. */
  shareUrl?: string;
  /**
   * Show floating Studio playground link button at top-right corner.
   * Defaults to true when undefined. Set to false to disable.
   */
  studioLink?: boolean;
  /** Host controls override. `true` enables the legacy default set; `false` suppresses script controls; or pass a granular controls configuration object. */
  controls?: boolean | (PlayerControlsConfig & { playback?: boolean });
  onWarning?: (warning: Diagnostic) => void;
  onTimeUpdate?: (seconds: number, durationSeconds: number) => void;
  onPlayStateChange?: (playing: boolean) => void;
  onEnded?: () => void;
  /**
  * Adapts orientation to the available container width.
  * "auto" (default) respects explicit script directions; true also adapts explicit directions.
  * false keeps the script layout fixed. Reverse flow (RL/BT) is preserved.
   */
  responsiveLayout?: boolean | "auto";
  /**
   * Auto-scaling mode for diagram framing:
    * - "auto" (default): Fits the host, with scrolling when shrinking would compromise readability.
    * - "width": Scales to the container width.
   * - "contain": Scales to fit both width and height within container bounds.
   */
    fitMode?: "auto" | "width" | "contain";
    /** Minimum scale in auto mode, before scrolling is used. Defaults to 0.9; 0 disables the floor. */
    minReadableScale?: number;
  /**
   * Target container width fill fraction (0.90 - 1.0) when fitMode is "width".
   * Defaults to 0.96 (clean edge-to-edge framing with comfortable 2% safe margins).
   */
  targetWidthRatio?: number;
  /**
   * Custom safe clearance padding in px around diagram elements.
   * Defaults to 28px for grouped diagrams and 22px for ungrouped diagrams.
   */
  contentPadding?: number;
  /**
   * Initial fit-all-in-view state. Defaults to true when undeclared.
   * If false, starts in unconstrained mode.
   */
  defaultFit?: boolean;
  /** Alias for defaultFit. */
  fit?: boolean;
  /**
   * Initial interact state (pinch, zoom, and drag). Defaults to false when undeclared.
   */
  defaultInteract?: boolean;
  /** Alias for defaultInteract. */
  interact?: boolean;
  /**
   * Optional custom fullscreen toggle handler.
   * When provided, the footer fullscreen control delegates toggling to this callback.
   */
  onFullscreen?: (isFull: boolean) => void;
}

export interface Diagram {
  play(): void;
  pause(): void;
  seek(seconds: number): void;
  setPlaybackRate(rate: number): void;
  playbackRate(): number;
  currentTime(): number;
  duration(): number;
  isPlaying(): boolean;
  beats(): BeatRange[];
  seekToBeat(name: string): void;
  nextBeat(): void;
  prevBeat(): void;
  setTheme(theme: string | ThemeTokens): void;
  exportSvg(options?: SvgExportOptions): string;
  exportPng(options?: PngExportOptions): Promise<Blob>;
  exportGif(options?: GifDiagramExportOptions): Promise<Blob>;
  resize(): void;
  resetView(): void;
  toggleInteract(active?: boolean): void;
  isInteractActive(): boolean;
  toggleFitView(): void;
  isFitActive(): boolean;
  syncFullscreen(isFull?: boolean): void;
  destroy(): void;
}

export function createBeatCaptionLayer(doc: Document, beats: BeatRange[]): HTMLElement {
  const layer = doc.createElement("div");
  layer.className = "markdy-beat-caption-layer";
  for (const beat of beats) {
    if (!beat.label) continue;
    const caption = doc.createElement("div");
    caption.className = "markdy-beat-caption";
    caption.textContent = beat.label;
    caption.dataset.beat = beat.name;
    layer.appendChild(caption);
  }
  return layer;
}

function buildBeatCaptionAnimations(beats: BeatRange[], layer: HTMLElement): Animation[] {
  const anims: Animation[] = [];
  const captions = Array.from(layer.querySelectorAll<HTMLElement>(".markdy-beat-caption"));
  for (const beat of beats) {
    if (!beat.label) continue;
    const caption = captions.find((item) => item.dataset.beat === beat.name);
    if (!caption) continue;
    const startMs = beat.start * 1000;
    const durMs = Math.max((beat.end - beat.start) * 1000, 650);
    anims.push(
      caption.animate(
        [
          { opacity: 0, transform: "translateY(8px)" },
          { opacity: 1, transform: "translateY(0)", offset: 0.16 },
          { opacity: 1, transform: "translateY(0)", offset: 0.82 },
          { opacity: 0, transform: "translateY(-4px)" },
        ],
        { duration: durMs, delay: startMs, fill: "forwards", easing: "ease-out" },
      ),
    );
  }
  return anims;
}

function isDarkBgColor(colorStr: string): boolean | null {
  if (!colorStr || colorStr === "transparent" || colorStr === "rgba(0, 0, 0, 0)") return null;
  const match = colorStr.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
  if (match) {
    const r = parseInt(match[1], 10);
    const g = parseInt(match[2], 10);
    const b = parseInt(match[3], 10);
    const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return luma < 128;
  }
  const oklMatch = colorStr.match(/ok(?:lch|lab)\(\s*([\d.]+)(%?)/i);
  if (oklMatch) {
    let l = parseFloat(oklMatch[1]);
    if (oklMatch[2] === "%") l /= 100;
    return l < 0.5;
  }
  return null;
}

function checkElementTheme(
  el: HTMLElement,
  lightTheme = "paper",
  darkTheme = "nebula",
): string | null {
  const themeAttr =
    el.getAttribute("data-theme") ||
    el.dataset.theme ||
    el.getAttribute("data-mode") ||
    el.getAttribute("data-bs-theme") ||
    el.getAttribute("data-color-mode") ||
    el.getAttribute("data-color-scheme");

  if (themeAttr) {
    const lower = themeAttr.toLowerCase();
    if (lower.includes("dark")) return darkTheme;
    if (lower.includes("light")) return lightTheme;
  }

  if (el.classList) {
    const darkClasses = ["dark", "dark-mode", "dark-theme", "theme-dark", "vscode-dark"];
    for (const c of darkClasses) {
      if (el.classList.contains(c)) return darkTheme;
    }
    const lightClasses = ["light", "light-mode", "light-theme", "theme-light", "vscode-light"];
    for (const c of lightClasses) {
      if (el.classList.contains(c)) return lightTheme;
    }
  } else {
    const cls = el.className;
    if (typeof cls === "string" && cls.length > 0) {
      if (/(?:^|\s)(dark|dark-mode|dark-theme|theme-dark|vscode-dark)(?:\s|$)/i.test(cls)) return darkTheme;
      if (/(?:^|\s)(light|light-mode|light-theme|theme-light|vscode-light)(?:\s|$)/i.test(cls)) return lightTheme;
    }
  }

  return null;
}

/**
 * Resolves default light and dark themes from diagram options, container data attributes,
 * document-level attributes, global window defaults, or fallback to "paper" and "nebula".
 */
export function resolveDefaultThemes(
  container?: HTMLElement,
  customDefaults?: DefaultThemesConfig,
): { light: string; dark: string } {
  let globalLight: string | undefined;
  let globalDark: string | undefined;

  if (typeof window !== "undefined") {
    const win = window as any;
    if (win.__MARKDY_DEFAULT_THEMES__) {
      if (typeof win.__MARKDY_DEFAULT_THEMES__.light === "string") {
        globalLight = win.__MARKDY_DEFAULT_THEMES__.light;
      }
      if (typeof win.__MARKDY_DEFAULT_THEMES__.dark === "string") {
        globalDark = win.__MARKDY_DEFAULT_THEMES__.dark;
      }
    }
    if (!globalLight && typeof win.__MARKDY_DEFAULT_LIGHT_THEME__ === "string") {
      globalLight = win.__MARKDY_DEFAULT_LIGHT_THEME__;
    }
    if (!globalDark && typeof win.__MARKDY_DEFAULT_DARK_THEME__ === "string") {
      globalDark = win.__MARKDY_DEFAULT_DARK_THEME__;
    }
  }

  let docLight: string | undefined;
  let docDark: string | undefined;
  if (typeof document !== "undefined" && document.documentElement) {
    docLight =
      document.documentElement.getAttribute("data-markdy-theme-light") ||
      document.documentElement.dataset?.markdyThemeLight ||
      undefined;
    docDark =
      document.documentElement.getAttribute("data-markdy-theme-dark") ||
      document.documentElement.dataset?.markdyThemeDark ||
      undefined;
  }

  let containerLight: string | undefined;
  let containerDark: string | undefined;
  if (container) {
    containerLight =
      container.getAttribute("data-markdy-theme-light") ||
      container.dataset?.markdyThemeLight ||
      undefined;
    containerDark =
      container.getAttribute("data-markdy-theme-dark") ||
      container.dataset?.markdyThemeDark ||
      undefined;
  }

  const light =
    customDefaults?.light ||
    containerLight ||
    docLight ||
    globalLight ||
    "paper";

  const dark =
    customDefaults?.dark ||
    containerDark ||
    docDark ||
    globalDark ||
    "nebula";

  return { light, dark };
}

/**
 * Detects the host environment's theme mode (dark vs light).
 * Universal support for Tailwind, Next.js, Starlight, Docusaurus, Bootstrap 5.3,
 * GitHub Markdown, VS Code webviews, computed background lightness, and OS color schemes.
 * Default light mode is "paper", default dark mode is "nebula" (or configurable via defaults / DOM / global window).
 */
export function detectHostTheme(
  container?: HTMLElement,
  defaults?: DefaultThemesConfig,
): string {
  const resolvedDefaults = resolveDefaultThemes(container, defaults);
  const lightTheme = resolvedDefaults.light;
  const darkTheme = resolvedDefaults.dark;

  if (typeof document === "undefined") return darkTheme;

  let current: HTMLElement | null = container ?? null;
  while (current) {
    const check = checkElementTheme(current, lightTheme, darkTheme);
    if (check) return check;
    current = current.parentElement;
  }

  const docRoot = document.documentElement;
  const rootCheck = checkElementTheme(docRoot, lightTheme, darkTheme);
  if (rootCheck) return rootCheck;

  if (document.body) {
    const bodyCheck = checkElementTheme(document.body, lightTheme, darkTheme);
    if (bodyCheck) return bodyCheck;
  }

  if (typeof window !== "undefined" && typeof window.getComputedStyle === "function") {
    let bgEl: HTMLElement | null = (container ? container.parentElement : null) ?? document.body ?? null;
    while (bgEl) {
      try {
        const bg = window.getComputedStyle(bgEl).backgroundColor;
        const isDark = isDarkBgColor(bg);
        if (isDark === true) return darkTheme;
        if (isDark === false) return lightTheme;
      } catch {}
      bgEl = bgEl.parentElement;
    }
  }

  if (typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches) {
    return darkTheme;
  }

  return lightTheme;
}

const CANVAS_WIDE_ARCHETYPES = new Set([
  "quadrant",
  "swimlane",
  "timeline",
  "radar",
  "constellation",
  "gantt",
]);

export function computeDiagramContentBounds(
  plan: RenderPlan,
  options?: { tight?: boolean; padding?: number; routedEdges?: Iterable<Pick<EdgeRuntime, "points" | "labelRect">> },
): {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
} {
  if (options?.routedEdges) {
    const bounds = computeDiagramContentBounds(plan, { tight: options.tight, padding: options.padding });
    const padding = options.padding ?? (options.tight === false ? 36 : plan.groupBoundaries?.length ? 28 : 22);
    for (const edge of options.routedEdges) {
      for (const point of edge.points) {
        bounds.minX = Math.min(bounds.minX, point.x - padding);
        bounds.minY = Math.min(bounds.minY, point.y - padding);
        bounds.maxX = Math.max(bounds.maxX, point.x + padding);
        bounds.maxY = Math.max(bounds.maxY, point.y + padding);
      }
      if (edge.labelRect) {
        bounds.minX = Math.min(bounds.minX, edge.labelRect.x1 - padding);
        bounds.minY = Math.min(bounds.minY, edge.labelRect.y1 - padding);
        bounds.maxX = Math.max(bounds.maxX, edge.labelRect.x2 + padding);
        bounds.maxY = Math.max(bounds.maxY, edge.labelRect.y2 + padding);
      }
    }
    bounds.width = bounds.maxX - bounds.minX;
    bounds.height = bounds.maxY - bounds.minY;
    return bounds;
  }
  if (!plan.nodes || plan.nodes.length === 0) {
    return { minX: 0, minY: 0, maxX: plan.meta.width, maxY: plan.meta.height, width: plan.meta.width, height: plan.meta.height };
  }

  // Archetypes with canvas-wide visual structures (axes, tracks, divider lanes, spoke rings, orbital halos)
  // span the full coordinate canvas by architectural design. Cropping their bounds strictly to nodes
  // clips off their boundary tracks, lane lines, and crosshair axes.
  if (CANVAS_WIDE_ARCHETYPES.has(plan.diagramType)) {
    return {
      minX: 0,
      minY: 0,
      maxX: plan.meta.width,
      maxY: plan.meta.height,
      width: plan.meta.width,
      height: plan.meta.height,
    };
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const node of plan.nodes) {
    minX = Math.min(minX, node.x);
    minY = Math.min(minY, node.y);
    maxX = Math.max(maxX, node.x + node.width);
    maxY = Math.max(maxY, node.y + node.height);
  }

  for (const gb of plan.groupBoundaries ?? []) {
    minX = Math.min(minX, gb.x);
    minY = Math.min(minY, gb.y);
    maxX = Math.max(maxX, gb.x + gb.width);
    maxY = Math.max(maxY, gb.y + gb.height);
  }

  for (const bus of plan.treeBuses ?? []) {
    minX = Math.min(minX, bus.parentX, ...(bus.childXs.length ? bus.childXs : [bus.parentX]));
    minY = Math.min(minY, bus.parentY, bus.branchY, bus.childY);
    maxX = Math.max(maxX, bus.parentX, ...(bus.childXs.length ? bus.childXs : [bus.parentX]));
    maxY = Math.max(maxY, bus.parentY, bus.branchY, bus.childY);
  }

  for (const edge of plan.edges ?? []) {
    if (edge.selfLoop) {
      const fromNode = plan.nodes.find((n) => n.id === edge.from);
      if (fromNode) {
        minY = Math.min(minY, fromNode.y - 40);
        maxY = Math.max(maxY, fromNode.y + fromNode.height + 40);
      }
    }
  }

  if (plan.diagramType === "sequence") {
    let maxMsgY = minY;
    for (const msg of plan.sequenceMessages ?? []) {
      maxMsgY = Math.max(maxMsgY, msg.y + 70);
    }
    for (const act of plan.sequenceActivations ?? []) {
      maxMsgY = Math.max(maxMsgY, act.y + act.height + 40);
    }
    maxY = Math.max(maxY, maxMsgY, plan.meta.height - 24);
  }

  const titleText = (plan.title ?? plan.meta?.title ?? "").trim();
  const hasTitle = titleText.length > 0;
  if (hasTitle) {
    minX = Math.min(minX, 0);
    minY = Math.min(minY, 0);
    const titleEstimatedW = Math.min(plan.meta.width, 56 + titleText.length * 17 + 56);
    maxX = Math.max(maxX, titleEstimatedW);
    maxY = Math.max(maxY, 72);
  }

  const hasBeatCaptions = plan.beats && plan.beats.some((b) => b.label && b.label.trim().length > 0);
  if (hasBeatCaptions) {
    maxY = Math.max(maxY, maxY + 36);
  }

  for (const ann of plan.annotations ?? []) {
    const targetNode = plan.nodes.find((n) => n.id === ann.target);
    if (targetNode) {
      minX = Math.min(minX, targetNode.x - 24);
      maxX = Math.max(maxX, targetNode.x + targetNode.width + 24);
      minY = Math.min(minY, targetNode.y - 24);
      maxY = Math.max(maxY, targetNode.y + targetNode.height + 24);
    }
  }

  // Safe Breathing Room Padding:
  // Strip out redundant margins/padding while keeping safe clearance for drop shadows,
  // focus glows, group boundaries, and node badges so nothing is clipped by container borders.
  const defaultPad = (plan.groupBoundaries && plan.groupBoundaries.length > 0) ? 28 : 22;
  const pad = options?.padding ?? (options?.tight === false ? 36 : defaultPad);
  minX -= pad;
  minY -= pad;
  maxX += pad;
  maxY += pad;

  // If bounds start within safe pad distance of canvas 0, anchor cleanly to 0
  if (minX > 0 && minX <= pad) minX = 0;
  if (minY > 0 && minY <= pad) minY = 0;

  // When a scene title is present, lock minX and minY cleanly to 0.
  // The scene title is styled with built-in safe margins (left: 56px, top: 32px),
  // ensuring it is never shifted off-screen to negative space or clipped by container borders.
  if (hasTitle) {
    if (minX === -pad) minX = 0;
    if (minY === -pad) minY = 0;
  }

  const width = Math.max(maxX - minX, 100);
  const height = Math.max(maxY - minY, 80);
  return { minX, minY, maxX, maxY, width, height };
}

export function computeSymmetricContentSpan(
  plan: RenderPlan,
  bounds: { minX: number; maxX: number; width: number },
): {
  symmetricContentW: number;
  symmetricMinX: number;
} {
  const canvasCenterX = plan.meta.width / 2;
  const leftSpan = Math.max(0, canvasCenterX - bounds.minX);
  const rightSpan = Math.max(0, bounds.maxX - canvasCenterX);
  const halfSpanX = Math.max(leftSpan, rightSpan, bounds.width / 2);
  return {
    symmetricContentW: halfSpanX * 2,
    symmetricMinX: canvasCenterX - halfSpanX,
  };
}

export function createDiagram(opts: DiagramOptions): Diagram {
  const {
    container,
    code,
    assets,
    progressBar,
    sceneBoundaryProgress,
    progressColor,
    progressBarColor,
    playbackRate: initialPlaybackRate,
    controls: explicitControls,
    interactiveViewport: explicitInteractiveViewport,
    clickToPlay: explicitClickToPlay,
    shareUrl,
    autoplay: explicitAutoplay,
    loop: explicitLoop,
    copyright: explicitCopyright,
    onWarning = (w) => console.warn(`[markdy] line ${w.line}: ${w.message}`),
    onTimeUpdate,
    onPlayStateChange,
    onEnded,
    onFullscreen,
    responsiveLayout = "auto",
    fitMode = "auto",
    minReadableScale = 0.9,
    targetWidthRatio = 0.96,
    contentPadding,
    defaultFit,
    fit: explicitFitOption,
    defaultInteract,
    interact: explicitInteractOption,
    defaultThemes,
    defaultLightTheme,
    defaultDarkTheme,
  } = opts;

  const initialContainerHeight = container.clientHeight || 0;
  const hasInitialHeightConstraint = initialContainerHeight > 0 && !container.style.aspectRatio;

  function detectContainerOrientation(previous?: "portrait" | "landscape"): "portrait" | "landscape" {
    const width = container.clientWidth || (typeof window === "undefined" ? 1024 : window.innerWidth);
    const currentHeight = container.clientHeight || 0;
    const height = hasInitialHeightConstraint ? (currentHeight > 0 ? currentHeight : initialContainerHeight) : 0;
    const breakpoint = previous === "portrait" ? 672 : previous === "landscape" ? 608 : 640;

    // Genuine Mobile Phone Screen (< 450px):
    // On a genuine mobile phone (iPhone 375-430px, Android 360-412px), horizontal multi-rank
    // diagrams in LR crush into unreadable microscopic scale (< 0.20).
    // Portrait (vertical flow) is always required on mobile phones.
    if (width <= 440) {
      return "portrait";
    }

    // On desktop / tablet (width >= breakpoint):
    // When the container has a constrained, measurable height (e.g. fixed/clamped preview pane, studio, card):
    // A container is portrait only if it is actually taller than it is wide (aspect ratio width / height < 1.0).
    // If the container is square or wider than tall (width >= height), forcing vertical "TB" stacking
    // causes severe vertical overflow and node clipping.
    if (height > 0) {
      const ratio = width / height;
      const ratioBreakpoint = previous === "portrait" ? 1.15 : previous === "landscape" ? 0.88 : 1.0;
      if (ratio >= ratioBreakpoint) {
        return "landscape";
      }
      return "portrait";
    }

    return "landscape";
  }

  const ast = parse(code);
  for (const w of ast.diagnostics) {
    if (w.severity === "warning") onWarning(w);
  }

  // Device orientation & screen adaptation:
  // Mobile / Portrait -> direction: TB / rankdir: TB (Top-to-Bottom data flow)
  // Desktop / Landscape -> direction: LR / rankdir: LR (Left-to-Right data flow)
  const hasExplicitDirection = ast.meta.explicitDirection === true && ast.meta.layoutMode !== "auto";
  const shouldAdaptOrientation =
    ast.meta.layoutMode === "auto" ||
    responsiveLayout === true ||
    (responsiveLayout === "auto" && !hasExplicitDirection);
  const reverseDirection = ast.meta.direction === "RL" || ast.meta.direction === "BT";
  const directionForOrientation = (orientation: "portrait" | "landscape") =>
    orientation === "portrait" ? (reverseDirection ? "BT" : "TB") : (reverseDirection ? "RL" : "LR");
  let activeOrientation: "portrait" | "landscape" = detectContainerOrientation();
  if (shouldAdaptOrientation) {
    ast.meta.direction = directionForOrientation(activeOrientation);
  }

  // Tự động tính toán width & height thích ứng theo direction
  if (!ast.meta.explicitWidth || !ast.meta.explicitHeight) {
    const dims = computeAdaptiveDimensions(ast);
    if (!ast.meta.explicitWidth) ast.meta.width = dims.width;
    if (!ast.meta.explicitHeight) ast.meta.height = dims.height;
  }

  const optionsDefaultLight = defaultThemes?.light ?? defaultLightTheme;
  const optionsDefaultDark = defaultThemes?.dark ?? defaultDarkTheme;
  const explicitDefaults: DefaultThemesConfig = {
    light: ast.meta.defaultThemes?.light ?? optionsDefaultLight,
    dark: ast.meta.defaultThemes?.dark ?? optionsDefaultDark,
  };
  const hasScriptDualThemes = Boolean(ast.meta.defaultThemes?.light || ast.meta.defaultThemes?.dark);
  const hasOptionsDualThemes = Boolean(explicitDefaults.light || explicitDefaults.dark);
  const win = typeof window !== "undefined" ? (window as any) : null;
  const hasGlobalDualThemes = Boolean(
    win &&
    Boolean(win.__MARKDY_DEFAULT_THEMES__?.light || win.__MARKDY_DEFAULT_THEMES__?.dark)
  );
  // If dual themes (light/dark pairing) are configured (via script directive, component props,
  // or window.__MARKDY_DEFAULT_THEMES__), the diagram must dynamically sync with host light/dark mode!
  const hasExplicitTheme = Boolean(
    ast.meta.explicitTheme === true &&
    ast.meta.theme !== "auto" &&
    !hasScriptDualThemes &&
    !hasOptionsDualThemes &&
    !hasGlobalDualThemes
  );
  const initialTheme = hasExplicitTheme ? ast.meta.theme : detectHostTheme(container, explicitDefaults);
  const plan = compilePlan(ast, resolveTheme(initialTheme));

  let hostThemeObserver: MutationObserver | null = null;
  let mediaQueryListener: ((e: MediaQueryListEvent) => void) | null = null;
  let colorSchemeQuery: MediaQueryList | null = null;

  const hostProgress: PlayerProgress | undefined =
    sceneBoundaryProgress === false || (sceneBoundaryProgress === undefined && progressBar === false)
      ? "none"
      : undefined;
  const hostProgressColor =
    progressColor ??
    progressBarColor ??
    (typeof sceneBoundaryProgress === "string" && sceneBoundaryProgress !== "true" && sceneBoundaryProgress !== "false"
      ? sceneBoundaryProgress
      : typeof progressBar === "string" && progressBar !== "true" && progressBar !== "false"
        ? progressBar
        : undefined);

  const player = resolvePlayer(plan.meta.player, {
    autoplay: explicitAutoplay,
    loop: explicitLoop,
    playbackRate: initialPlaybackRate,
    copyright: explicitCopyright,
    controls: explicitControls,
    interactiveViewport: explicitInteractiveViewport,
    clickToPlay: explicitClickToPlay,
    progress: hostProgress,
    progressColor: hostProgressColor,
  });

  const { autoplay, loop } = player.playback;
  const {
    enabled: interactiveViewport,
    zoom: allowZoom,
    pan: allowPan,
    clickToPlay,
    doubleClickToReset,
    keyboard: keyboardShortcuts,
  } = player.interaction;
  const {
    enabled: showControls,
    seek: seekBar,
    speed: speedControls,
    speeds: speedOptions,
    fit: fitViewButton,
    interact: interactButton,
    resetView: resetViewButton,
    fullscreen: fullscreenButton,
    svg: svgButton,
    gif: gifButton,
    share: shareButton,
    code: codeButton,
    theme: themeButton,
  } = player.controls;
  const copyright = player.chrome.badge;
  const progressMode = player.chrome.progress;
  const showProgress = progressMode !== "none";

  let playbackRate = player.playback.rate;

  const rawColor = player.chrome.progressColor;
  const customColor = rawColor && rawColor.trim() !== "rainbow" ? rawColor.trim() : null;
  const DEFAULT_RAINBOW = "#f53d3d 0deg, #f57c3d 60deg, #f5d43d 120deg, #3df57c 180deg, #3db2f5 240deg, #863df5 300deg, #f53d3d 360deg";

  const totalDurationMs = plan.duration * 1000;
  const durationSeconds = plan.duration;

  container.classList.add("markdy-diagram-root");
  (container as any).__markdyCode = code;
  (container as any).__markdyPlan = plan;
  applyThemeVariables(container, plan.theme);
  Object.assign(container.style, {
    position: "relative",
    display: "flex",
    flexDirection: "column",
    boxSizing: "border-box",
    width: "100%",
    background: plan.theme.canvas,
    color: plan.theme.text,
  });
  if (container.style.aspectRatio) container.style.aspectRatio = "unset";

  const initialBounds = computeDiagramContentBounds(plan, contentPadding !== undefined ? { padding: contentPadding } : undefined);
  const { symmetricContentW: initialSymmetricW } = computeSymmetricContentSpan(plan, initialBounds);
  const contentRatio = `${initialSymmetricW} / ${initialBounds.height}`;

  const viewport = document.createElement("div");
  viewport.className = "markdy-viewport";
  applyThemeVariables(viewport, plan.theme);
  Object.assign(viewport.style, {
    position: "relative",
    width: "100%",
    maxWidth: "100%",
    maxHeight: "100%",
    aspectRatio: contentRatio,
    overflow: "hidden",
    boxSizing: "border-box",
    flex: "1 1 auto",
    minHeight: "0",
    background: plan.theme.canvas,
  });
  container.appendChild(viewport);

  let controlsScrubber: HTMLElement | null = null;
  let controlsScrubberTrack: HTMLElement | null = null;
  let controlsScrubberFill: HTMLElement | null = null;
  let controlsScrubberThumb: HTMLElement | null = null;
  let controlsScrubberTooltip: HTMLElement | null = null;
  let controlsRateButtons: HTMLButtonElement[] = [];
  let controlsSeekBar: HTMLInputElement | null = null;
  let controlsInteractButton: HTMLButtonElement | null = null;
  let controlsFitButton: HTMLButtonElement | null = null;
  let closeCodePanel: (() => void) | null = null;

  let progressEl: HTMLElement | null = null;
  if (showProgress) {
    progressEl = document.createElement("div");
    progressEl.className = progressMode === "bar" ? "markdy-progress-bar" : "markdy-boundary-progress";
    Object.assign(progressEl.style, {
      ...(progressMode === "bar"
        ? { position: "absolute", left: "0", right: "0", bottom: "0", height: "3px" }
        : {
            position: "sticky",
            top: "0",
            left: "0",
            width: "100%",
            height: "100%",
            marginRight: "-100%",
            marginBottom: "-100%",
          }),
      zIndex: "9999",
      pointerEvents: "none",
      borderRadius: "inherit",
    });
    viewport.appendChild(progressEl);
  }

  function updateProgressBar(pct: number): void {
    const clamped = Math.max(0, Math.min(1, pct));
    if (controlsScrubberFill) {
      controlsScrubberFill.style.width = `${clamped * 100}%`;
    }
    if (controlsScrubberThumb) {
      controlsScrubberThumb.style.left = `${clamped * 100}%`;
    }
    if (controlsSeekBar) {
      controlsSeekBar.value = String(sceneMs / 1000);
      controlsSeekBar.style.setProperty("--seek-pct", `${clamped * 100}%`);
    }
    if (!progressEl) return;
    if (progressMode === "bar") {
      progressEl.style.background = customColor ?? plan.theme.accent ?? "#2563eb";
      progressEl.style.transformOrigin = "left center";
      progressEl.style.transform = `scaleX(${clamped})`;
      return;
    }
    const deg = clamped * 360;
    const colorStops = customColor
      ? customColor.includes(",")
        ? customColor
        : `${customColor} 0deg, ${customColor}`
      : DEFAULT_RAINBOW;
    const vw = progressEl.clientWidth || viewport.clientWidth || plan.meta.width;
    const vh = progressEl.clientHeight || viewport.clientHeight || plan.meta.height;
    const currentAngle = (Math.atan2(-vw / 2, vh / 2) * 180) / Math.PI;
    const currentAngleNorm = ((currentAngle % 360) + 360) % 360;
    progressEl.style.background = `conic-gradient(from ${currentAngleNorm}deg, ${colorStops} ${deg}deg, transparent ${deg}deg)`;
    progressEl.style.mask = "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)";
    progressEl.style.webkitMask = progressEl.style.mask;
    progressEl.style.maskComposite = "exclude";
    (progressEl.style as unknown as Record<string, string>).webkitMaskComposite = "xor";
    progressEl.style.padding = "1px";
  }

  let footer: HTMLDivElement | null = null;
  function ensureFooter(): HTMLDivElement {
    if (footer) return footer;
    footer = document.createElement("div");
    footer.className = "markdy-footer";
    applyThemeVariables(footer, plan.theme);
    Object.assign(footer.style, {
      position: "static",
      zIndex: "100",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      flexWrap: "nowrap",
      gap: "6px",
      width: "100%",
      boxSizing: "border-box",
      pointerEvents: "auto",
      flexShrink: "0",
      height: "0",
      minHeight: "0",
      padding: "0",
      margin: "0",
      background: "transparent",
      borderTop: "none",
      overflow: "visible",
    });
    for (const eventName of [
      "click",
      "dblclick",
      "pointerdown",
      "pointermove",
      "pointerup",
      "pointercancel",
      "wheel",
      "mousedown",
      "mouseup",
      "touchstart",
      "touchend",
    ]) {
      footer.addEventListener(eventName, (event) => event.stopPropagation());
    }
    container.appendChild(footer);
    return footer;
  }

  let badge: HTMLAnchorElement | null = null;
  if (copyright) {
    badge = document.createElement("a");
    badge.className = "markdy-badge";
    badge.href = MARKDY_HOMEPAGE_URL;
    badge.target = "_blank";
    badge.rel = "noopener noreferrer";
    const badgePrefix = document.createElement("span");
    badgePrefix.className = "markdy-badge-prefix";
    badgePrefix.textContent = "Powered by";
    badge.appendChild(badgePrefix);
    const space = document.createTextNode(" ");
    badge.appendChild(space);
    const badgeBrand = document.createElement("span");
    badgeBrand.className = "markdy-badge-brand";
    badgeBrand.textContent = "Markdy";
    badge.appendChild(badgeBrand);
    ensureFooter().appendChild(badge);
  }

  let studioLink: HTMLAnchorElement | null = null;
  const studioLinkEnabled = opts.studioLink !== false;
  if (studioLinkEnabled) {
    studioLink = document.createElement("a");
    studioLink.className = "markdy-studio-link";
    studioLink.href = `${shareUrl ?? MARKDY_PLAYGROUND_URL}#code=${encodeCodeForPlaygroundHash(code)}`;
    studioLink.target = "_blank";
    studioLink.rel = "noopener noreferrer";
    studioLink.title = "Open in Markdy Studio";
    studioLink.setAttribute("aria-label", "Open in Markdy Studio");
    studioLink.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M10 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-4M14 4h6v6m0-6L10 14"/></svg>`;
    container.appendChild(studioLink);
  }

  ensureSceneStyles(document);
  ensureNodeStyles(document);

  const sceneFrame = document.createElement("div");
  sceneFrame.className = "markdy-scene-frame";
  Object.assign(sceneFrame.style, { position: "absolute", left: "0", top: "0", width: "100%", height: "100%", overflow: "hidden" });
  viewport.appendChild(sceneFrame);

  const scene = document.createElement("div");
  scene.className = "markdy-scene-root";
  Object.assign(scene.style, {
    position: "absolute",
    top: "0",
    left: "0",
    width: `${plan.meta.width}px`,
    height: `${plan.meta.height}px`,
    overflow: "visible",
    userSelect: "none",
    transformOrigin: "0 0",
  });
  applyThemeToScene(scene, plan.theme);
  sceneFrame.appendChild(scene);

  const viewportTransform = document.createElement("div");
  viewportTransform.className = "markdy-viewport-transform";
  Object.assign(viewportTransform.style, {
    position: "absolute",
    inset: "0",
    transformOrigin: "0 0",
    willChange: interactiveViewport ? "transform" : "auto",
  });
  scene.appendChild(viewportTransform);

  const sceneContent = document.createElement("div");
  sceneContent.className = "markdy-scene-content";
  Object.assign(sceneContent.style, { position: "absolute", inset: "0" });
  viewportTransform.appendChild(sceneContent);

  const titleEl = createTitleEl(plan.title);
  sceneContent.appendChild(titleEl);

  const cameraLayer = document.createElement("div");
  cameraLayer.className = "markdy-camera-layer";
  sceneContent.appendChild(cameraLayer);

  const structuralEdgeHost = document.createElement("div");
  structuralEdgeHost.className = "markdy-structural-edge-host";
  Object.assign(structuralEdgeHost.style, {
    position: "absolute",
    inset: "0",
    zIndex: "55",
    pointerEvents: "none",
  });
  cameraLayer.appendChild(structuralEdgeHost);

  const treeLayer = document.createElement("div");
  treeLayer.className = "markdy-tree-layer";
  cameraLayer.appendChild(treeLayer);
  mountTreeBuses(treeLayer, plan.treeBuses, plan.theme);

  const constellationLayer = document.createElement("div");
  constellationLayer.className = "markdy-constellation-layer";
  cameraLayer.appendChild(constellationLayer);
  if (plan.diagramType === "constellation") {
    mountConstellationLayer(
      constellationLayer,
      plan.nodes,
      plan.theme,
      { width: plan.meta.width, height: plan.meta.height },
    );
  } else if (plan.diagramType === "radar") {
    mountRadarLayer(
      constellationLayer,
      plan.nodes,
      plan.theme,
      { width: plan.meta.width, height: plan.meta.height },
    );
  } else if (plan.diagramType === "timeline") {
    mountTimelineLayer(
      constellationLayer,
      plan.nodes,
      plan.theme,
      { width: plan.meta.width, height: plan.meta.height },
    );
  } else if (plan.diagramType === "quadrant") {
    mountQuadrantLayer(
      constellationLayer,
      plan.nodes,
      plan.theme,
      { width: plan.meta.width, height: plan.meta.height },
    );
  } else if (plan.diagramType === "swimlane") {
    mountSwimlaneLayer(
      constellationLayer,
      plan.nodes,
      plan.theme,
      { width: plan.meta.width, height: plan.meta.height },
    );
  } else if (plan.diagramType === "gantt") {
    mountGanttLayer(
      constellationLayer,
      plan.nodes,
      plan.theme,
      { width: plan.meta.width, height: plan.meta.height },
    );
  }

  const groupLayer = document.createElement("div");
  groupLayer.className = "markdy-group-layer";
  Object.assign(groupLayer.style, {
    position: "absolute",
    inset: "0",
    zIndex: "48",
    pointerEvents: "none",
  });
  cameraLayer.appendChild(groupLayer);
  mountGroupBoundaries(groupLayer, plan.groupBoundaries, plan.theme);

  const sequenceLayer = document.createElement("div");
  sequenceLayer.className = "markdy-sequence-layer";
  cameraLayer.appendChild(sequenceLayer);

  const nodeLayer = document.createElement("div");
  nodeLayer.className = "markdy-scene-node-layer";
  Object.assign(nodeLayer.style, { position: "absolute", inset: "0", zIndex: "60" });
  cameraLayer.appendChild(nodeLayer);

  const annotationLayer = document.createElement("div");
  annotationLayer.className = "markdy-annotation-layer";
  cameraLayer.appendChild(annotationLayer);

  const captionLayer = createBeatCaptionLayer(document, plan.beats);
  sceneContent.appendChild(captionLayer);

  const nodeEls = new Map<string, HTMLElement>();
  for (const node of plan.nodes) {
    const el = createNodeEl(node, plan.theme, assets);
    nodeLayer.appendChild(el);
    nodeEls.set(node.id, el);
  }

  const edgeRuntimes: EdgeRuntimeMap = new Map();
  const edgeSceneId = createEdgeSceneId();
  let sequenceAnims = plan.diagramType === "sequence"
    ? mountSequenceLayer(
      sequenceLayer,
      plan.nodes,
      plan.sequenceMessages,
      plan.sequenceActivations,
      plan.theme,
      { width: plan.meta.width, height: plan.meta.height },
    )
    : [];
  const isVerticalTree = Boolean(plan.treeBuses?.some((b) => b.vertical) || ast.meta.direction === "TB");
  let allAnims: Animation[] = [
    ...sequenceAnims,
    ...buildStructuralEdgeAnimations(
      plan.edges,
      plan.nodes,
      plan.theme,
      structuralEdgeHost,
      { width: plan.meta.width, height: plan.meta.height },
      edgeRuntimes,
      edgeSceneId,
      plan.diagramType,
      plan.cues,
      isVerticalTree,
      plan.groupBoundaries,
    ),
    ...buildCueAnimations(plan.cues, nodeEls, plan.nodes, plan.theme, cameraLayer, titleEl, {
      width: plan.meta.width,
      height: plan.meta.height,
    }, plan.edges, edgeRuntimes, edgeSceneId, plan.diagramType, isVerticalTree, plan.groupBoundaries),
    ...buildBeatCaptionAnimations(plan.beats, captionLayer),
  ];
  mountAnnotations(annotationLayer, plan.annotations, plan.nodes, plan.theme, {
    width: plan.meta.width,
    height: plan.meta.height,
  });
  for (const anim of allAnims) {
    anim.pause();
    anim.currentTime = 0;
  }

  let fitScale = 1;
  let sceneOffsetX = 0;
  let sceneOffsetY = 0;
  let scrollableViewport = false;
  let lastScrollBounds: ReturnType<typeof computeDiagramContentBounds> | null = null;
  let contentBounds = computeDiagramContentBounds(plan, { padding: contentPadding, routedEdges: edgeRuntimes.values() });
  viewport.style.aspectRatio = `${contentBounds.width} / ${contentBounds.height}`;
  const layoutPlans = new Map<string, { plan: RenderPlan; bounds: ReturnType<typeof computeDiagramContentBounds> }>();
  layoutPlans.set(ast.meta.direction, { plan: { ...plan, meta: { ...plan.meta } }, bounds: initialBounds });

  function layoutForDirection(direction: "TB" | "LR" | "BT" | "RL") {
    const cached = layoutPlans.get(direction);
    if (cached?.plan.theme === plan.theme) return cached;
    const candidateAst = {
      ...ast,
      meta: {
        ...ast.meta,
        direction,
        ...(shouldAdaptOrientation
          ? { explicitWidth: false, explicitHeight: false }
          : {}),
      },
    };
    const candidate = compilePlan(candidateAst, plan.theme);
    const entry = { plan: candidate, bounds: computeDiagramContentBounds(candidate, { padding: contentPadding }) };
    layoutPlans.set(direction, entry);
    return entry;
  }

  function computeContentBounds(): { minX: number; minY: number; maxX: number; maxY: number; width: number; height: number } {
    return contentBounds;
  }

  function relayoutOrientation(newDirection: "TB" | "LR" | "BT" | "RL"): void {
    const { plan: newPlan, bounds: newBounds } = layoutForDirection(newDirection);
    Object.assign(ast.meta, newPlan.meta);
    scene.style.width = `${newPlan.meta.width}px`;
    scene.style.height = `${newPlan.meta.height}px`;
    const { symmetricContentW: newSymmetricW } = computeSymmetricContentSpan(newPlan, newBounds);
    viewport.style.aspectRatio = `${newSymmetricW} / ${newBounds.height}`;
    Object.assign(plan, newPlan);
    contentBounds = newBounds;

    for (const node of plan.nodes) {
      const el = nodeEls.get(node.id);
      if (el) {
        el.style.left = `${node.x}px`;
        el.style.top = `${node.y}px`;
        el.style.width = `${node.width}px`;
        el.style.height = `${node.height}px`;
        el.style.setProperty("--md-node-w", `${node.width}px`);
        el.style.setProperty("--md-node-h", `${node.height}px`);
      }
    }

    treeLayer.innerHTML = "";
    mountTreeBuses(treeLayer, plan.treeBuses, plan.theme);

    groupLayer.innerHTML = "";
    mountGroupBoundaries(groupLayer, plan.groupBoundaries, plan.theme);

    constellationLayer.innerHTML = "";
    if (plan.diagramType === "constellation") {
      mountConstellationLayer(constellationLayer, plan.nodes, plan.theme, { width: plan.meta.width, height: plan.meta.height });
    } else if (plan.diagramType === "radar") {
      mountRadarLayer(constellationLayer, plan.nodes, plan.theme, { width: plan.meta.width, height: plan.meta.height });
    } else if (plan.diagramType === "timeline") {
      mountTimelineLayer(constellationLayer, plan.nodes, plan.theme, { width: plan.meta.width, height: plan.meta.height });
    } else if (plan.diagramType === "quadrant") {
      mountQuadrantLayer(constellationLayer, plan.nodes, plan.theme, { width: plan.meta.width, height: plan.meta.height });
    } else if (plan.diagramType === "swimlane") {
      mountSwimlaneLayer(constellationLayer, plan.nodes, plan.theme, { width: plan.meta.width, height: plan.meta.height });
    } else if (plan.diagramType === "gantt") {
      mountGanttLayer(constellationLayer, plan.nodes, plan.theme, { width: plan.meta.width, height: plan.meta.height });
    }

    for (const anim of allAnims) anim.cancel();
    cameraLayer.querySelectorAll(":scope > svg").forEach((layer) => layer.remove());
    sequenceLayer.replaceChildren();
    annotationLayer.replaceChildren();
    mountAnnotations(annotationLayer, plan.annotations, plan.nodes, plan.theme, {
      width: plan.meta.width,
      height: plan.meta.height,
    });
    structuralEdgeHost.innerHTML = "";
    edgeRuntimes.clear();
    const newStructuralAnims = buildStructuralEdgeAnimations(
      plan.edges,
      plan.nodes,
      plan.theme,
      structuralEdgeHost,
      { width: plan.meta.width, height: plan.meta.height },
      edgeRuntimes,
      edgeSceneId,
      plan.diagramType,
      plan.cues,
      Boolean(plan.treeBuses?.some((b) => b.vertical) || ast.meta.direction === "TB"),
      plan.groupBoundaries,
    );

    allAnims = [
      ...(plan.diagramType === "sequence"
        ? mountSequenceLayer(
            sequenceLayer,
            plan.nodes,
            plan.sequenceMessages,
            plan.sequenceActivations,
            plan.theme,
            { width: plan.meta.width, height: plan.meta.height },
          )
        : []),
      ...newStructuralAnims,
      ...buildCueAnimations(
        plan.cues,
        nodeEls,
        plan.nodes,
        plan.theme,
        cameraLayer,
        titleEl,
        { width: plan.meta.width, height: plan.meta.height },
        plan.edges,
        edgeRuntimes,
        edgeSceneId,
        plan.diagramType,
        Boolean(plan.treeBuses?.some((b) => b.vertical) || ast.meta.direction === "TB"),
        plan.groupBoundaries,
      ),
      ...buildBeatCaptionAnimations(plan.beats, captionLayer),
    ];

    contentBounds = computeDiagramContentBounds(plan, { padding: contentPadding, routedEdges: edgeRuntimes.values() });
    const { symmetricContentW: relayoutSymmetricW } = computeSymmetricContentSpan(plan, contentBounds);
    viewport.style.aspectRatio = `${relayoutSymmetricW} / ${contentBounds.height}`;
    applyCurrentTime();
    scaleScene(false);
  }

  function scaleScene(allowRelayout = true): void {
    const isBrowserLayout = (viewport.clientWidth || container.clientWidth || 0) > 0;
    if (!isBrowserLayout) {
      fitScale = 1;
      sceneOffsetX = 0;
      sceneOffsetY = 0;
      scene.style.left = "0px";
      scene.style.top = "0px";
      scene.style.transformOrigin = "0 0";
      scene.style.transform = "scale(1)";
      return;
    }

    const vWidth = viewport.clientWidth || container.clientWidth || plan.meta.width;
    const initialMeasureBounds = computeContentBounds();
    const { symmetricContentW: initSymW } = computeSymmetricContentSpan(plan, initialMeasureBounds);
    const naturalHeight = (vWidth * initialMeasureBounds.height) / initSymW;
    const isFullscreenActive =
      container.classList.contains("markdy-fullscreen-host") ||
      container.classList.contains("markdy--pseudo-fullscreen") ||
      (typeof document !== "undefined" &&
        (document.fullscreenElement === container ||
          document.fullscreenElement === viewport ||
          (document as any).webkitFullscreenElement === container ||
          (document as any).webkitFullscreenElement === viewport));
    const isHeightConstrained = hasInitialHeightConstraint || isFullscreenActive;
    const vHeight = isHeightConstrained ? (viewport.clientHeight || container.clientHeight || naturalHeight) : naturalHeight;
    const resolvedFit = fitViewActive
      ? isHeightConstrained || fitMode === "contain"
        ? "contain"
        : "width"
      : fitMode === "auto"
        ? isHeightConstrained
          ? "contain"
          : "width"
        : fitMode;
    const defaultTargetRatio = vWidth <= 480 ? 0.95 : 0.90;
    const targetRatio = Math.min(1.0, Math.max(0.85, targetWidthRatio ?? defaultTargetRatio));

    const ADAPTABLE_DIAGRAM_TYPES = new Set([
      "architecture",
      "flowchart",
      "state",
      "tree",
      "medallion",
      "swimlane",
      "timeline",
      "gantt",
      "layers",
      "loop",
      "nested",
      "flywheel",
      "pyramid",
    ]);

    if (shouldAdaptOrientation && ADAPTABLE_DIAGRAM_TYPES.has(plan.diagramType)) {
      const detectedOrientation = detectContainerOrientation(activeOrientation);
      const containerRatio = vWidth / Math.max(1, vHeight);

      // When height is constrained and container is landscape-proportioned (e.g. desktop split pane / fixed widget),
      // avoid portrait stacking which would overflow the fixed height.
      // In normal unconstrained flow (e.g. blog post / article prose), height expands with aspect-ratio so evaluate true readability.
      let currentOrientation = activeOrientation;
      const score = (orientation: "portrait" | "landscape") => {
        const { plan: candPlan, bounds } = layoutForDirection(directionForOrientation(orientation));
        const { symmetricContentW: candSymW } = computeSymmetricContentSpan(candPlan, bounds);
        const widthScale = (vWidth * targetRatio) / candSymW;
        const heightScale = isHeightConstrained ? (Math.max(1, vHeight - 24) * targetRatio) / bounds.height : 1;
        return {
          fit: Math.min(1, widthScale, heightScale),
          widthScale,
          bounds,
        };
      };

      const scoreP = score("portrait");
      const scoreL = score("landscape");

      if (activeOrientation === "landscape") {
        if (detectedOrientation === "portrait") {
          currentOrientation = "portrait";
        } else if (!isHeightConstrained && scoreP.widthScale >= 0.70 && scoreL.widthScale < 0.65) {
          currentOrientation = "portrait";
        } else if (scoreL.widthScale < 0.72 && scoreP.fit > scoreL.fit * 1.25) {
          currentOrientation = "portrait";
        }
      } else {
        if (
          detectedOrientation === "landscape" &&
          (scoreL.fit >= Math.min(0.85, scoreP.fit) || scoreL.widthScale >= 0.78)
        ) {
          currentOrientation = "landscape";
        } else if (scoreL.fit > scoreP.fit * 1.25) {
          currentOrientation = "landscape";
        }
      }

      if (allowRelayout && currentOrientation !== activeOrientation) {
        activeOrientation = currentOrientation;
        relayoutOrientation(directionForOrientation(activeOrientation));
        return;
      }
    }

    const bounds = computeContentBounds();
    const contentW = bounds.width;
    const contentH = bounds.height;
    const { symmetricContentW, symmetricMinX } = computeSymmetricContentSpan(plan, bounds);

    // Clean Edge-to-Edge Container Framing:
    // Dynamically calculate ViewBox / Camera Transform so diagram width fills ~96% of container width
    // with comfortable breathing room avoiding border clipping and scene boundary progress collisions.
    const widthScale = (vWidth * targetRatio) / symmetricContentW;

    if (resolvedFit === "contain" && (isHeightConstrained || fitMode === "contain")) {
      const heightScale = ((vHeight - 24) * targetRatio) / contentH;
      fitScale = Math.min(widthScale, heightScale);
    } else {
      // Width-First Responsiveness: scale factor = containerWidth / symmetricContentWidth
      fitScale = widthScale;
    }

    if (!Number.isFinite(fitScale) || fitScale <= 0) fitScale = 1;
    if (fitMode === "auto" && !fitViewActive) {
      const defaultMin = vWidth <= 480 ? 0.75 : 0.85;
      const minimum = Number.isFinite(minReadableScale) && minReadableScale >= 0 && minReadableScale <= 1 ? minReadableScale : defaultMin;
      fitScale = Math.max(fitScale, minimum);
    }

    const scaleStr = fitScale.toFixed(4);
    const roundedScale = parseFloat(scaleStr);
    scene.style.setProperty("--markdy-scale", scaleStr);
    viewport.style.setProperty("--markdy-scale", scaleStr);
    container.style.setProperty("--markdy-scale", scaleStr);

    if (titleEl && contentW > 0) {
      titleEl.style.maxWidth = `${Math.max(contentW - 112, 280)}px`;
    }

    const scaledSymmetricW = symmetricContentW * fitScale;
    const scaledContentH = contentH * fitScale;
    const resetScroll = !scrollableViewport || lastScrollBounds !== bounds;
    scrollableViewport = fitMode === "auto" && (scaledSymmetricW > vWidth || scaledContentH > vHeight);
    lastScrollBounds = bounds;
    const frameWidth = scrollableViewport ? Math.max(vWidth, scaledSymmetricW + 24) : vWidth;
    const frameHeight = scrollableViewport ? Math.max(vHeight, scaledContentH + 28) : vHeight;
    sceneFrame.style.width = scrollableViewport ? `${frameWidth}px` : "100%";
    sceneFrame.style.height = scrollableViewport ? `${frameHeight}px` : "100%";
    viewport.style.overflow = scrollableViewport ? "auto" : "hidden";
    viewport.style.touchAction = scrollableViewport ? "pan-x pan-y" : interactiveViewport ? "pan-y" : "auto";
    viewport.dataset.fitMode = resolvedFit;
    if (scrollableViewport) {
      viewport.tabIndex = 0;
      viewport.setAttribute("aria-label", plan.title || "Diagram");
    } else {
      viewport.removeAttribute("tabindex");
      viewport.removeAttribute("aria-label");
    }

    // Symmetrically center content horizontally:
    sceneOffsetX = (frameWidth - scaledSymmetricW) / 2 - symmetricMinX * fitScale;

    // Vertical positioning:
    // When content fits within viewport, center vertically with balanced margins.
    // When content exceeds viewport, maintain safe 16px top margin.
    if (resolvedFit === "contain") {
      sceneOffsetY = (frameHeight - scaledContentH) / 2 - bounds.minY * fitScale;
    } else {
      const topSafeMargin = scaledContentH <= vHeight
        ? Math.max(16, (vHeight - scaledContentH) / 2)
        : 16;
      sceneOffsetY = topSafeMargin - bounds.minY * fitScale;
    }

    scene.style.left = `${sceneOffsetX}px`;
    scene.style.top = `${sceneOffsetY}px`;
    scene.style.transformOrigin = "0 0";
    scene.style.transform = `scale(${roundedScale})`;
    if (scrollableViewport || fitViewActive) {
      cameraLayer.style.setProperty("transform", "none", "important");
    } else if (cameraLayer.style.getPropertyPriority("transform") === "important") {
      cameraLayer.style.removeProperty("transform");
    }
    if (scrollableViewport && resetScroll) {
      viewport.scrollLeft = Math.max(0, (frameWidth - vWidth) / 2);
      viewport.scrollTop = 0;
    }
  }
  let resizeRafId: number | null = null;
  function scheduleResize(): void {
    if (resizeRafId !== null) return;
    resizeRafId = requestAnimationFrame(() => {
      resizeRafId = null;
      scaleScene();
    });
  }
  const resizeObserver = typeof ResizeObserver === "function" ? new ResizeObserver(scheduleResize) : null;
  resizeObserver?.observe(viewport);
  if (container !== viewport) resizeObserver?.observe(container);
  if (!resizeObserver && typeof window !== "undefined") window.addEventListener("resize", scheduleResize);

  let sceneMs = 0;
  let lastRafTs: number | null = null;
  let isPlaying = false;
  let rafId: number | null = null;

  let viewportScale = 1;
  let viewportPanX = 0;
  let viewportPanY = 0;
  let activePointerId: number | null = null;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragLastX = 0;
  let dragLastY = 0;
  let dragMoved = false;
  let suppressNextClick = false;
  const explicitFit = defaultFit ?? explicitFitOption;
  let fitViewActive =
    explicitFit !== undefined
      ? Boolean(explicitFit)
      : opts.fitMode === "contain" || Boolean(showControls);
  if (fitViewActive) {
    cameraLayer.style.setProperty("transform", "none", "important");
  }

  const hasAuthorInteraction =
    Boolean(plan.meta.player?.interaction?.pan) ||
    Boolean(plan.meta.player?.interaction?.zoom) ||
    Boolean((plan.meta.player?.interaction as any)?.enabled);
  const explicitInteract = defaultInteract ?? explicitInteractOption;
  let interactActive =
    explicitInteract !== undefined
      ? Boolean(explicitInteract)
      : hasAuthorInteraction || Boolean(explicitInteractiveViewport);

  const ICONS = {
    play: '<svg class="markdy-icon" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
    pause: '<svg class="markdy-icon" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>',
    restart: '<svg class="markdy-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>',
    prevBeat: '<svg class="markdy-icon" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M6 6h2v12H6zm3.5 6 8.5 6V6z"/></svg>',
    nextBeat: '<svg class="markdy-icon" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg>',
    interact: '<svg class="markdy-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2"/><path d="M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2"/><path d="M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/></svg>',
    fit: '<svg class="markdy-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>',
    resetView: '<svg class="markdy-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/></svg>',
    fullscreen: '<svg class="markdy-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>',
    fullscreenExit: '<svg class="markdy-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/></svg>',
    svg: '<svg class="markdy-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    gif: '<svg class="markdy-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    share: '<svg class="markdy-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
    code: '<svg class="markdy-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
    theme: '<svg class="markdy-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 3v18"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/></svg>',
    check: '<svg class="markdy-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    spinner: '<svg class="markdy-icon markdy-icon-spin" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>',
  };

  function applyViewportTransform(): void {
    viewportTransform.style.transform = `translate(${viewportPanX}px, ${viewportPanY}px) scale(${viewportScale})`;
  }

  function resetViewportTransform(): void {
    viewportScale = 1;
    viewportPanX = 0;
    viewportPanY = 0;
    viewport.scrollLeft = scrollableViewport
      ? Math.max(0, (contentBounds.width * fitScale + 24 - (viewport.clientWidth || container.clientWidth)) / 2)
      : 0;
    viewport.scrollTop = 0;
    applyViewportTransform();
  }

  /** Inline `!important` outranks cue animations, pinning the camera. */
  function releaseFitView(): void {
    if (!fitViewActive) return;
    fitViewActive = false;
    cameraLayer.style.removeProperty("transform");
    scaleScene();
  }

  function toggleFitView(): void {
    if (fitViewActive) {
      resetViewportTransform();
      releaseFitView();
      syncControls();
      return;
    }

    viewportScale = 1;
    viewportPanX = 0;
    viewportPanY = 0;
    applyViewportTransform();

    fitViewActive = true;
    cameraLayer.style.setProperty("transform", "none", "important");
    scaleScene();
    viewport.scrollLeft = 0;
    viewport.scrollTop = 0;
    syncControls();
  }

  function toggleInteract(force?: boolean): void {
    interactActive = force !== undefined ? force : !interactActive;
    if (interactActive) {
      viewport.style.cursor = "grab";
      viewport.style.touchAction = "none";
    } else {
      resetViewportTransform();
      if (defaultFit !== false) {
        fitViewActive = true;
        cameraLayer.style.setProperty("transform", "none", "important");
        scaleScene();
      }
      viewport.style.cursor = clickToPlay ? "pointer" : "default";
      viewport.style.touchAction = scrollableViewport ? "pan-x pan-y" : "auto";
    }
    syncControls();
  }

  const activePointers = new Map<number, { clientX: number; clientY: number }>();
  let initialPinchDistance: number | null = null;
  let initialPinchScale = 1;
  let pinchScenePoint = { x: 0, y: 0 };

  function handleViewportWheel(event: WheelEvent): void {
    if (!interactActive) return;
    if (scrollableViewport && !event.ctrlKey && !event.metaKey) return;
    event.preventDefault();

    const rect = viewport.getBoundingClientRect();
    const pointerX = (event.clientX - rect.left + viewport.scrollLeft - sceneOffsetX) / fitScale;
    const pointerY = (event.clientY - rect.top + viewport.scrollTop - sceneOffsetY) / fitScale;
    const nextScale = Math.min(MAX_VIEWPORT_ZOOM, Math.max(MIN_VIEWPORT_ZOOM, viewportScale * Math.exp(-event.deltaY * VIEWPORT_ZOOM_STEP)));
    if (nextScale === viewportScale) return;

    const sceneX = (pointerX - viewportPanX) / viewportScale;
    const sceneY = (pointerY - viewportPanY) / viewportScale;
    viewportScale = nextScale;
    viewportPanX = pointerX - sceneX * viewportScale;
    viewportPanY = pointerY - sceneY * viewportScale;
    applyViewportTransform();
  }

  function handleViewportPointerDown(event: PointerEvent): void {
    if (!interactActive) return;
    if (scrollableViewport) return;
    if (!allowPan) return;
    if (event.button !== 0) return;

    activePointers.set(event.pointerId, { clientX: event.clientX, clientY: event.clientY });
    try {
      viewport.setPointerCapture(event.pointerId);
    } catch {}

    if (activePointers.size === 1) {
      activePointerId = event.pointerId;
      dragStartX = event.clientX;
      dragStartY = event.clientY;
      dragLastX = event.clientX;
      dragLastY = event.clientY;
      dragMoved = false;
      viewport.style.cursor = "grabbing";
    } else if (activePointers.size === 2) {
      const pts = Array.from(activePointers.values());
      const p1 = pts[0];
      const p2 = pts[1];
      initialPinchDistance = Math.hypot(p2.clientX - p1.clientX, p2.clientY - p1.clientY);
      initialPinchScale = viewportScale;

      const midX = (p1.clientX + p2.clientX) / 2;
      const midY = (p1.clientY + p2.clientY) / 2;
      const rect = viewport.getBoundingClientRect();
      const pointerX = (midX - rect.left + viewport.scrollLeft - sceneOffsetX) / fitScale;
      const pointerY = (midY - rect.top + viewport.scrollTop - sceneOffsetY) / fitScale;
      pinchScenePoint = {
        x: (pointerX - viewportPanX) / viewportScale,
        y: (pointerY - viewportPanY) / viewportScale,
      };
      dragMoved = true;
    }
  }

  function handleViewportPointerMove(event: PointerEvent): void {
    if (!interactActive) return;
    if (!activePointers.has(event.pointerId)) return;

    activePointers.set(event.pointerId, { clientX: event.clientX, clientY: event.clientY });

    if (activePointers.size === 1 && event.pointerId === activePointerId) {
      const deltaX = (event.clientX - dragLastX) / fitScale;
      const deltaY = (event.clientY - dragLastY) / fitScale;
      const totalX = event.clientX - dragStartX;
      const totalY = event.clientY - dragStartY;
      if (!dragMoved && Math.hypot(totalX, totalY) >= DRAG_CLICK_THRESHOLD_PX) dragMoved = true;

      dragLastX = event.clientX;
      dragLastY = event.clientY;
      viewportPanX += deltaX;
      viewportPanY += deltaY;
      applyViewportTransform();
    } else if (activePointers.size >= 2 && initialPinchDistance && initialPinchDistance > 0) {
      const pts = Array.from(activePointers.values());
      const p1 = pts[0];
      const p2 = pts[1];
      const currentDistance = Math.hypot(p2.clientX - p1.clientX, p2.clientY - p1.clientY);
      const pinchRatio = currentDistance / initialPinchDistance;
      const nextScale = Math.min(MAX_VIEWPORT_ZOOM, Math.max(MIN_VIEWPORT_ZOOM, initialPinchScale * pinchRatio));

      const midX = (p1.clientX + p2.clientX) / 2;
      const midY = (p1.clientY + p2.clientY) / 2;
      const rect = viewport.getBoundingClientRect();
      const pointerX = (midX - rect.left + viewport.scrollLeft - sceneOffsetX) / fitScale;
      const pointerY = (midY - rect.top + viewport.scrollTop - sceneOffsetY) / fitScale;

      viewportScale = nextScale;
      viewportPanX = pointerX - pinchScenePoint.x * viewportScale;
      viewportPanY = pointerY - pinchScenePoint.y * viewportScale;
      applyViewportTransform();
      dragMoved = true;
    }
  }

  function handleViewportPointerEnd(event: PointerEvent): void {
    if (viewport.hasPointerCapture(event.pointerId)) {
      try {
        viewport.releasePointerCapture(event.pointerId);
      } catch {}
    }
    activePointers.delete(event.pointerId);

    if (dragMoved) suppressNextClick = true;

    if (activePointers.size === 1) {
      const remaining = Array.from(activePointers.entries())[0];
      activePointerId = remaining[0];
      dragLastX = remaining[1].clientX;
      dragLastY = remaining[1].clientY;
      viewport.style.cursor = "grabbing";
    } else if (activePointers.size === 0) {
      activePointerId = null;
      initialPinchDistance = null;
      dragMoved = false;
      viewport.style.cursor = interactActive ? "grab" : (clickToPlay ? "pointer" : "default");
    }
  }

  function handleViewportDoubleClick(event: MouseEvent): void {
    if (!interactActive) return;
    event.preventDefault();
    suppressNextClick = false;
    resetViewportTransform();
  }

  function syncControls(): void {
    const pct = totalDurationMs > 0 ? sceneMs / totalDurationMs : 0;
    const clamped = Math.max(0, Math.min(1, pct));
    if (controlsScrubberFill) {
      controlsScrubberFill.style.width = `${clamped * 100}%`;
    }
    if (controlsScrubberThumb) {
      controlsScrubberThumb.style.left = `${clamped * 100}%`;
    }
    for (const button of controlsRateButtons) {
      const rate = Number(button.dataset.rate ?? "1");
      const active = Math.abs(rate - playbackRate) < 0.001;
      button.setAttribute("aria-pressed", active ? "true" : "false");
    }
    if (controlsSeekBar) {
      controlsSeekBar.value = String(sceneMs / 1000);
      controlsSeekBar.style.setProperty("--seek-pct", `${clamped * 100}%`);
    }
    if (controlsInteractButton) {
      const pressed = defaultFit === false ? fitViewActive : interactActive;
      controlsInteractButton.setAttribute("aria-pressed", pressed ? "true" : "false");
    }
  }

  function emitPlayStateChange(playing: boolean): void {
    onPlayStateChange?.(playing);
    syncControls();
  }

  function applyCurrentTime(): void {
    const timelineTime = document.timeline?.currentTime;
    const effectiveRate = playbackRate * NORMAL_PLAYBACK_RATE;
    for (const anim of allAnims) {
      anim.playbackRate = effectiveRate;
      if (isPlaying) {
        anim.currentTime = sceneMs;
        anim.play();
        if (typeof timelineTime === "number") anim.startTime = timelineTime - sceneMs / effectiveRate;
      } else {
        anim.pause();
        anim.currentTime = sceneMs;
      }
    }
    lastRafTs = isPlaying && typeof timelineTime === "number" ? timelineTime : null;
    onTimeUpdate?.(sceneMs / 1000, durationSeconds);
  }

  function rafTick(timestamp: number): void {
    if (lastRafTs !== null) sceneMs += (timestamp - lastRafTs) * playbackRate * NORMAL_PLAYBACK_RATE;
    lastRafTs = timestamp;

    if (totalDurationMs > 0 && sceneMs >= totalDurationMs) {
      if (loop) {
        sceneMs = sceneMs % totalDurationMs;
        applyCurrentTime();
      }
      else {
        sceneMs = totalDurationMs;
        isPlaying = false;
        applyCurrentTime();
        updateProgressBar(1);
        emitPlayStateChange(false);
        lastRafTs = null;
        rafId = null;
        onEnded?.();
        return;
      }
    }

    onTimeUpdate?.(sceneMs / 1000, durationSeconds);
    if (totalDurationMs > 0) updateProgressBar(sceneMs / totalDurationMs);
    rafId = requestAnimationFrame(rafTick);
  }

  const diagram: Diagram = {
    play() {
      if (isPlaying) return;
      isPlaying = true;
      applyCurrentTime();
      emitPlayStateChange(true);
      rafId = requestAnimationFrame(rafTick);
    },
    pause() {
      if (!isPlaying) return;
      isPlaying = false;
      applyCurrentTime();
      emitPlayStateChange(false);
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = null;
      lastRafTs = null;
    },
    seek(seconds: number) {
      sceneMs = totalDurationMs > 0 ? Math.min(Math.max(seconds * 1000, 0), totalDurationMs) : Math.max(seconds * 1000, 0);
      applyCurrentTime();
      if (totalDurationMs > 0) updateProgressBar(sceneMs / totalDurationMs);
      syncControls();
    },
    setPlaybackRate(rate: number) {
      if (!Number.isFinite(rate) || rate <= 0) return;
      playbackRate = rate;
      applyCurrentTime();
      syncControls();
    },
    playbackRate() {
      return playbackRate;
    },
    currentTime() {
      return sceneMs / 1000;
    },
    duration() {
      return durationSeconds;
    },
    isPlaying() {
      return isPlaying;
    },
    beats() {
      return plan.beats;
    },
    seekToBeat(name: string) {
      const beat = plan.beats.find((b) => b.name === name);
      if (beat) diagram.seek(beat.start);
    },
    nextBeat() {
      const next = plan.beats.find((beat) => beat.start > sceneMs / 1000 + BEAT_NAV_EPSILON_S);
      if (next) diagram.seek(next.start);
    },
    prevBeat() {
      const current = sceneMs / 1000;
      let target = 0;
      for (const beat of plan.beats) {
        if (beat.start < current - BEAT_NAV_EPSILON_S) target = beat.start;
      }
      diagram.seek(target);
    },
    setTheme(theme: string | ThemeTokens) {
      const newTheme = typeof theme === "string" ? resolveTheme(theme) : theme;
      plan.theme = newTheme;

      // 0. Container variables & canvas background
      applyThemeVariables(container, newTheme);
      container.style.background = newTheme.canvas;
      container.style.color = newTheme.text;
      if (container.parentElement && container.parentElement.classList.contains("markdy-root")) {
        container.parentElement.style.background = newTheme.canvas;
        applyThemeVariables(container.parentElement, newTheme);
      }

      // 1. Viewport variables & canvas background
      applyThemeVariables(viewport, newTheme);
      viewport.style.background = newTheme.canvas;
      viewport.style.color = newTheme.text;

      // 2. Scene background & variables
      applyThemeToScene(scene, newTheme);

      // 3. Footer variables
      if (footer) {
        applyThemeVariables(footer, newTheme);
      }

      // 3. Nodes
      for (const node of plan.nodes) {
        const el = nodeEls.get(node.id);
        if (el) {
          if (newTheme.flatCards) {
            el.style.setProperty("--md-shadow", "transparent");
          } else {
            el.style.removeProperty("--md-shadow");
          }
          if (newTheme.accentTint) {
            el.style.setProperty("--md-accent-tint", newTheme.accentTint);
          } else {
            el.style.removeProperty("--md-accent-tint");
          }
          const roleColor = newTheme.roles[node.role] ?? newTheme.accent;
          el.style.setProperty("--md-role-color", roleColor);
          applyDeclaredNodeStyle(el, node.style);
        }
      }

      // 4. Edges & Defs
      const structuralSvg = structuralEdgeHost.querySelector<SVGSVGElement>("svg[data-markdy-edge-layer='1']");
      if (structuralSvg) {
        updateEdgeLayerTheme(structuralSvg, edgeRuntimes, newTheme, edgeSceneId);
      }
      const cameraSvg = cameraLayer.querySelector<SVGSVGElement>("svg[data-markdy-edge-layer='1']");
      if (cameraSvg) {
        updateEdgeLayerTheme(cameraSvg, edgeRuntimes, newTheme, edgeSceneId);
      }

      // 5. Tree buses
      if (plan.treeBuses && plan.treeBuses.length > 0) {
        treeLayer.replaceChildren();
        mountTreeBuses(treeLayer, plan.treeBuses, newTheme);
      }

      // 6. Structural background layers (Constellation / Radar / Timeline / Quadrant / Swimlane / Gantt)
      if (
        plan.diagramType === "constellation" ||
        plan.diagramType === "radar" ||
        plan.diagramType === "timeline" ||
        plan.diagramType === "quadrant" ||
        plan.diagramType === "swimlane" ||
        plan.diagramType === "gantt"
      ) {
        constellationLayer.replaceChildren();
        if (plan.diagramType === "constellation") {
          mountConstellationLayer(
            constellationLayer,
            plan.nodes,
            newTheme,
            { width: plan.meta.width, height: plan.meta.height },
          );
        } else if (plan.diagramType === "radar") {
          mountRadarLayer(
            constellationLayer,
            plan.nodes,
            newTheme,
            { width: plan.meta.width, height: plan.meta.height },
          );
        } else if (plan.diagramType === "timeline") {
          mountTimelineLayer(
            constellationLayer,
            plan.nodes,
            newTheme,
            { width: plan.meta.width, height: plan.meta.height },
          );
        } else if (plan.diagramType === "quadrant") {
          mountQuadrantLayer(
            constellationLayer,
            plan.nodes,
            newTheme,
            { width: plan.meta.width, height: plan.meta.height },
          );
        } else if (plan.diagramType === "swimlane") {
          mountSwimlaneLayer(
            constellationLayer,
            plan.nodes,
            newTheme,
            { width: plan.meta.width, height: plan.meta.height },
          );
        } else if (plan.diagramType === "gantt") {
          mountGanttLayer(
            constellationLayer,
            plan.nodes,
            newTheme,
            { width: plan.meta.width, height: plan.meta.height },
          );
        }
      }

      // 6.5. Sequence layer
      if (plan.diagramType === "sequence") {
        updateSequenceLayerTheme(sequenceLayer, newTheme);
      }

      // 7. Group boundaries
      if (plan.groupBoundaries && plan.groupBoundaries.length > 0) {
        groupLayer.replaceChildren();
        mountGroupBoundaries(groupLayer, plan.groupBoundaries, newTheme);
      }

      // 8. Annotations
      if (plan.annotations && plan.annotations.length > 0) {
        annotationLayer.replaceChildren();
        mountAnnotations(annotationLayer, plan.annotations, plan.nodes, newTheme, {
          width: plan.meta.width,
          height: plan.meta.height,
        });
      }

      // 9. Progress bar
      if (totalDurationMs > 0) updateProgressBar(sceneMs / totalDurationMs);
    },
    exportSvg(options?: SvgExportOptions): string {
      const resumeAt = sceneMs;
      const wasPlaying = isPlaying;
      try {
        diagram.pause();
        diagram.seek(durationSeconds);
        return exportDiagramAsVectorSvg(container, options);
      } finally {
        diagram.seek(resumeAt / 1000);
        if (wasPlaying) diagram.play();
      }
    },
    async exportPng(options?: PngExportOptions): Promise<Blob> {
      const resumeAt = sceneMs;
      const wasPlaying = isPlaying;
      try {
        diagram.pause();
        diagram.seek(durationSeconds);
        return await exportDiagramAsPng(container, options);
      } finally {
        diagram.seek(resumeAt / 1000);
        if (wasPlaying) diagram.play();
      }
    },
    async exportGif(options?: GifDiagramExportOptions): Promise<Blob> {
      return await exportDiagramAsGif(container, diagram, options);
    },
    resize() {
      scaleScene();
      applyViewportTransform();
      syncControls();
    },
    resetView() {
      resetViewportTransform();
    },
    toggleInteract(active?: boolean) {
      toggleInteract(active);
    },
    isInteractActive() {
      return interactActive;
    },
    toggleFitView() {
      toggleFitView();
    },
    isFitActive() {
      return fitViewActive;
    },
    syncFullscreen(isFull?: boolean) {
      syncFullscreenHandler?.(isFull);
    },
    destroy() {
      diagram.pause();
      syncFullscreenHandler = null;
      hostThemeObserver?.disconnect();
      hostThemeObserver = null;
      if (colorSchemeQuery && mediaQueryListener) {
        colorSchemeQuery.removeEventListener?.("change", mediaQueryListener);
        mediaQueryListener = null;
        colorSchemeQuery = null;
      }
      if (keyboardShortcuts && typeof window !== "undefined") {
        window.removeEventListener("keydown", handleKeyDown);
      }
      for (const anim of allAnims) anim.cancel();
      resizeObserver?.disconnect();
      if (resizeRafId !== null) cancelAnimationFrame(resizeRafId);
      if (!resizeObserver && typeof window !== "undefined") window.removeEventListener("resize", scheduleResize);
      removeFullscreenListeners?.();
      closeCodePanel?.();
      closeCodePanel = null;
      container.classList.remove("markdy-diagram-root");
      container.classList.remove("markdy-fullscreen-host");
      container.classList.remove("markdy--pseudo-fullscreen");
      if (progressEl?.parentNode === viewport) viewport.removeChild(progressEl);
      if (footer?.parentNode === container) container.removeChild(footer);
      if (studioLink?.parentNode === container) container.removeChild(studioLink);
      if (fullscreenControlEl?.parentNode === container) container.removeChild(fullscreenControlEl);
      fullscreenControlEl = null;
      if (viewport.parentNode === container) container.removeChild(viewport);
    },
  };

  let manualThemeOverride = false;
  let lastHostTheme: string | null = null;

  if (!hasExplicitTheme && typeof document !== "undefined") {
    const syncWithHost = () => {
      const currentDefaults: DefaultThemesConfig = {
        light: ast.meta.defaultThemes?.light ?? optionsDefaultLight,
        dark: ast.meta.defaultThemes?.dark ?? optionsDefaultDark,
      };
      const nextTheme = detectHostTheme(container, currentDefaults);

      if (lastHostTheme === null) {
        lastHostTheme = nextTheme;
      } else if (lastHostTheme !== nextTheme) {
        // Host has explicitly toggled light/dark mode -> reset manual override and follow host mode!
        manualThemeOverride = false;
        lastHostTheme = nextTheme;
      }

      if (manualThemeOverride) {
        return;
      }

      diagram.setTheme(nextTheme);
    };

    const attributeFilter = [
      "data-theme",
      "data-mode",
      "data-bs-theme",
      "data-color-mode",
      "data-color-scheme",
      "data-markdy-theme-light",
      "data-markdy-theme-dark",
      "class",
      "style",
    ];

    hostThemeObserver = new MutationObserver(syncWithHost);
    hostThemeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter,
    });
    if (document.body) {
      hostThemeObserver.observe(document.body, {
        attributes: true,
        attributeFilter,
      });
    }
    if (container && container.parentElement && container !== document.body) {
      hostThemeObserver.observe(container.parentElement, {
        attributes: true,
        attributeFilter,
      });
    }

    if (typeof window !== "undefined" && window.matchMedia) {
      colorSchemeQuery = window.matchMedia("(prefers-color-scheme: dark)");
      mediaQueryListener = syncWithHost;
      colorSchemeQuery.addEventListener?.("change", mediaQueryListener);
    }
  }

  function togglePlayback(): void {
    if (isPlaying) diagram.pause();
    else {
      if (!loop && sceneMs >= totalDurationMs) sceneMs = 0;
      diagram.play();
    }
  }

  function makeControlButton(label: string, ariaLabel: string, iconSvg?: string): HTMLButtonElement {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", ariaLabel);
    button.title = ariaLabel;
    if (iconSvg) {
      button.innerHTML = `${iconSvg}<span class="markdy-btn-label">${label}</span>`;
    } else {
      button.innerHTML = `<span class="markdy-btn-label">${label}</span>`;
    }
    return button;
  }

  function mountScrubber(footerEl: HTMLElement): void {
    if (!seekBar) return;
    controlsScrubber = document.createElement("div");
    controlsScrubber.className = "markdy-player-scrubber";
    controlsScrubber.setAttribute("role", "presentation");

    controlsScrubberTrack = document.createElement("div");
    controlsScrubberTrack.className = "markdy-player-scrubber-track";

    // Beat chapter ticks if scene has multiple beats
    if (plan.beats.length > 1 && totalDurationMs > 0) {
      for (let i = 1; i < plan.beats.length; i++) {
        const beat = plan.beats[i];
        const tick = document.createElement("div");
        tick.className = "markdy-player-scrubber-tick";
        tick.style.left = `${(beat.start / durationSeconds) * 100}%`;
        tick.title = beat.label || beat.name;
        controlsScrubberTrack.appendChild(tick);
      }
    }

    controlsScrubberFill = document.createElement("div");
    controlsScrubberFill.className = "markdy-player-scrubber-fill";
    if (customColor) {
      controlsScrubberFill.style.background = customColor;
    }
    controlsScrubberTrack.appendChild(controlsScrubberFill);

    controlsScrubberThumb = document.createElement("div");
    controlsScrubberThumb.className = "markdy-player-scrubber-thumb";
    if (customColor) {
      controlsScrubberThumb.style.background = customColor;
    }
    controlsScrubberTrack.appendChild(controlsScrubberThumb);

    controlsScrubberTooltip = document.createElement("div");
    controlsScrubberTooltip.className = "markdy-player-scrubber-tooltip";
    controlsScrubberTooltip.textContent = "0.0s";
    controlsScrubber.appendChild(controlsScrubberTooltip);

    controlsSeekBar = document.createElement("input");
    controlsSeekBar.className = "markdy-control-seek";
    controlsSeekBar.type = "range";
    controlsSeekBar.min = "0";
    controlsSeekBar.max = String(durationSeconds);
    controlsSeekBar.step = "0.01";
    controlsSeekBar.value = String(sceneMs / 1000);
    controlsSeekBar.setAttribute("aria-label", "Seek diagram timeline");

    controlsSeekBar.addEventListener("input", () => {
      const val = Number(controlsSeekBar?.value ?? 0);
      diagram.seek(val);
    });

    controlsScrubber.addEventListener("pointermove", (e) => {
      if (!controlsScrubber || !controlsScrubberTooltip) return;
      const rect = controlsScrubber.getBoundingClientRect();
      if (rect.width <= 0) return;
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const hoverSec = ratio * durationSeconds;
      controlsScrubberTooltip.textContent = `${hoverSec.toFixed(1)}s`;
      controlsScrubberTooltip.style.left = `${ratio * 100}%`;
      controlsScrubberTooltip.style.opacity = "1";
    });

    controlsScrubber.addEventListener("pointerleave", () => {
      if (controlsScrubberTooltip) {
        controlsScrubberTooltip.style.opacity = "0";
      }
    });

    controlsScrubber.appendChild(controlsScrubberTrack);
    controlsScrubber.appendChild(controlsSeekBar);

    footerEl.insertBefore(controlsScrubber, footerEl.firstChild);
  }

  function mountSpeedControls(toolbar: HTMLElement): void {
    if (!speedControls) return;
    controlsRateButtons = speedOptions.map((rate) => {
      const button = makeControlButton(`${rate}x`, `Set playback speed to ${rate}x`);
      button.className = "markdy-control-rate";
      button.dataset.rate = String(rate);
      button.setAttribute("aria-pressed", "false");
      button.addEventListener("click", () => diagram.setPlaybackRate(rate));
      toolbar.appendChild(button);
      return button;
    });
  }

  interface FlashControlOptions {
    icon?: string;
    label?: string;
    title?: string;
    busy?: boolean;
    stateClass?: "markdy-btn-flashed" | "markdy-btn-busy" | "markdy-btn-failed";
    duration?: number;
  }

  function flashControlState(button: HTMLButtonElement, options: FlashControlOptions): () => void {
    const existingTimer = (button as unknown as { _flashTimer?: ReturnType<typeof setTimeout> })._flashTimer;
    if (existingTimer) {
      clearTimeout(existingTimer);
      delete (button as unknown as { _flashTimer?: ReturnType<typeof setTimeout> })._flashTimer;
    }

    if (!button.dataset.origTitle) {
      button.dataset.origTitle = button.title || "";
    }
    if (!button.dataset.origAria) {
      button.dataset.origAria = button.getAttribute("aria-label") || "";
    }

    const iconContainer = button.querySelector<SVGElement>("svg.markdy-icon");
    const labelContainer = button.querySelector<HTMLSpanElement>(".markdy-btn-label");

    if (iconContainer && !button.dataset.origIcon) {
      button.dataset.origIcon = iconContainer.outerHTML;
    }
    if (labelContainer && button.dataset.origLabel === undefined) {
      button.dataset.origLabel = labelContainer.textContent || "";
    }

    if (options.icon && iconContainer) {
      const temp = document.createElement("div");
      temp.innerHTML = options.icon.trim();
      const newIcon = temp.firstElementChild as SVGElement;
      if (newIcon) {
        iconContainer.replaceWith(newIcon);
      }
    }

    if (options.label !== undefined && labelContainer) {
      labelContainer.textContent = options.label;
    }

    if (options.title) {
      button.title = options.title;
      button.setAttribute("aria-label", options.title);
    }

    button.classList.remove("markdy-btn-flashed", "markdy-btn-busy", "markdy-btn-failed");
    const activeClass = options.stateClass ?? (options.busy ? "markdy-btn-busy" : "markdy-btn-flashed");
    button.classList.add(activeClass);

    const reset = () => {
      if ((button as unknown as { _flashTimer?: ReturnType<typeof setTimeout> })._flashTimer) {
        clearTimeout((button as unknown as { _flashTimer?: ReturnType<typeof setTimeout> })._flashTimer);
        delete (button as unknown as { _flashTimer?: ReturnType<typeof setTimeout> })._flashTimer;
      }
      button.classList.remove("markdy-btn-flashed", "markdy-btn-busy", "markdy-btn-failed");

      if (button.dataset.origTitle !== undefined) {
        button.title = button.dataset.origTitle;
        delete button.dataset.origTitle;
      }
      if (button.dataset.origAria !== undefined) {
        button.setAttribute("aria-label", button.dataset.origAria);
        delete button.dataset.origAria;
      }

      const currentIcon = button.querySelector<SVGElement>("svg.markdy-icon");
      if (currentIcon && button.dataset.origIcon) {
        const temp = document.createElement("div");
        temp.innerHTML = button.dataset.origIcon.trim();
        const origIconEl = temp.firstElementChild as SVGElement;
        if (origIconEl) currentIcon.replaceWith(origIconEl);
        delete button.dataset.origIcon;
      }

      const currentLabel = button.querySelector<HTMLSpanElement>(".markdy-btn-label");
      if (currentLabel && button.dataset.origLabel !== undefined) {
        currentLabel.textContent = button.dataset.origLabel;
        delete button.dataset.origLabel;
      }
    };

    if (options.duration && options.duration > 0) {
      (button as unknown as { _flashTimer?: ReturnType<typeof setTimeout> })._flashTimer = setTimeout(reset, options.duration);
    }

    return reset;
  }

  function flashControlLabel(button: HTMLButtonElement, message: string): void {
    const isSuccess = !message.toLowerCase().includes("fail");
    flashControlState(button, {
      icon: isSuccess ? ICONS.check : undefined,
      label: message,
      title: message,
      stateClass: isSuccess ? "markdy-btn-flashed" : "markdy-btn-failed",
      duration: 1500,
    });
  }

  function downloadFile(filename: string, contents: string | Blob, type: string): void {
    const blob = contents instanceof Blob ? contents : new Blob([contents], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function mountSvgControl(toolbar: HTMLElement): void {
    if (!svgButton) return;
    const button = makeControlButton("SVG", "Export diagram as SVG", ICONS.svg);
    button.className = "markdy-control-svg";
    button.addEventListener("click", () => {
      const resumeAt = sceneMs;
      const wasPlaying = isPlaying;
      try {
        // Export the settled frame so every revealed node is present.
        diagram.pause();
        diagram.seek(durationSeconds);
        const svg = exportDiagramAsVectorSvg(container);
        const name = (plan.title || "markdy-diagram").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        downloadFile(`${name || "markdy-diagram"}.svg`, svg, "image/svg+xml");
        flashControlState(button, {
          icon: ICONS.check,
          label: "Saved",
          title: "SVG exported successfully",
          duration: 1500,
        });
      } catch (error) {
        onWarning({ severity: "warning", message: `SVG export failed: ${String(error)}`, line: 0 });
        flashControlState(button, {
          label: "Failed",
          title: "SVG export failed",
          stateClass: "markdy-btn-failed",
          duration: 2000,
        });
      } finally {
        diagram.seek(resumeAt / 1000);
        if (wasPlaying) diagram.play();
      }
    });
    toolbar.appendChild(button);
  }

  function mountGifControl(toolbar: HTMLElement): void {
    if (!gifButton) return;
    const button = makeControlButton("GIF", "Export diagram as animated GIF", ICONS.gif);
    button.className = "markdy-control-gif";
    let exporting = false;
    let cancelBusy: (() => void) | null = null;
    button.addEventListener("click", async () => {
      if (exporting) return;
      exporting = true;
      button.setAttribute("disabled", "true");
      cancelBusy = flashControlState(button, {
        icon: ICONS.spinner,
        label: "Recording...",
        title: "Recording animated GIF...",
        busy: true,
      });
      try {
        const blob = await diagram.exportGif();
        const name = (plan.title || "markdy-diagram").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        downloadFile(`${name || "markdy-diagram"}.gif`, blob, "image/gif");
        cancelBusy?.();
        flashControlState(button, {
          icon: ICONS.check,
          label: "Saved",
          title: "GIF exported successfully",
          duration: 1500,
        });
      } catch (error) {
        onWarning({ severity: "warning", message: `GIF export failed: ${String(error)}`, line: 0 });
        cancelBusy?.();
        flashControlState(button, {
          label: "Failed",
          title: "GIF export failed",
          stateClass: "markdy-btn-failed",
          duration: 2000,
        });
      } finally {
        exporting = false;
        button.removeAttribute("disabled");
      }
    });
    toolbar.appendChild(button);
  }

  function mountShareControl(toolbar: HTMLElement): void {
    if (!shareButton) return;
    const button = makeControlButton("Share", "Copy a share link for this diagram", ICONS.share);
    button.className = "markdy-control-share";
    button.addEventListener("click", async () => {
      try {
        const hash = await compressMarkdyToUrlHash(code);
        const base = shareUrl ?? MARKDY_PLAYGROUND_URL;
        await navigator.clipboard.writeText(`${base}#code=${hash}`);
        flashControlState(button, {
          icon: ICONS.check,
          label: "Copied",
          title: "Share link copied to clipboard",
          duration: 1500,
        });
      } catch (error) {
        onWarning({ severity: "warning", message: `Share link failed: ${String(error)}`, line: 0 });
        flashControlState(button, {
          label: "Failed",
          title: "Failed to copy share link",
          stateClass: "markdy-btn-failed",
          duration: 2000,
        });
      }
    });
    toolbar.appendChild(button);
  }

  function mountThemeControl(toolbar: HTMLElement): void {
    if (!themeButton) return;
    const button = makeControlButton("Theme", "Toggle theme palette", ICONS.theme);
    button.className = "markdy-control-theme";
    button.addEventListener("click", () => {
      // Cycle through all Markdy themes in a natural and clean order:
      const ALL_THEMES = [
        "doodle",
        "paper",
        "editorial",
        "sketchy",
        "ink",
        "nebula",
        "midnight",
        "blueprint",
        "graphite",
        "terminal",
      ];
      const currentName = plan.theme.name || "paper";
      const currentIndex = ALL_THEMES.indexOf(currentName);
      const nextTheme = ALL_THEMES[(currentIndex + 1) % ALL_THEMES.length];

      manualThemeOverride = true;

      flashControlState(button, {
        title: `Theme: ${nextTheme}`,
        duration: 900,
      });
      diagram.setTheme(nextTheme);
      container.dispatchEvent(
        new CustomEvent("markdy-theme-switch", {
          bubbles: true,
          detail: { theme: nextTheme },
        }),
      );
    });
    toolbar.appendChild(button);
  }

  /** Lightweight client-side syntax tinting without importing a full highlighter. */
  function tintCode(raw: string): string {
    return raw
      .split("\n")
      .map((line) => {
        if (/^\s*\/\//.test(line)) return `<span class="t-comment">${escHtml(line)}</span>`;

        const keyword = line.match(
          /^(\s*)(scene|beat|group|player|show|frame|glow|focus|layout|edge|annotation|start|end|decision|service|browser|gateway|database|cache|queue|worker|function|pod|user|client|hub|station|metric|mobile)\b/,
        );
        const prefix = keyword
          ? `${escHtml(keyword[1])}<span class="t-keyword">${keyword[2]}</span>`
          : "";
        return prefix + tintInlineCode(line.slice(keyword?.[0].length ?? 0));
      })
      .join("\n");
  }

  function tintInlineCode(raw: string): string {
    const tokenPattern = /"[^"]*"|->|<-|~>|--|<~|\b\d[\d.]*(?:ms|px|s)?\b/g;
    let output = "";
    let cursor = 0;

    for (const match of raw.matchAll(tokenPattern)) {
      const token = match[0];
      const index = match.index ?? 0;
      output += escHtml(raw.slice(cursor, index));
      if (token.startsWith('"')) {
        output += `"<span class="t-string">${escHtml(token.slice(1, -1))}</span>"`;
      } else if (/^\d/.test(token)) {
        output += `<span class="t-number">${token}</span>`;
      } else {
        output += `<span class="t-edge">${escHtml(token)}</span>`;
      }
      cursor = index + token.length;
    }

    return output + escHtml(raw.slice(cursor));
  }

  function escHtml(str: string): string {
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function mountCodeControl(toolbar: HTMLElement): void {
    if (!codeButton) return;
    const button = makeControlButton("Code", "View MarkdyScript source", ICONS.code);
    button.className = "markdy-control-code";
    button.setAttribute("aria-haspopup", "dialog");
    button.setAttribute("aria-expanded", "false");

    button.addEventListener("click", () => {
      closeCodePanel?.();

      const previousActiveElement = document.activeElement as HTMLElement | null;
      button.setAttribute("aria-expanded", "true");

      const overlay = document.createElement("div");
      overlay.className = "markdy-code-panel-overlay";
      overlay.setAttribute("role", "dialog");
      overlay.setAttribute("aria-modal", "true");
      overlay.setAttribute("aria-label", "MarkdyScript source code");

      const panel = document.createElement("div");
      panel.className = "markdy-code-panel";

      // ── Header ─────────────────────────────────────────────────────────
      const header = document.createElement("div");
      header.className = "markdy-code-panel__header";

      const title = document.createElement("div");
      title.className = "markdy-code-panel__title";
      title.textContent = "MarkdyScript source";

      const actions = document.createElement("div");
      actions.className = "markdy-code-panel__actions";

      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "markdy-code-panel__copy";
      copyBtn.textContent = "Copy";
      copyBtn.setAttribute("aria-label", "Copy source code to clipboard");
      copyBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(code);
          copyBtn.textContent = "Copied ✓";
          setTimeout(() => { copyBtn.textContent = "Copy"; }, 1800);
        } catch {
          copyBtn.textContent = "Failed";
          setTimeout(() => { copyBtn.textContent = "Copy"; }, 1800);
        }
      });

      const playgroundBtn = document.createElement("a");
      playgroundBtn.className = "markdy-code-panel__playground";
      playgroundBtn.href = `${shareUrl ?? MARKDY_PLAYGROUND_URL}#code=${encodeCodeForPlaygroundHash(code)}`;
      playgroundBtn.target = "_blank";
      playgroundBtn.rel = "noopener noreferrer";
      playgroundBtn.textContent = "Open in Studio ↗";
      playgroundBtn.setAttribute("aria-label", "Open diagram in Markdy Studio playground");

      const closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.className = "markdy-code-panel__close";
      closeBtn.textContent = "✕ Close";
      closeBtn.setAttribute("aria-label", "Close code panel");

      actions.append(copyBtn, playgroundBtn, closeBtn);
      header.append(title, actions);

      // ── Body ───────────────────────────────────────────────────────────
      const body = document.createElement("div");
      body.className = "markdy-code-panel__body";

      const pre = document.createElement("pre");
      pre.className = "markdy-code-panel__pre";
      pre.innerHTML = tintCode(code);
      body.appendChild(pre);

      panel.append(header, body);
      overlay.appendChild(panel);
      const mountHost = document.fullscreenElement ?? document.body;
      mountHost.appendChild(overlay);

      const prevOverflow = typeof document !== "undefined" ? document.body.style.overflow : "";
      if (typeof document !== "undefined" && !document.fullscreenElement) {
        document.body.style.overflow = "hidden";
      }

      // Focus the close button for keyboard accessibility.
      closeBtn.focus();

      let closing = false;
      function removePanel(): void {
        document.removeEventListener("keydown", handleEscape);
        if (typeof document !== "undefined" && !document.fullscreenElement) {
          document.body.style.overflow = prevOverflow;
        }
        button.setAttribute("aria-expanded", "false");
        overlay.remove();
        previousActiveElement?.focus?.();
        if (closeCodePanel === removePanel) closeCodePanel = null;
      }

      function closePanel(): void {
        if (closing) return;
        closing = true;
        button.setAttribute("aria-expanded", "false");
        overlay.dataset.closing = "1";
        document.removeEventListener("keydown", handleEscape);
        let cleaned = false;
        const doClean = () => {
          if (cleaned) return;
          cleaned = true;
          removePanel();
        };
        overlay.addEventListener("animationend", doClean, { once: true });
        setTimeout(doClean, 200);
      }

      closeBtn.addEventListener("click", closePanel);
      // Click on backdrop (outside the panel card) closes the panel.
      overlay.addEventListener("click", (e) => {
        if (e.target === overlay) closePanel();
      });
      // Escape key closes the panel.
      function handleEscape(e: KeyboardEvent): void {
        if (e.key === "Escape") closePanel();
      }
      document.addEventListener("keydown", handleEscape);
      closeCodePanel = removePanel;
    });

    toolbar.appendChild(button);
  }

  function mountInteractControl(_toolbar: HTMLElement): void {
    // Deprecated: Hand button is removed from player toolbar.
    // Interactive mode (pan, zoom, pinch, drag) is now automatically unified with Fullscreen.
  }

  function mountFitControl(toolbar: HTMLElement): void {
    mountInteractControl(toolbar);
  }

  let controlsResetViewButton: HTMLButtonElement | null = null;

  function mountResetViewControl(toolbar: HTMLElement): void {
    if (!resetViewButton && !fullscreenButton) return;
    const button = makeControlButton("Reset", "Reset diagram view", ICONS.resetView);
    button.className = "markdy-control-reset-view";
    button.style.display = "none";
    button.addEventListener("click", resetViewportTransform);
    controlsResetViewButton = button;
    toolbar.appendChild(button);
  }

  let removeFullscreenListeners: (() => void) | null = null;
  let syncFullscreenHandler: ((isFull?: boolean) => void) | null = null;
  let fullscreenControlEl: HTMLElement | null = null;

  function mountFullscreenControl(parent: HTMLElement = container): void {
    if (!fullscreenButton) return;
    const button = makeControlButton("Full", "Toggle fullscreen view", ICONS.fullscreen);
    button.className = "markdy-control-fullscreen";
    button.setAttribute("aria-pressed", "false");
    button.style.touchAction = "manipulation";

    const host = container;
    let isPseudoFull = false;
    let originalBodyOverflow: string | null = null;
    let originalHtmlOverflow: string | null = null;

    function isNativeFullscreenSupported(): boolean {
      if (typeof document === "undefined") return false;
      // iOS WebKit on iPhone, iPad, and iPod does not support Fullscreen API on standard DOM elements
      if (
        typeof navigator !== "undefined" &&
        (/iPhone|iPad|iPod/i.test(navigator.userAgent) ||
          (navigator.platform === "MacIntel" && (navigator.maxTouchPoints || 0) > 1))
      ) {
        return false;
      }
      return Boolean(
        document.fullscreenEnabled ||
        (document as any).webkitFullscreenEnabled ||
        (document as any).mozFullScreenEnabled ||
        (document as any).msFullscreenEnabled
      );
    }

    function syncFullscreenState(explicitFull?: boolean | Event): void {
      const isFull =
        typeof explicitFull === "boolean"
          ? explicitFull
          : isPseudoFull ||
            document.fullscreenElement === host ||
            document.fullscreenElement === viewport ||
            (document as any).webkitFullscreenElement === host ||
            (document as any).webkitFullscreenElement === viewport ||
            (document as any).mozFullScreenElement === host ||
            (document as any).msFullscreenElement === host;

      button.setAttribute("aria-pressed", isFull ? "true" : "false");
      button.title = isFull ? "Exit fullscreen" : "Toggle fullscreen view";
      button.innerHTML = isFull
        ? `${ICONS.fullscreenExit}<span class="markdy-btn-label">Exit</span>`
        : `${ICONS.fullscreen}<span class="markdy-btn-label">Full</span>`;

      if (isFull) {
        host.classList.add("markdy-fullscreen-host");
        if (isPseudoFull) {
          host.classList.add("markdy--pseudo-fullscreen");
          if (typeof document !== "undefined") {
            if (document.documentElement && originalHtmlOverflow === null) {
              originalHtmlOverflow = document.documentElement.style.overflow;
              document.documentElement.style.overflow = "hidden";
            }
            if (document.body && originalBodyOverflow === null) {
              originalBodyOverflow = document.body.style.overflow;
              document.body.style.overflow = "hidden";
            }
          }
        }
        toggleInteract(true);
        if (controlsResetViewButton) {
          controlsResetViewButton.style.setProperty("display", "inline-flex", "important");
        }
      } else {
        host.classList.remove("markdy-fullscreen-host");
        host.classList.remove("markdy--pseudo-fullscreen");
        if (typeof document !== "undefined") {
          if (document.documentElement && originalHtmlOverflow !== null) {
            document.documentElement.style.overflow = originalHtmlOverflow;
            originalHtmlOverflow = null;
          }
          if (document.body && originalBodyOverflow !== null) {
            document.body.style.overflow = originalBodyOverflow;
            originalBodyOverflow = null;
          }
        }
        toggleInteract(false);
        if (controlsResetViewButton) {
          controlsResetViewButton.style.setProperty("display", "none", "important");
        }
      }

      // Re-sync controls and transforms
      requestAnimationFrame(() => {
        scaleScene();
        applyViewportTransform();
        syncControls();
      });
      setTimeout(() => {
        scaleScene();
        applyViewportTransform();
        syncControls();
      }, 120);
    }

    syncFullscreenHandler = (isFull?: boolean) => syncFullscreenState(isFull);

    async function toggleFullscreen(): Promise<void> {
      try {
        const isCurrentlyFull =
          button.getAttribute("aria-pressed") === "true" ||
          isPseudoFull ||
          document.fullscreenElement === host ||
          document.fullscreenElement === viewport ||
          (document as any).webkitFullscreenElement === host ||
          (document as any).webkitFullscreenElement === viewport ||
          (document as any).mozFullScreenElement === host ||
          (document as any).msFullscreenElement === host;

        if (onFullscreen) {
          onFullscreen(!isCurrentlyFull);
          return;
        }

        if (!isCurrentlyFull) {
          let enteredNative = false;
          if (isNativeFullscreenSupported()) {
            const req =
              host.requestFullscreen?.bind(host) ||
              (host as any).webkitRequestFullscreen?.bind(host) ||
              (host as any).mozRequestFullScreen?.bind(host) ||
              (host as any).msRequestFullscreen?.bind(host) ||
              viewport.requestFullscreen?.bind(viewport) ||
              (viewport as any).webkitRequestFullscreen?.bind(viewport);

            if (req) {
              try {
                const res = req();
                if (res && typeof res.then === "function") {
                  await res;
                }
                enteredNative = Boolean(
                  document.fullscreenElement === host ||
                  document.fullscreenElement === viewport ||
                  (document as any).webkitFullscreenElement === host ||
                  (document as any).webkitFullscreenElement === viewport ||
                  (document as any).mozFullScreenElement === host ||
                  (document as any).msFullscreenElement === host
                );
              } catch {
                enteredNative = false;
              }
            }
          }

          if (!enteredNative) {
            isPseudoFull = true;
            syncFullscreenState();
          }
        } else {
          if (isPseudoFull) {
            isPseudoFull = false;
            syncFullscreenState();
          } else {
            const exit =
              document.exitFullscreen?.bind(document) ||
              (document as any).webkitExitFullscreen?.bind(document) ||
              (document as any).mozCancelFullScreen?.bind(document) ||
              (document as any).msExitFullscreen?.bind(document);

            if (exit) {
              try {
                const res = exit();
                if (res && typeof res.then === "function") {
                  await res;
                }
              } catch {
                // ignore
              }
            }
            isPseudoFull = false;
            syncFullscreenState();
          }
        }
      } catch {
        if (!isPseudoFull) {
          isPseudoFull = true;
          syncFullscreenState();
        } else {
          isPseudoFull = false;
          syncFullscreenState();
        }
      }
    }

    button.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleFullscreen();
    });

    const handleEscKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isPseudoFull) {
        isPseudoFull = false;
        syncFullscreenState();
      }
    };

    document.addEventListener("fullscreenchange", syncFullscreenState);
    document.addEventListener("webkitfullscreenchange", syncFullscreenState);
    document.addEventListener("mozfullscreenchange", syncFullscreenState);
    document.addEventListener("MSFullscreenChange", syncFullscreenState);
    window.addEventListener("keydown", handleEscKey);

    removeFullscreenListeners = () => {
      syncFullscreenHandler = null;
      document.removeEventListener("fullscreenchange", syncFullscreenState);
      document.removeEventListener("webkitfullscreenchange", syncFullscreenState);
      document.removeEventListener("mozfullscreenchange", syncFullscreenState);
      document.removeEventListener("MSFullscreenChange", syncFullscreenState);
      window.removeEventListener("keydown", handleEscKey);
      if (typeof document !== "undefined") {
        if (originalHtmlOverflow !== null && document.documentElement) {
          document.documentElement.style.overflow = originalHtmlOverflow;
          originalHtmlOverflow = null;
        }
        if (originalBodyOverflow !== null && document.body) {
          document.body.style.overflow = originalBodyOverflow;
          originalBodyOverflow = null;
        }
      }
      if (isPseudoFull) {
        isPseudoFull = false;
        host.classList.remove("markdy--pseudo-fullscreen");
        host.classList.remove("markdy-fullscreen-host");
      }
      if (fullscreenControlEl?.parentNode) {
        fullscreenControlEl.parentNode.removeChild(fullscreenControlEl);
      }
      fullscreenControlEl = null;
    };

    fullscreenControlEl = button;
    parent.appendChild(button);
  }

  function handleKeyDown(event: KeyboardEvent): void {
    const target = event.target as HTMLElement | null;
    if (
      target instanceof HTMLInputElement ||
      target instanceof HTMLTextAreaElement ||
      target instanceof HTMLSelectElement ||
      target?.isContentEditable
    ) {
      return;
    }

    switch (event.key) {
      case "ArrowRight":
      case "PageDown":
        event.preventDefault();
        diagram.nextBeat();
        break;
      case "ArrowLeft":
      case "PageUp":
        event.preventDefault();
        diagram.prevBeat();
        break;
      case " ":
        event.preventDefault();
        togglePlayback();
        break;
      case "Home":
        event.preventDefault();
        diagram.seek(0);
        break;
      default:
    }
  }

  function mountControls(): void {
    const toolbar = document.createElement("div");
    toolbar.className = "markdy-controls";
    toolbar.setAttribute("role", "toolbar");
    toolbar.setAttribute("aria-label", "Diagram controls");
    Object.assign(toolbar.style, {
      position: "absolute",
      bottom: "8px",
      left: "8px",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "flex-start",
      gap: "3px",
      zIndex: "50",
      pointerEvents: "auto",
    });
    for (const eventName of [
      "click",
      "dblclick",
      "pointerdown",
      "pointermove",
      "pointerup",
      "pointercancel",
      "wheel",
      "mousedown",
      "mouseup",
      "touchstart",
      "touchend",
    ]) {
      toolbar.addEventListener(eventName, (event) => event.stopPropagation());
    }

    if (seekBar) {
      mountScrubber(toolbar);
    }

    // Tools Group
    const toolsGroup = document.createElement("div");
    toolsGroup.className = "markdy-controls-group markdy-controls-tools";

    if (speedControls) {
      const speedGroup = document.createElement("div");
      speedGroup.className = "markdy-speed-group";
      mountSpeedControls(speedGroup);
      toolsGroup.appendChild(speedGroup);
    }

    if (resetViewButton) {
      if (toolsGroup.children.length > 0) {
        const divider = document.createElement("div");
        divider.className = "markdy-control-divider";
        toolsGroup.appendChild(divider);
      }
      mountResetViewControl(toolsGroup);
    }

    if (fullscreenButton) {
      mountFullscreenControl(container);
    }

    if (svgButton || gifButton || shareButton || codeButton || themeButton) {
      if (toolsGroup.children.length > 0) {
        const divider = document.createElement("div");
        divider.className = "markdy-control-divider markdy-control-divider-secondary";
        toolsGroup.appendChild(divider);
      }
      const secondaryGroup = document.createElement("div");
      secondaryGroup.className = "markdy-controls-group markdy-controls-secondary";
      mountThemeControl(secondaryGroup);
      mountSvgControl(secondaryGroup);
      mountGifControl(secondaryGroup);
      mountShareControl(secondaryGroup);
      mountCodeControl(secondaryGroup);
      toolsGroup.appendChild(secondaryGroup);
    }

    if (toolsGroup.children.length > 0) toolbar.appendChild(toolsGroup);

    ensureFooter().insertBefore(toolbar, badge);
    syncControls();
  }

  viewport.style.cursor = interactActive ? "grab" : (clickToPlay ? "pointer" : "default");
  viewport.style.touchAction = interactActive ? "none" : (scrollableViewport ? "pan-x pan-y" : "auto");
  if (allowZoom || fullscreenButton) viewport.addEventListener("wheel", handleViewportWheel, { passive: false });
  if (allowPan || fullscreenButton) {
    viewport.addEventListener("pointerdown", handleViewportPointerDown);
    viewport.addEventListener("pointermove", handleViewportPointerMove);
    viewport.addEventListener("pointerup", handleViewportPointerEnd);
    viewport.addEventListener("pointercancel", handleViewportPointerEnd);
  }
  if (doubleClickToReset || fullscreenButton) viewport.addEventListener("dblclick", handleViewportDoubleClick);
  if (showControls) mountControls();
  if (clickToPlay) {
    viewport.addEventListener("click", () => {
      if (suppressNextClick) {
        suppressNextClick = false;
        return;
      }
      togglePlayback();
    });
  }

  if (keyboardShortcuts && typeof window !== "undefined") {
    window.addEventListener("keydown", handleKeyDown);
  }

  scaleScene();
  if (autoplay) diagram.play();
  return diagram;
}
