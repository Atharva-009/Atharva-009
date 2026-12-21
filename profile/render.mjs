import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import * as simpleIcons from "simple-icons";
import subsetFont from "subset-font";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const CONFIG_PATH = path.join(__dirname, "config.json");
const DATA_PATH = path.join(__dirname, "data", "github.json");
const CARDS_DIR = path.join(__dirname, "cards");
const README_PATH = path.join(ROOT_DIR, "README.md");

const FONT_REGULAR_PATH = path.join(
  ROOT_DIR,
  "node_modules",
  "@fontsource",
  "jetbrains-mono",
  "files",
  "jetbrains-mono-latin-400-normal.woff2"
);
const FONT_BOLD_PATH = path.join(
  ROOT_DIR,
  "node_modules",
  "@fontsource",
  "jetbrains-mono",
  "files",
  "jetbrains-mono-latin-700-normal.woff2"
);

// ---------------------------------------------------------------------------
// 5x7 Pixel Bitmap Font (for Header Name Grid)
// ---------------------------------------------------------------------------
const PIXEL_FONT_5X7 = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01111", "10000", "10000", "10111", "10001", "10001", "01110"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
  J: ["00111", "00010", "00010", "00010", "10010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  "0": ["01110", "10011", "10101", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "10000", "11110", "00001", "00001", "11110"],
  "6": ["01110", "10000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00001", "01110"],
  "-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
};

// Custom line icons when simple-icons doesn't ship a glyph
const CUSTOM_ICONS = {
  restapi: {
    type: "stroke",
    viewBox: "0 0 24 24",
    body: `<path d="M8 6L3 12l5 6M16 6l5 6-5 6M13.5 5l-3 14" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" fill="none"/>`,
  },
  jwt: {
    type: "stroke",
    viewBox: "0 0 24 24",
    body: `<path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z" stroke-linejoin="round" stroke-width="1.9" fill="none"/><circle cx="12" cy="11" r="2" stroke-width="1.8" fill="none"/><path d="M12 13v3" stroke-linecap="round" stroke-width="1.9" fill="none"/>`,
  },
  linkedin: {
    type: "stroke",
    viewBox: "0 0 24 24",
    body: `<rect x="3" y="3" width="18" height="18" rx="3.5" stroke-width="1.9" fill="none"/><path d="M8 10.5V17M8 7.2v.1M12 17v-6.5M12 13c0-1.6 1.2-2.7 2.8-2.7 1.5 0 2.2 1 2.2 2.7V17" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9" fill="none"/>`,
  },
  email: {
    type: "stroke",
    viewBox: "0 0 24 24",
    body: `<rect x="3" y="5" width="18" height="14" rx="2.5" stroke-width="1.9" fill="none"/><path d="M3.8 6.5L12 13l8.2-6.5" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9" fill="none"/>`,
  },
  java: {
    type: "stroke",
    viewBox: "0 0 24 24",
    body: `<path d="M6 12h10v3.5a4.5 4.5 0 0 1-4.5 4.5h-1A4.5 4.5 0 0 1 6 15.5V12z" stroke-linejoin="round" stroke-width="1.9" fill="none"/><path d="M16 13h1.8a2.2 2.2 0 0 1 0 4.4H16" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9" fill="none"/><path d="M4.5 21.5h13" stroke-linecap="round" stroke-width="1.8" fill="none"/><path d="M9.5 8.5c0-1.4 1.3-1.8 1.3-3.2M13.5 8.5c0-1.4 1.3-1.8 1.3-3.2" stroke-linecap="round" stroke-width="1.7" fill="none"/>`,
  },
  vscode: {
    type: "stroke",
    viewBox: "0 0 24 24",
    body: `<path d="M17.5 3.2L8.2 12l9.3 8.8 3.3-1.5V4.7l-3.3-1.5z" stroke-linejoin="round" stroke-width="1.8" fill="none"/><path d="M17.5 3.2L4.2 15.2l-1.5-1.4 3.8-3.8L2.7 6.2l1.5-1.4L17.5 16.8" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" fill="none"/><path d="M17.5 3.2v17.6" stroke-width="1.6" fill="none"/>`,
  },
};

// ---------------------------------------------------------------------------
// Utility helpers
// ---------------------------------------------------------------------------
function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function shortHash(text) {
  return crypto.createHash("sha1").update(String(text)).digest("hex").slice(0, 7);
}

function seededRandom(seed) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function f2(n) {
  return Number(n).toFixed(2).replace(/\.00$/, "");
}

function pct(n) {
  return `${f2(n)}%`;
}

function formatNum(n) {
  return Number(n ?? 0).toLocaleString("en-US");
}

function wrapText(text, maxChars) {
  const words = String(text ?? "").trim().split(/\s+/);
  const lines = [];
  let cur = "";
  for (const w of words) {
    if (!cur) {
      cur = w;
    } else if (cur.length + 1 + w.length <= maxChars) {
      cur += " " + w;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatDateShort(iso) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return `${MONTH_NAMES[m - 1]} ${d}, ${y}`;
}

function formatDateMini(iso) {
  if (!iso) return "";
  const [, m, d] = iso.split("-").map(Number);
  if (!m || !d) return iso;
  return `${MONTH_NAMES[m - 1]} ${d}`;
}

function resolveIcon(iconKey, color, size = 34) {
  if (!iconKey) return "";
  if (iconKey.startsWith("custom:")) {
    const key = iconKey.slice("custom:".length);
    const custom = CUSTOM_ICONS[key];
    if (!custom) return "";
    return `<g stroke="${color}" color="${color}" transform="scale(${f2(size / 24)})">${custom.body}</g>`;
  }
  const prop = "si" + iconKey.charAt(0).toUpperCase() + iconKey.slice(1).toLowerCase();
  const icon = simpleIcons[prop];
  if (!icon) {
    console.warn(`Warning: simple-icons missing '${iconKey}' (${prop}), falling back to square glyph.`);
    return `<rect x="2" y="2" width="${size - 4}" height="${size - 4}" rx="4" fill="none" stroke="${color}" stroke-width="2"/><rect x="${f2(size * 0.3)}" y="${f2(size * 0.3)}" width="${f2(size * 0.4)}" height="${f2(size * 0.4)}" rx="2" fill="${color}"/>`;
  }
  return `<g fill="${color}" transform="scale(${f2(size / 24)})"><path d="${icon.path}"/></g>`;
}

// ---------------------------------------------------------------------------
// Font subsetting (JetBrains Mono regular + bold, base64 WOFF2)
// ---------------------------------------------------------------------------
let fontRegularBuf = null;
let fontBoldBuf = null;

async function loadFonts() {
  if (!fontRegularBuf) fontRegularBuf = await fs.readFile(FONT_REGULAR_PATH);
  if (!fontBoldBuf) fontBoldBuf = await fs.readFile(FONT_BOLD_PATH);
}

async function buildFontFaceCss(charsRaw) {
  await loadFonts();
  // Always keep space + deduplicate
  const uniqueChars = [...new Set([" ", ...String(charsRaw)])].join("");
  const [subReg, subBold] = await Promise.all([
    subsetFont(fontRegularBuf, uniqueChars, { targetFormat: "woff2" }),
    subsetFont(fontBoldBuf, uniqueChars, { targetFormat: "woff2" }),
  ]);
  return [
    `@font-face{font-family:'JetBrains Mono';font-style:normal;font-weight:400;src:url(data:font/woff2;base64,${Buffer.from(subReg).toString("base64")}) format('woff2');}`,
    `@font-face{font-family:'JetBrains Mono';font-style:normal;font-weight:700;src:url(data:font/woff2;base64,${Buffer.from(subBold).toString("base64")}) format('woff2');}`,
  ].join("\n");
}

function collectVisibleText(svgBody) {
  const withoutTags = svgBody.replace(/<style[\s\S]*?<\/style>/gi, "");
  let text = "";
  const re = /<text\b[^>]*>([\s\S]*?)<\/text>/gi;
  let m;
  while ((m = re.exec(withoutTags)) !== null) {
    const inner = m[1]
      .replace(/<[^>]+>/g, "")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'");
    text += inner;
  }
  return text;
}

async function wrapSvg({ width, height, title, palette, styles, defs = "", body }) {
  const chars = collectVisibleText(body);
  const fontCss = await buildFontFaceCss(chars);
  const baseCss = `
${fontCss}
text {
  font-family: 'JetBrains Mono', monospace;
  user-select: none;
}
.mono-bold { font-weight: 700; }
.mono-reg { font-weight: 400; }
@media (prefers-reduced-motion: reduce) {
  * {
    animation: none !important;
  }
}
`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${esc(title)}">
  <title>${esc(title)}</title>
  <style>${baseCss}${styles}</style>
  ${defs ? `<defs>${defs}</defs>` : ""}
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="16" fill="${palette.card}" stroke="${palette.border}" stroke-width="1"/>
  ${body}
</svg>
`;
}

function sampleBadge(x, y, palette, anchor = "end") {
  const w = 96;
  const h = 22;
  const rectX = anchor === "end" ? x - w : x;
  return `<g>
    <rect x="${rectX}" y="${y}" width="${w}" height="${h}" rx="5" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>
    <rect x="${rectX + 8}" y="${y + 7}" width="8" height="8" rx="2" fill="${palette.squares[3]}"/>
    <text x="${rectX + 22}" y="${y + 15}" font-size="10.5" fill="${palette.muted}">Sample data</text>
  </g>`;
}

// ---------------------------------------------------------------------------
// Data loading + deterministic Sample Data fallback (never disguised as real)
// ---------------------------------------------------------------------------
function generateSampleData() {
  const rand = seededRandom("Atharva-009-sample-calendar-2026");
  const end = new Date("2026-12-21T00:00:00Z");
  // Start on the Sunday 52 weeks before
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - 364);
  const startDow = start.getUTCDay();
  start.setUTCDate(start.getUTCDate() - startDow);

  const weeks = [];
  let cursor = new Date(start);
  let totalContributions = 0;
  let dayIdx = 0;

  while (cursor <= end) {
    const days = [];
    for (let d = 0; d < 7; d++) {
      if (cursor > end) break;
      const iso = cursor.toISOString().slice(0, 10);
      // Carve one clear 18-day streak in Nov, a 6-day current streak, and realistic pattern
      const inLongest = iso >= "2026-10-12" && iso <= "2026-10-29";
      const inCurrent = iso >= "2026-12-16" && iso <= "2026-12-21";
      let count = 0;
      if (inLongest) {
        count = 2 + Math.floor(rand() * 7);
      } else if (inCurrent) {
        count = 2 + Math.floor(rand() * 6);
      } else {
        const wave = 0.5 + 0.5 * Math.sin(dayIdx / 24);
        const r = rand();
        if (r < 0.42 - wave * 0.14) count = 0;
        else if (r < 0.72) count = 1 + Math.floor(rand() * 2);
        else if (r < 0.9) count = 3 + Math.floor(rand() * 3);
        else count = 6 + Math.floor(rand() * 5);
      }
      totalContributions += count;
      days.push({
        date: iso,
        contributionCount: count,
        contributionLevel:
          count === 0 ? "NONE" : count <= 2 ? "FIRST_QUARTILE" : count <= 4 ? "SECOND_QUARTILE" : count <= 6 ? "THIRD_QUARTILE" : "FOURTH_QUARTILE",
      });
      cursor.setUTCDate(cursor.getUTCDate() + 1);
      dayIdx++;
    }
    weeks.push({ contributionDays: days });
  }

  return {
    isSample: true,
    fetchedAt: null,
    stats: {
      commits: 248,
      prs: 19,
      issues: 14,
      stars: 8,
      repos: 4,
      followers: 1,
      forks: 2,
      reviews: 6,
    },
    calendar: {
      totalContributions,
      weeks,
    },
    languages: [
      { name: "JavaScript", size: 48000, color: null },
      { name: "CSS", size: 22000, color: null },
      { name: "HTML", size: 17000, color: null },
      { name: "C", size: 9000, color: null },
      { name: "R", size: 4000, color: null },
    ],
  };
}

async function loadGitHubData() {
  try {
    const raw = await fs.readFile(DATA_PATH, "utf8");
    const parsed = JSON.parse(raw);
    if (parsed && parsed.calendar && parsed.stats && Array.isArray(parsed.languages)) {
      console.log(`Loaded fetched GitHub data from ${DATA_PATH} (isSample: ${Boolean(parsed.isSample)}).`);
      return parsed;
    }
  } catch {
    // Missing file -> fall back cleanly to labeled sample data
  }
  console.log("No profile/data/github.json found — rendering with clearly labeled sample data.");
  return generateSampleData();
}

function computeStreaks(weeks) {
  const days = weeks.flatMap((w) => w.contributionDays ?? []).sort((a, b) => a.date.localeCompare(b.date));
  let longest = { count: 0, start: null, end: null, dates: new Set() };
  let runCount = 0;
  let runStart = null;
  let runDates = [];

  for (const day of days) {
    if (day.contributionCount > 0) {
      if (runCount === 0) runStart = day.date;
      runCount++;
      runDates.push(day.date);
      if (runCount >= longest.count) {
        longest = {
          count: runCount,
          start: runStart,
          end: day.date,
          dates: new Set(runDates),
        };
      }
    } else {
      runCount = 0;
      runStart = null;
      runDates = [];
    }
  }

  // Current streak: walk backwards from the last day (allow today to be 0 if yesterday had contributions)
  let current = { count: 0, start: null, end: null };
  let idx = days.length - 1;
  if (idx >= 0 && days[idx].contributionCount === 0) {
    idx--;
  }
  if (idx >= 0 && days[idx].contributionCount > 0) {
    current.end = days[idx].date;
    while (idx >= 0 && days[idx].contributionCount > 0) {
      current.start = days[idx].date;
      current.count++;
      idx--;
    }
  }

  const firstDate = days[0]?.date ?? null;
  const lastDate = days[days.length - 1]?.date ?? null;
  return { days, longest, current, firstDate, lastDate };
}

function levelFromCount(count) {
  if (count <= 0) return 0;
  if (count <= 2) return 1;
  if (count <= 4) return 2;
  if (count <= 6) return 3;
  return 4;
}

// ---------------------------------------------------------------------------
// Avatar portrait processing (40x40 rounded squares, 7 accent shades)
// ---------------------------------------------------------------------------
async function buildPortraitGrid(avatarPath) {
  const fullPath = path.resolve(ROOT_DIR, avatarPath);
  const meta = await sharp(fullPath).metadata();
  const w = meta.width ?? 1024;
  const h = meta.height ?? 1024;

  // Tight, balanced crop focused on the face, hair, glasses, headphones & collar
  const side = Math.round(Math.min(w, h) * 0.78);
  const left = Math.round((w - side) / 2);
  const top = Math.round(Math.min(h - side, Math.max(0, h * 0.08)));

  const size = 40;
  const { data } = await sharp(fullPath)
    .extract({ left, top, width: side, height: side })
    .resize(size, size, { fit: "cover", kernel: "lanczos3" })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  // Detect background RGB from corner patches (uniform grey in illustrated avatar)
  const samples = [];
  const sampleCoords = [
    [0, 0], [1, 0], [2, 0], [0, 1], [1, 1],
    [size - 1, 0], [size - 2, 0], [size - 3, 0], [size - 1, 1], [size - 2, 1],
    [0, size - 1], [size - 1, size - 1],
  ];
  for (const [sx, sy] of sampleCoords) {
    const i = (sy * size + sx) * 4;
    samples.push([data[i], data[i + 1], data[i + 2]]);
  }
  const med = (idx) => {
    const arr = samples.map((s) => s[idx]).sort((a, b) => a - b);
    return arr[Math.floor(arr.length / 2)];
  };
  const bg = [med(0), med(1), med(2)];

  const grid = [];
  const fgLums = [];
  for (let y = 0; y < size; y++) {
    const row = [];
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const a = data[i + 3];
      const dist = Math.hypot(r - bg[0], g - bg[1], b - bg[2]);
      const chroma = Math.max(r, g, b) - Math.min(r, g, b);
      // Treat near-background, low-chroma edge/backdrop pixels as empty
      if (a < 64 || (dist < 28 && chroma < 16)) {
        row.push({ empty: true, lum: 0 });
      } else {
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        row.push({ empty: false, lum });
        fgLums.push(lum);
      }
    }
    grid.push(row);
  }

  // Spread foreground luminance across 7 shades with gentle contrast curve
  fgLums.sort((a, b) => a - b);
  const pMin = fgLums[Math.floor(fgLums.length * 0.04)] ?? 0;
  const pMax = fgLums[Math.floor(fgLums.length * 0.96)] ?? 255;
  const span = Math.max(1, pMax - pMin);

  return grid.map((row) =>
    row.map((cell) => {
      if (cell.empty) return -1;
      const t = Math.max(0, Math.min(1, (cell.lum - pMin) / span));
      // 0 = darkest (hair/outlines), 6 = lightest (skin/highlights)
      return Math.min(6, Math.floor(t * 7));
    })
  );
}

// ---------------------------------------------------------------------------
// 1. HEADER CARD (1280 x 420)
// ---------------------------------------------------------------------------
async function renderHeader(config, palette, mode, portraitGrid) {
  const W = 1280;
  const H = 420;
  const dur = 12; // seconds

  // Left: 40x40 portrait rounded squares
  const pSize = 40;
  const pCell = 8;
  const pGap = 1;
  const pPitch = pCell + pGap;
  const pW = pSize * pCell + (pSize - 1) * pGap; // 359
  const pX = 36;
  const pY = Math.round((H - pW) / 2); // 30

  // Portrait palette mapping:
  // light: config.colors.light.portrait is [lightest skin -> darkest hair/outline]
  // dark:  config.colors.dark.portrait  is [darkest hair -> brightest coral/skin]
  const portraitColors =
    mode === "light" ? [...palette.portrait].reverse() : [...palette.portrait];

  const portraitRects = [];
  portraitRects.push(
    `<rect x="${pX - 8}" y="${pY - 8}" width="${pW + 16}" height="${pW + 16}" rx="12" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>`
  );

  // Batch into 16 diagonal ripple wave classes for compact CSS
  const waveCount = 16;
  for (let y = 0; y < pSize; y++) {
    for (let x = 0; x < pSize; x++) {
      const shadeIdx = portraitGrid[y][x];
      const rx = pX + x * pPitch;
      const ry = pY + y * pPitch;
      if (shadeIdx < 0) {
        portraitRects.push(
          `<rect x="${rx}" y="${ry}" width="${pCell}" height="${pCell}" rx="2" fill="${palette.squares[0]}" opacity="0.55"/>`
        );
      } else {
        const fill = portraitColors[shadeIdx];
        const wave = Math.min(waveCount - 1, Math.floor(((x + y) / (2 * (pSize - 1))) * waveCount));
        portraitRects.push(
          `<rect class="pw pw-${wave}" x="${rx}" y="${ry}" width="${pCell}" height="${pCell}" rx="2" fill="${fill}"/>`
        );
      }
    }
  }

  // Right: 5x7 pixel font name on contribution square grid
  const nameWords = config.name.toUpperCase().trim().split(/\s+/);
  const lineStrings = nameWords.length <= 2 ? nameWords : [nameWords.slice(0, -1).join(" "), nameWords[nameWords.length - 1]];

  const measureWord = (str) => Math.max(0, str.length * 6 - 1);
  const maxCols = Math.max(...lineStrings.map(measureWord), 20);
  const gridCols = Math.max(54, maxCols + 6); // wide contribution-graph frame
  const gridRows = lineStrings.length * 7 + (lineStrings.length - 1) + 2; // 17 rows for 2 lines

  const rightX = 434;
  const rightW = W - rightX - 36; // 810
  const maxGridH = 250;
  const nGap = 3;
  const nCellByW = Math.floor((rightW - (gridCols - 1) * nGap) / gridCols);
  const nCellByH = Math.floor((maxGridH - (gridRows - 1) * nGap) / gridRows);
  const nCell = Math.min(nCellByW, nCellByH);
  const nPitch = nCell + nGap;
  const actualGridW = gridCols * nCell + (gridCols - 1) * nGap;
  const actualGridH = gridRows * nCell + (gridRows - 1) * nGap;
  const gX = rightX + Math.round((rightW - actualGridW) / 2);
  const gY = 64;

  // Rasterize name lines into boolean mask
  const nameMask = Array.from({ length: gridRows }, () => Array(gridCols).fill(false));
  lineStrings.forEach((word, lineIdx) => {
    const ww = measureWord(word);
    const startCol = Math.floor((gridCols - ww) / 2);
    const startRow = 1 + lineIdx * 8;
    let col = startCol;
    for (const ch of word) {
      const glyph = PIXEL_FONT_5X7[ch] ?? PIXEL_FONT_5X7[" "];
      for (let gy = 0; gy < 7; gy++) {
        for (let gx = 0; gx < 5; gx++) {
          if (glyph[gy][gx] === "1") {
            const ry = startRow + gy;
            const rx = col + gx;
            if (ry >= 0 && ry < gridRows && rx >= 0 && rx < gridCols) {
              nameMask[ry][rx] = true;
            }
          }
        }
      }
      col += 6;
    }
  });

  const rand = seededRandom(`${config.username}-header-grid`);
  const nameRects = [];
  const nameColWaves = 18;
  const bgColorActive = mode === "light" ? palette.squares[3] : palette.squares[4];
  const sheenColor = mode === "light" ? "#FFFFFF" : "#FFE7E4";
  const clipId = `name-clip-${mode}`;
  const gradId = `name-sheen-${mode}`;

  for (let r = 0; r < gridRows; r++) {
    for (let c = 0; c < gridCols; c++) {
      const x = gX + c * nPitch;
      const y = gY + r * nPitch;
      const isName = nameMask[r][c];
      const rnd = rand();
      const randLevel = rnd < 0.45 ? 0 : rnd < 0.72 ? 1 : rnd < 0.88 ? 2 : rnd < 0.96 ? 3 : 4;
      const randFill = palette.squares[randLevel];

      if (isName) {
        const wIdx = Math.min(nameColWaves - 1, Math.floor((c / (gridCols - 1)) * nameColWaves));
        // Base random square underneath so during build/clear it starts as a random contrib graph
        nameRects.push(
          `<rect class="ng-bg" x="${x}" y="${y}" width="${nCell}" height="${nCell}" rx="3" fill="${randFill}"/>`
        );
        // Bright name square layered on top lighting up left-to-right
        nameRects.push(
          `<rect class="ns ns-${wIdx}" x="${x}" y="${y}" width="${nCell}" height="${nCell}" rx="3" fill="${bgColorActive}"/>`
        );
      } else {
        // Subtle random background square that quiets down while name is lit
        const bgColor = randLevel === 0 ? palette.squares[0] : palette.squares[Math.min(2, randLevel)];
        const cls = randLevel === 0 ? "ng-bg0" : "bg-sq";
        if (randLevel > 0) {
          nameRects.push(
            `<rect x="${x}" y="${y}" width="${nCell}" height="${nCell}" rx="3" fill="${palette.squares[0]}"/>`
          );
        }
        nameRects.push(
          `<rect class="${cls}" x="${x}" y="${y}" width="${nCell}" height="${nCell}" rx="3" fill="${bgColor}"/>`
        );
      }
    }
  }

  // Build clipPath containing ONLY the name squares so the light sweep hugs the letters
  const clipRects = [];
  for (let r = 0; r < gridRows; r++) {
    for (let c = 0; c < gridCols; c++) {
      if (nameMask[r][c]) {
        clipRects.push(`<rect x="${gX + c * nPitch}" y="${gY + r * nPitch}" width="${nCell}" height="${nCell}" rx="3"/>`);
      }
    }
  }

  // Generate CSS keyframes
  let styles = `
.pw { transform-box: fill-box; transform-origin: center; }
.ns { transform-box: fill-box; transform-origin: center; }
.bg-sq { opacity: 0.22; }
@media (prefers-reduced-motion: no-preference) {
  @keyframes pPop {
    0%, 2% { opacity: 0; transform: scale(0.35); }
    9%, 85% { opacity: 1; transform: scale(1); }
    94%, 100% { opacity: 0; transform: scale(0.45); }
  }
  @keyframes nLit {
    0%, 3% { opacity: 0; transform: scale(0.5); }
    9%, 84% { opacity: 1; transform: scale(1); }
    92%, 100% { opacity: 0; transform: scale(0.5); }
  }
  @keyframes bgQuiet {
    0%, 5% { opacity: 0.9; }
    16%, 82% { opacity: 0.16; }
    92%, 100% { opacity: 0.9; }
  }
  @keyframes sheenSweep {
    0%, 26% { transform: translateX(-220px) skewX(-18deg); opacity: 0; }
    30% { opacity: 0.72; }
    48% { transform: translateX(${actualGridW + 220}px) skewX(-18deg); opacity: 0.72; }
    52%, 100% { transform: translateX(${actualGridW + 260}px) skewX(-18deg); opacity: 0; }
  }
  @keyframes pulseDot {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.35; }
  }
  .bg-sq { animation: bgQuiet ${dur}s ease-in-out infinite both; }
  .sheen { animation: sheenSweep ${dur}s ease-in-out infinite both; }
  .dot-live { animation: pulseDot 2.4s ease-in-out infinite; }
`;
  for (let i = 0; i < waveCount; i++) {
    const delay = f2(i * 0.085);
    styles += `  .pw-${i} { animation: pPop ${dur}s cubic-bezier(.22,1,.36,1) ${delay}s infinite both; }\n`;
  }
  for (let i = 0; i < nameColWaves; i++) {
    const delay = f2(0.45 + i * 0.095);
    styles += `  .ns-${i} { animation: nLit ${dur}s cubic-bezier(.22,1,.36,1) ${delay}s infinite both; }\n`;
  }
  styles += `}\n`;
  styles += `.sheen { opacity: 0; transform-box: fill-box; transform-origin: center; }\n`;

  const defs = `
    <clipPath id="${clipId}">${clipRects.join("")}</clipPath>
    <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${sheenColor}" stop-opacity="0"/>
      <stop offset="45%" stop-color="${sheenColor}" stop-opacity="0.72"/>
      <stop offset="55%" stop-color="${sheenColor}" stop-opacity="0.72"/>
      <stop offset="100%" stop-color="${sheenColor}" stop-opacity="0"/>
    </linearGradient>
  `;

  const infoY = gY + actualGridH + 34;
  const textX = rightX + 18;
  const textRight = W - 44;
  const body = `
    ${portraitRects.join("")}
    <g>
      <rect x="${textX}" y="28" width="10" height="10" rx="2" fill="${palette.squares[3]}"/>
      <text x="${textX + 18}" y="37" font-size="13" fill="${palette.muted}">$ whoami  //  <tspan fill="${palette.text}" class="mono-bold">@${esc(config.username)}</tspan></text>
      <text x="${textRight}" y="37" font-size="12" fill="${palette.muted}" text-anchor="end">40x40 portrait</text>
    </g>
    <rect x="${textX - 6}" y="${gY - 8}" width="${textRight - textX + 12}" height="${actualGridH + 16}" rx="10" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>
    ${nameRects.join("")}
    <g clip-path="url(#${clipId})">
      <rect class="sheen" x="${gX}" y="${gY - 12}" width="180" height="${actualGridH + 24}" fill="url(#${gradId})"/>
    </g>
    <line x1="${textX}" y1="${infoY - 14}" x2="${textRight}" y2="${infoY - 14}" stroke="${palette.border}" stroke-width="1"/>
    <text x="${textX}" y="${infoY + 12}" font-size="16" fill="${palette.text}" class="mono-bold">${esc(config.role)}</text>
    <g transform="translate(${textX}, ${infoY + 30})">
      <rect class="dot-live" x="0" y="2" width="10" height="10" rx="2" fill="${palette.squares[3]}"/>
      <text x="18" y="12" font-size="13" fill="${palette.muted}">${esc(config.location)}</text>
      <text x="${textRight - textX}" y="12" font-size="12.5" fill="${palette.muted}" text-anchor="end">${esc(config.institution ?? "")}</text>
    </g>
  `;

  return wrapSvg({
    width: W,
    height: H,
    title: `${config.name} — ${config.role}`,
    palette,
    styles,
    defs,
    body,
  });
}

// ---------------------------------------------------------------------------
// 2. ABOUT CARD (git log --graph panel, 1280 wide)
// ---------------------------------------------------------------------------
async function renderAbout(config, palette) {
  const W = 1280;
  const commits = config.about ?? [];
  const rowH = 44;
  const headerH = 66;
  const padBottom = 34;
  const H = headerH + commits.length * rowH + padBottom;
  const dur = 12;

  const lineX = 56;
  const firstY = headerH + 24;
  const lastY = firstY + (commits.length - 1) * rowH;
  const branchLen = Math.max(10, lastY - firstY);

  const items = [];
  commits.forEach((c, i) => {
    const y = firstY + i * rowH;
    const hash = shortHash(`${c.message}|${c.date}`);
    const isHead = i === 0;
    const nodeColor = isHead ? palette.squares[3] : palette.squares[2];
    const branchBadge = c.branch
      ? `<text x="176" y="${y + 5}" font-size="13" fill="${palette.squares[3]}" class="mono-bold">(${esc(c.branch)})</text>`
      : "";
    const msgX = c.branch ? 176 + (c.branch.length + 2) * 8.2 + 12 : 176;
    items.push(`
      <g class="cmt cmt-${i}">
        <rect x="${lineX - 6}" y="${y - 6}" width="12" height="12" rx="3" fill="${nodeColor}" stroke="${palette.card}" stroke-width="2"/>
        <text x="86" y="${y + 5}" font-size="13.5" fill="${palette.squares[4]}" class="mono-bold">${hash}</text>
        ${branchBadge}
        <text x="${f2(msgX)}" y="${y + 5}" font-size="14" fill="${palette.text}">${esc(c.message)}</text>
        <text x="${W - 38}" y="${y + 5}" font-size="13" fill="${palette.muted}" text-anchor="end">${esc(c.date)}</text>
        ${i < commits.length - 1 ? `<line x1="86" y1="${y + 22}" x2="${W - 38}" y2="${y + 22}" stroke="${palette.border}" stroke-width="1" stroke-dasharray="3 4"/>` : ""}
      </g>
    `);
  });

  let styles = `
.branch-line { stroke-dasharray: ${branchLen}; stroke-dashoffset: 0; }
@media (prefers-reduced-motion: no-preference) {
  @keyframes drawLine {
    0%, 2% { stroke-dashoffset: ${branchLen}; }
    18%, 86% { stroke-dashoffset: 0; }
    94%, 100% { stroke-dashoffset: ${branchLen}; }
  }
  @keyframes cmtIn {
    0%, 2% { opacity: 0; transform: translateX(-10px); }
    8%, 86% { opacity: 1; transform: translateX(0); }
    94%, 100% { opacity: 0; transform: translateX(-6px); }
  }
  .branch-line { animation: drawLine ${dur}s ease-in-out infinite both; }
`;
  commits.forEach((_, i) => {
    const delay = f2(i * 0.28);
    styles += `  .cmt-${i} { animation: cmtIn ${dur}s cubic-bezier(.22,1,.36,1) ${delay}s infinite both; }\n`;
  });
  styles += `}\n`;

  const body = `
    <g>
      <rect x="30" y="22" width="12" height="12" rx="3" fill="${palette.squares[3]}"/>
      <rect x="48" y="22" width="12" height="12" rx="3" fill="${palette.squares[2]}"/>
      <rect x="66" y="22" width="12" height="12" rx="3" fill="${palette.squares[1]}"/>
      <text x="94" y="33" font-size="14" fill="${palette.text}" class="mono-bold">$ git log --graph --oneline --decorate</text>
      <text x="${W - 38}" y="33" font-size="12.5" fill="${palette.muted}" text-anchor="end">${commits.length} commits // about</text>
      <line x1="30" y1="50" x2="${W - 30}" y2="50" stroke="${palette.border}" stroke-width="1"/>
    </g>
    <line class="branch-line" x1="${lineX}" y1="${firstY}" x2="${lineX}" y2="${lastY}" stroke="${palette.squares[2]}" stroke-width="3" stroke-linecap="round"/>
    ${items.join("")}
  `;

  return wrapSvg({
    width: W,
    height: H,
    title: `About ${config.name} — git log`,
    palette,
    styles,
    body,
  });
}

// ---------------------------------------------------------------------------
// 3. STACK CARD (grouped rows: // languages, // web, // tools, 1280 wide)
// ---------------------------------------------------------------------------
function normalizeStackGroups(stack) {
  if (!Array.isArray(stack) || !stack.length) return [];
  if (Array.isArray(stack[0]?.items)) {
    return stack.map((g) => ({
      group: g.group ?? "stack",
      items: g.items ?? [],
    }));
  }
  return [{ group: "stack", items: stack }];
}

async function renderStack(config, palette) {
  const W = 1280;
  const groups = normalizeStackGroups(config.stack);
  const totalTools = groups.reduce((s, g) => s + g.items.length, 0);

  const startX = 40;
  const tile = 136;
  const gap = 22;
  const groupLabelH = 38;
  const groupGap = 28;
  const topY = 76;
  const dur = 13;

  const elements = [];
  let cursorY = topY;
  let globalIdx = 0;

  groups.forEach((grp, gi) => {
    const labelText = `// ${grp.group}`;
    const pillW = Math.round(Math.max(114, labelText.length * 8.6 + 30));
    const lineStartX = startX + pillW + 14;
    const countText = `${grp.items.length}`;
    elements.push(`
      <g class="sg sg-${gi}">
        <rect x="${startX}" y="${cursorY}" width="${pillW}" height="28" rx="6" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>
        <rect x="${startX + 10}" y="${cursorY + 10}" width="8" height="8" rx="2" fill="${palette.squares[3]}"/>
        <text x="${startX + 25}" y="${cursorY + 19}" font-size="13" fill="${palette.text}" class="mono-bold">${esc(labelText)}</text>
        <line x1="${lineStartX}" y1="${cursorY + 14}" x2="${W - startX - 30}" y2="${cursorY + 14}" stroke="${palette.border}" stroke-width="1" stroke-dasharray="3 5"/>
        <text x="${W - startX}" y="${cursorY + 19}" font-size="12" fill="${palette.muted}" text-anchor="end">${countText}</text>
      </g>
    `);

    const rowY = cursorY + groupLabelH;
    grp.items.forEach((item, ci) => {
      const x = startX + ci * (tile + gap);
      const y = rowY;
      const iconSize = 52;
      const iconX = x + Math.round((tile - iconSize) / 2);
      const iconY = y + 26;
      const levelIdx = ((gi + ci) % 3) + 1;
      elements.push(`
        <g class="tile tile-${globalIdx}">
          <rect x="${x}" y="${y}" width="${tile}" height="${tile}" rx="16" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>
          <rect x="${x + 12}" y="${y + 12}" width="8" height="8" rx="2" fill="${palette.squares[levelIdx]}"/>
          <rect x="${x + tile - 20}" y="${y + 12}" width="8" height="8" rx="2" fill="${palette.squares[0]}"/>
          <g transform="translate(${iconX}, ${iconY})">${resolveIcon(item.icon, palette.text, iconSize)}</g>
          <text x="${x + tile / 2}" y="${y + 110}" font-size="13.5" fill="${palette.text}" text-anchor="middle" class="mono-bold">${esc(item.name)}</text>
        </g>
      `);
      globalIdx++;
    });

    cursorY = rowY + tile + (gi < groups.length - 1 ? groupGap : 0);
  });

  const H = cursorY + 32;
  const subtitle = groups.map((g) => g.group).join(" · ");

  let styles = `
.tile { transform-box: fill-box; transform-origin: center; }
@media (prefers-reduced-motion: no-preference) {
  @keyframes tileFlip {
    0%, 2% { opacity: 0; transform: scaleX(0.05) scaleY(0.92); }
    7% { opacity: 1; transform: scaleX(1.04) scaleY(1); }
    10%, 84% { opacity: 1; transform: scaleX(1) scaleY(1); }
    92%, 100% { opacity: 0; transform: scaleX(0.05) scaleY(0.92); }
  }
  @keyframes sgIn {
    0%, 2% { opacity: 0.2; }
    10%, 84% { opacity: 1; }
    92%, 100% { opacity: 0.2; }
  }
`;
  groups.forEach((_, gi) => {
    styles += `  .sg-${gi} { animation: sgIn ${dur}s ease-out ${f2(gi * 0.25)}s infinite both; }\n`;
  });
  for (let i = 0; i < globalIdx; i++) {
    const delay = f2(i * 0.12);
    styles += `  .tile-${i} { animation: tileFlip ${dur}s cubic-bezier(.22,1,.36,1) ${delay}s infinite both; }\n`;
  }
  styles += `}\n`;

  const body = `
    <g>
      <rect x="${startX}" y="26" width="12" height="12" rx="3" fill="${palette.squares[3]}"/>
      <text x="${startX + 20}" y="37" font-size="15" fill="${palette.text}" class="mono-bold">// stack</text>
      <text x="${startX + 102}" y="37" font-size="13" fill="${palette.muted}">${esc(subtitle)}</text>
      <text x="${W - startX}" y="37" font-size="13" fill="${palette.muted}" text-anchor="end">${totalTools} tools</text>
      <line x1="${startX}" y1="54" x2="${W - startX}" y2="54" stroke="${palette.border}" stroke-width="1"/>
    </g>
    ${elements.join("")}
  `;

  return wrapSvg({
    width: W,
    height: H,
    title: `${config.name} — Tech Stack (${totalTools} tools)`,
    palette,
    styles,
    body,
  });
}

// ---------------------------------------------------------------------------
// 4. STATS CARD (half width 630 x 360, log-scale stacked block towers)
// ---------------------------------------------------------------------------
async function renderStats(config, palette, data) {
  const W = 630;
  const H = 360;
  const dur = 11;
  const s = data.stats;

  const metrics = [
    { label: "Commits", value: s.commits ?? 0 },
    { label: "PRs", value: s.prs ?? 0 },
    { label: "Issues", value: s.issues ?? 0 },
    { label: "Stars", value: s.stars ?? 0 },
    { label: "Repos", value: s.repos ?? 0 },
  ];

  const maxLog = Math.max(...metrics.map((m) => Math.log10((m.value || 0) + 1)), 1);
  const maxBlocks = 11;
  const colW = 104;
  const colGap = 14;
  const totalW = metrics.length * colW + (metrics.length - 1) * colGap; // 576
  const startX = Math.round((W - totalW) / 2); // 27
  const baseY = 290;
  const blkW = 58;
  const blkH = 14;
  const blkGap = 4;
  const blkPitch = blkH + blkGap;

  const towers = [];
  let delayIdx = 0;

  metrics.forEach((m, mi) => {
    const cx = startX + mi * (colW + colGap) + colW / 2;
    const bx = Math.round(cx - blkW / 2);
    const ratio = m.value > 0 ? Math.log10(m.value + 1) / maxLog : 0;
    const count = m.value > 0 ? Math.max(1, Math.round(ratio * maxBlocks)) : 0;

    // Ghost slot background blocks so scale is legible
    for (let b = 0; b < maxBlocks; b++) {
      const y = baseY - (b + 1) * blkPitch;
      towers.push(
        `<rect x="${bx}" y="${y}" width="${blkW}" height="${blkH}" rx="3" fill="${palette.squares[0]}" opacity="0.45"/>`
      );
    }

    // Stacked colored blocks dropping in from above
    for (let b = 0; b < count; b++) {
      const y = baseY - (b + 1) * blkPitch;
      const lvl = Math.min(4, 1 + Math.floor((b / Math.max(1, maxBlocks - 1)) * 4));
      towers.push(
        `<rect class="blk blk-${delayIdx}" x="${bx}" y="${y}" width="${blkW}" height="${blkH}" rx="3" fill="${palette.squares[lvl]}"/>`
      );
      delayIdx++;
    }

    const topY = baseY - count * blkPitch - 10;
    towers.push(
      `<text class="lbl lbl-${mi} mono-bold" x="${cx}" y="${topY}" font-size="16" fill="${palette.text}" text-anchor="middle">${formatNum(m.value)}</text>`
    );
    towers.push(
      `<text x="${cx}" y="${baseY + 18}" font-size="12.5" fill="${palette.muted}" text-anchor="middle">${esc(m.label)}</text>`
    );
  });

  let styles = `
.blk, .lbl { transform-box: fill-box; transform-origin: center; }
@media (prefers-reduced-motion: no-preference) {
  @keyframes blkDrop {
    0%, 2% { opacity: 0; transform: translateY(-28px); }
    7%, 85% { opacity: 1; transform: translateY(0); }
    94%, 100% { opacity: 0; transform: translateY(8px); }
  }
  @keyframes lblIn {
    0%, 10% { opacity: 0; transform: translateY(-6px); }
    18%, 85% { opacity: 1; transform: translateY(0); }
    94%, 100% { opacity: 0; }
  }
`;
  for (let i = 0; i < delayIdx; i++) {
    styles += `  .blk-${i} { animation: blkDrop ${dur}s cubic-bezier(.22,1,.36,1) ${f2(i * 0.06)}s infinite both; }\n`;
  }
  metrics.forEach((_, mi) => {
    styles += `  .lbl-${mi} { animation: lblIn ${dur}s ease-out ${f2(0.15 + mi * 0.16)}s infinite both; }\n`;
  });
  styles += `}\n`;

  const body = `
    <g>
      <rect x="26" y="24" width="12" height="12" rx="3" fill="${palette.squares[3]}"/>
      <text x="46" y="35" font-size="15" fill="${palette.text}" class="mono-bold">// stats</text>
      ${data.isSample ? sampleBadge(W - 26, 18, palette) : `<text x="${W - 26}" y="35" font-size="12" fill="${palette.muted}" text-anchor="end">log scale · ${formatNum(s.followers ?? 0)} followers</text>`}
      <line x1="26" y1="52" x2="${W - 26}" y2="52" stroke="${palette.border}" stroke-width="1"/>
    </g>
    <line x1="26" y1="${baseY + 2}" x2="${W - 26}" y2="${baseY + 2}" stroke="${palette.border}" stroke-width="1"/>
    ${towers.join("")}
    <text x="26" y="${H - 22}" font-size="11.5" fill="${palette.muted}">log10 scale · ${formatNum(s.followers ?? 0)} followers</text>
    <text x="${W - 26}" y="${H - 22}" font-size="11.5" fill="${palette.muted}" text-anchor="end">@${esc(config.username)}</text>
  `;

  return wrapSvg({
    width: W,
    height: H,
    title: `${config.name} — GitHub Stats${data.isSample ? " (Sample data)" : ""}`,
    palette,
    styles,
    body,
  });
}

// ---------------------------------------------------------------------------
// 5. LANGUAGES CARD (half width 630 x 360, 10x10 grid where 1 sq = 1%)
// ---------------------------------------------------------------------------
function allocatePercentages(languages, maxSlices = 5) {
  const sorted = [...languages].filter((l) => l.size > 0).sort((a, b) => b.size - a.size);
  if (!sorted.length) return [];

  let top = sorted.slice(0, maxSlices);
  if (sorted.length > maxSlices) {
    const rest = sorted.slice(maxSlices).reduce((sum, l) => sum + l.size, 0);
    top = [...top.slice(0, maxSlices - 1), { name: "Other", size: rest + top[maxSlices - 1].size }];
  }

  const total = top.reduce((sum, l) => sum + l.size, 0);
  const raw = top.map((l, idx) => {
    const exact = (l.size / total) * 100;
    return {
      idx,
      name: l.name,
      exact,
      floor: Math.floor(exact),
      rem: exact - Math.floor(exact),
    };
  });

  let sum = raw.reduce((s, r) => s + r.floor, 0);
  const byRem = [...raw].sort((a, b) => b.rem - a.rem);
  for (let i = 0; sum < 100; i = (i + 1) % byRem.length) {
    byRem[i].floor++;
    sum++;
  }
  return raw.map((r) => ({ name: r.name, pct: r.floor })).filter((r) => r.pct > 0);
}

async function renderLanguages(config, palette, mode, data) {
  const W = 630;
  const H = 360;
  const dur = 12;

  const slices = allocatePercentages(data.languages ?? [], 5);
  // 5 distinct shades matching the red theme palette (distinct even in both light & dark!)
  const langColors =
    mode === "light"
      ? ["#9A0B10", "#E1141A", "#F0645C", "#F0A098", "#C8A69E"]
      : ["#FF5A5E", "#E1141A", "#B82026", "#7A181D", "#6F5552"];

  const cellColors = [];
  slices.forEach((sl, idx) => {
    const color = langColors[idx % langColors.length];
    for (let k = 0; k < sl.pct; k++) cellColors.push(color);
  });
  while (cellColors.length < 100) cellColors.push(palette.squares[0]);

  const gX = 32;
  const gY = 74;
  const cell = 22;
  const gap = 4;
  const pitch = cell + gap;

  const rects = [];
  const waveCount = 20;
  for (let i = 0; i < 100; i++) {
    const r = Math.floor(i / 10);
    const c = i % 10;
    const x = gX + c * pitch;
    const y = gY + r * pitch;
    const wave = Math.floor(i / 5);
    rects.push(`<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="4" fill="${palette.squares[0]}" opacity="0.5"/>`);
    rects.push(`<rect class="ls ls-${wave}" x="${x}" y="${y}" width="${cell}" height="${cell}" rx="4" fill="${cellColors[i]}"/>`);
  }

  // Right legend
  const legX = 328;
  const legStartY = 98;
  const legendItems = slices.map((sl, idx) => {
    const y = legStartY + idx * 42;
    const col = langColors[idx % langColors.length];
    return `
      <g class="leg leg-${idx}">
        <rect x="${legX}" y="${y}" width="16" height="16" rx="4" fill="${col}"/>
        <text x="${legX + 28}" y="${y + 13}" font-size="14" fill="${palette.text}" class="mono-bold">${esc(sl.name)}</text>
        <text x="${W - 30}" y="${y + 13}" font-size="14" fill="${palette.muted}" text-anchor="end">${sl.pct}%</text>
        <line x1="${legX}" y1="${y + 28}" x2="${W - 30}" y2="${y + 28}" stroke="${palette.border}" stroke-width="1"/>
      </g>
    `;
  });

  let styles = `
.ls { transform-box: fill-box; transform-origin: center; }
@media (prefers-reduced-motion: no-preference) {
  @keyframes sqIn {
    0%, 2% { opacity: 0; transform: scale(0.25); }
    7%, 85% { opacity: 1; transform: scale(1); }
    93%, 100% { opacity: 0; transform: scale(0.35); }
  }
  @keyframes legIn {
    0%, 4% { opacity: 0; transform: translateX(8px); }
    12%, 85% { opacity: 1; transform: translateX(0); }
    93%, 100% { opacity: 0; }
  }
`;
  for (let w = 0; w < waveCount; w++) {
    styles += `  .ls-${w} { animation: sqIn ${dur}s cubic-bezier(.22,1,.36,1) ${f2(w * 0.085)}s infinite both; }\n`;
  }
  slices.forEach((_, idx) => {
    styles += `  .leg-${idx} { animation: legIn ${dur}s ease-out ${f2(0.18 + idx * 0.16)}s infinite both; }\n`;
  });
  styles += `}\n`;

  const body = `
    <g>
      <rect x="26" y="24" width="12" height="12" rx="3" fill="${palette.squares[3]}"/>
      <text x="46" y="35" font-size="15" fill="${palette.text}" class="mono-bold">// languages</text>
      ${data.isSample ? sampleBadge(W - 26, 18, palette) : `<text x="${W - 26}" y="35" font-size="12" fill="${palette.muted}" text-anchor="end">1 square = 1%</text>`}
      <line x1="26" y1="52" x2="${W - 26}" y2="52" stroke="${palette.border}" stroke-width="1"/>
    </g>
    ${rects.join("")}
    ${legendItems.join("")}
    <text x="${legX}" y="${H - 22}" font-size="11.5" fill="${palette.muted}">10×10 grid · 1 square = 1%</text>
  `;

  return wrapSvg({
    width: W,
    height: H,
    title: `${config.name} — Languages${data.isSample ? " (Sample data)" : ""}`,
    palette,
    styles,
    body,
  });
}

// ---------------------------------------------------------------------------
// 6. STREAK CARD (full width 1280 x 330, full year graph + streak highlights)
// ---------------------------------------------------------------------------
async function renderStreak(config, palette, mode, data) {
  const W = 1280;
  const H = 344;
  const dur = 14;
  const weeks = data.calendar?.weeks ?? [];
  const { longest, current, firstDate, lastDate } = computeStreaks(weeks);
  const total = data.calendar?.totalContributions ?? 0;

  const cell = 13;
  const gap = 3;
  const pitch = cell + gap;
  const gX = 32;
  const gY = 104;

  // Month labels above the contribution graph
  const monthLabels = [];
  let prevMonth = -1;
  weeks.forEach((week, wi) => {
    const firstDay = week.contributionDays?.[0];
    if (!firstDay) return;
    const m = Number(firstDay.date.split("-")[1]) - 1;
    if (m !== prevMonth && wi < weeks.length - 1) {
      prevMonth = m;
      monthLabels.push(
        `<text x="${gX + wi * pitch}" y="${gY - 12}" font-size="11" fill="${palette.muted}">${MONTH_NAMES[m]}</text>`
      );
    }
  });

  // Weekday labels
  const dayLabels = [
    { row: 1, label: "Mon" },
    { row: 3, label: "Wed" },
    { row: 5, label: "Fri" },
  ];

  // Squares of the graph + sequential highlight index for longest streak
  const streakDatesOrdered = [...longest.dates].sort();
  const streakIdxMap = new Map(streakDatesOrdered.map((d, i) => [d, i]));
  const streakRingColor = mode === "light" ? "#1E0B0C" : "#FBF3EC";

  const graphRects = [];
  weeks.forEach((week, wi) => {
    (week.contributionDays ?? []).forEach((day, di) => {
      const x = gX + wi * pitch;
      const y = gY + di * pitch;
      const lvl = levelFromCount(day.contributionCount);
      const fill = palette.squares[lvl];
      const sIdx = streakIdxMap.get(day.date);

      if (sIdx !== undefined) {
        graphRects.push(
          `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="3" fill="${fill}"/>`
        );
        graphRects.push(
          `<rect class="stk stk-${sIdx}" x="${x}" y="${y}" width="${cell}" height="${cell}" rx="3" fill="${palette.squares[4]}" stroke="${streakRingColor}" stroke-width="1.6"/>`
        );
      } else {
        graphRects.push(
          `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="3" fill="${fill}"/>`
        );
      }
    });
  });

  const graphW = weeks.length * pitch - gap;
  const legendY = gY + 7 * pitch + 20;
  const legStartX = gX + graphW - 146;

  // Right stats column
  const panelX = gX + graphW + 34;
  const panelW = W - panelX - 30;
  const cards = [
    {
      label: "TOTAL CONTRIBUTIONS",
      value: formatNum(total),
      sub: firstDate && lastDate ? `${formatDateShort(firstDate)} – ${formatDateShort(lastDate)}` : "Past year",
      highlight: false,
    },
    {
      label: "CURRENT STREAK",
      value: `${current.count} ${current.count === 1 ? "day" : "days"}`,
      sub: current.start ? `${formatDateMini(current.start)} – ${formatDateMini(current.end)}` : "No active streak",
      highlight: false,
    },
    {
      label: "LONGEST STREAK",
      value: `${longest.count} ${longest.count === 1 ? "day" : "days"}`,
      sub: longest.start ? `${formatDateMini(longest.start)} – ${formatDateMini(longest.end)}` : "No streak yet",
      highlight: true,
    },
  ];

  const cardH = 66;
  const cardGap = 12;
  const statBoxes = cards.map((c, idx) => {
    const cy = 76 + idx * (cardH + cardGap);
    return `
      <g>
        <rect x="${panelX}" y="${cy}" width="${panelW}" height="${cardH}" rx="10" fill="${palette.surface}" stroke="${c.highlight ? palette.squares[3] : palette.border}" stroke-width="${c.highlight ? "1.5" : "1"}"/>
        <rect x="${panelX + 14}" y="${cy + 15}" width="8" height="8" rx="2" fill="${c.highlight ? palette.squares[3] : palette.squares[2]}"/>
        <text x="${panelX + 28}" y="${cy + 23}" font-size="10.5" fill="${palette.muted}" class="mono-bold">${esc(c.label)}</text>
        <text x="${panelX + 14}" y="${cy + 50}" font-size="22" fill="${palette.text}" class="mono-bold">${esc(c.value)}</text>
        <text x="${panelX + panelW - 14}" y="${cy + 48}" font-size="11" fill="${palette.muted}" text-anchor="end">${esc(c.sub)}</text>
      </g>
    `;
  });

  // CSS animation: highlight longest streak squares one day at a time
  let styles = `
.stk { transform-box: fill-box; transform-origin: center; }
@media (prefers-reduced-motion: no-preference) {
  @keyframes stkPop {
    0%, 4% { opacity: 0; transform: scale(0.4); }
    8%, 84% { opacity: 1; transform: scale(1); }
    92%, 100% { opacity: 0; transform: scale(0.4); }
  }
`;
  const stepDur = streakDatesOrdered.length > 0 ? Math.min(0.18, 3.0 / streakDatesOrdered.length) : 0.1;
  streakDatesOrdered.forEach((_, idx) => {
    styles += `  .stk-${idx} { animation: stkPop ${dur}s cubic-bezier(.22,1,.36,1) ${f2(idx * stepDur)}s infinite both; }\n`;
  });
  styles += `}\n`;

  const body = `
    <g>
      <rect x="32" y="24" width="12" height="12" rx="3" fill="${palette.squares[3]}"/>
      <text x="52" y="35" font-size="15" fill="${palette.text}" class="mono-bold">// contribution streak</text>
      <text x="268" y="35" font-size="12.5" fill="${palette.muted}">full year graph · longest streak highlighted</text>
      ${data.isSample ? sampleBadge(W - 30, 18, palette) : `<text x="${W - 30}" y="35" font-size="12" fill="${palette.muted}" text-anchor="end">${esc(firstDate ?? "")} → ${esc(lastDate ?? "")}</text>`}
      <line x1="32" y1="54" x2="${W - 30}" y2="54" stroke="${palette.border}" stroke-width="1"/>
    </g>
    ${monthLabels.join("")}
    ${graphRects.join("")}
    <g>
      ${dayLabels.map((d) => `<text x="${gX - 6}" y="${gY + d.row * pitch + 10}" font-size="8.5" fill="${palette.muted}" text-anchor="end">${d.label[0]}</text>`).join("")}
    </g>
    <g>
      <text x="${gX}" y="${legendY + 10}" font-size="11.5" fill="${palette.muted}">Highlighted: longest streak (${longest.count} days)</text>
      <text x="${legStartX - 38}" y="${legendY + 10}" font-size="11" fill="${palette.muted}">Less</text>
      ${palette.squares.map((col, idx) => `<rect x="${legStartX + idx * 17}" y="${legendY}" width="12" height="12" rx="2.5" fill="${col}"/>`).join("")}
      <text x="${legStartX + 90}" y="${legendY + 10}" font-size="11" fill="${palette.muted}">More</text>
    </g>
    ${statBoxes.join("")}
    <text x="${panelX}" y="${H - 18}" font-size="11" fill="${palette.muted}">Fetched daily via GitHub GraphQL API</text>
  `;

  return wrapSvg({
    width: W,
    height: H,
    title: `${config.name} — Contribution Streak${data.isSample ? " (Sample data)" : ""}`,
    palette,
    styles,
    body,
  });
}

// ---------------------------------------------------------------------------
// 7a. PROJECTS HEADING CARD (1280 x 72)
// ---------------------------------------------------------------------------
async function renderProjectsHeading(config, palette) {
  const W = 1280;
  const H = 72;
  const dur = 10;

  let styles = `
.ph-sq { transform-box: fill-box; transform-origin: center; }
@media (prefers-reduced-motion: no-preference) {
  @keyframes phPop {
    0%, 4% { opacity: 0.25; transform: scale(0.6); }
    14%, 86% { opacity: 1; transform: scale(1); }
    95%, 100% { opacity: 0.25; transform: scale(0.6); }
  }
  .ph-0 { animation: phPop ${dur}s ease-out 0s infinite both; }
  .ph-1 { animation: phPop ${dur}s ease-out 0.14s infinite both; }
  .ph-2 { animation: phPop ${dur}s ease-out 0.28s infinite both; }
  .ph-3 { animation: phPop ${dur}s ease-out 0.42s infinite both; }
}
`;
  const count = (config.projects ?? []).length;
  const body = `
    <g>
      <rect class="ph-sq ph-0" x="30" y="30" width="12" height="12" rx="3" fill="${palette.squares[1]}"/>
      <rect class="ph-sq ph-1" x="48" y="30" width="12" height="12" rx="3" fill="${palette.squares[2]}"/>
      <rect class="ph-sq ph-2" x="66" y="30" width="12" height="12" rx="3" fill="${palette.squares[3]}"/>
      <rect class="ph-sq ph-3" x="84" y="30" width="12" height="12" rx="3" fill="${palette.squares[4]}"/>
      <text x="114" y="42" font-size="17" fill="${palette.text}" class="mono-bold">// projects</text>
      <text x="${W - 32}" y="41" font-size="13" fill="${palette.muted}" text-anchor="end">${count} repositories · click any card to open</text>
    </g>
  `;

  return wrapSvg({
    width: W,
    height: H,
    title: `${config.name} — Featured Projects`,
    palette,
    styles,
    body,
  });
}

// ---------------------------------------------------------------------------
// 7b. PROJECT CARD (half width 630 x 210)
// ---------------------------------------------------------------------------
async function renderProjectCard(project, index, palette) {
  const W = 630;
  const H = 210;
  const dur = 11.5 + (index % 3) * 0.5;

  const descLines = wrapText(project.description, 52).slice(0, 2);
  const tags = (project.tags ?? []).slice(0, 3);

  // Measure tag pills
  let tagX = W - 28;
  const tagNodes = [];
  for (let i = tags.length - 1; i >= 0; i--) {
    const label = tags[i];
    const tw = Math.max(48, label.length * 7.6 + 22);
    tagX -= tw;
    tagNodes.unshift(`
      <g class="ptag">
        <rect x="${f2(tagX)}" y="${H - 52}" width="${f2(tw)}" height="26" rx="6" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>
        <text x="${f2(tagX + tw / 2)}" y="${H - 35}" font-size="11.5" fill="${palette.muted}" text-anchor="middle">${esc(label)}</text>
      </g>
    `);
    tagX -= 8;
  }

  // Animated top bar of 8 tiny squares
  const barSq = [];
  for (let s = 0; s < 8; s++) {
    const lvl = 1 + ((s + index) % 4);
    barSq.push(
      `<rect class="pbar pbar-${s}" x="${28 + s * 14}" y="22" width="9" height="9" rx="2" fill="${palette.squares[lvl]}"/>`
    );
  }

  let styles = `
.pbar { transform-box: fill-box; transform-origin: center; }
@media (prefers-reduced-motion: no-preference) {
  @keyframes pbarIn {
    0%, 3% { opacity: 0.2; transform: scale(0.45); }
    10%, 84% { opacity: 1; transform: scale(1); }
    93%, 100% { opacity: 0.2; transform: scale(0.45); }
  }
  @keyframes bodyReveal {
    0%, 4% { opacity: 0.35; transform: translateY(4px); }
    14%, 84% { opacity: 1; transform: translateY(0); }
    94%, 100% { opacity: 0.35; }
  }
  .pcontent { animation: bodyReveal ${dur}s ease-out ${f2(index * 0.15)}s infinite both; }
`;
  for (let s = 0; s < 8; s++) {
    styles += `  .pbar-${s} { animation: pbarIn ${dur}s ease-out ${f2(index * 0.12 + s * 0.08)}s infinite both; }\n`;
  }
  styles += `}\n`;

  const body = `
    ${barSq.join("")}
    <text x="${W - 28}" y="31" font-size="14" fill="${palette.muted}" text-anchor="end">↗</text>
    <g class="pcontent">
      <text x="28" y="72" font-size="19" fill="${palette.text}" class="mono-bold">${esc(project.name)}</text>
      <text x="28" y="106" font-size="13.5" fill="${palette.muted}">${esc(descLines[0] ?? "")}</text>
      ${descLines[1] ? `<text x="28" y="128" font-size="13.5" fill="${palette.muted}">${esc(descLines[1])}</text>` : ""}
      <line x1="28" y1="${H - 68}" x2="${W - 28}" y2="${H - 68}" stroke="${palette.border}" stroke-width="1"/>
      <rect x="28" y="${H - 45}" width="12" height="12" rx="3" fill="${palette.squares[3]}"/>
      <text x="48" y="${H - 34}" font-size="13" fill="${palette.text}" class="mono-bold">${esc(project.language)}</text>
      ${tagNodes.join("")}
    </g>
  `;

  return wrapSvg({
    width: W,
    height: H,
    title: `${project.name} — ${project.description}`,
    palette,
    styles,
    body,
  });
}

// ---------------------------------------------------------------------------
// 8. LINK BUTTON CARD (300 x 80, 4 in a row at 23%)
// ---------------------------------------------------------------------------
async function renderLinkCard(link, index, palette) {
  const W = 300;
  const H = 80;
  const dur = 10.5 + index * 0.4;

  let styles = `
.lsq { transform-box: fill-box; transform-origin: center; }
@media (prefers-reduced-motion: no-preference) {
  @keyframes lsqWave {
    0%, 4% { opacity: 0.25; transform: scale(0.5); }
    12%, 85% { opacity: 1; transform: scale(1); }
    94%, 100% { opacity: 0.25; transform: scale(0.5); }
  }
  .lsq-0 { animation: lsqWave ${dur}s ease-out 0s infinite both; }
  .lsq-1 { animation: lsqWave ${dur}s ease-out 0.12s infinite both; }
  .lsq-2 { animation: lsqWave ${dur}s ease-out 0.24s infinite both; }
}
`;

  const body = `
    <g>
      <rect x="16" y="16" width="48" height="48" rx="10" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>
      <g transform="translate(28, 28)">${resolveIcon(link.icon, palette.text, 24)}</g>
      <text x="78" y="38" font-size="15.5" fill="${palette.text}" class="mono-bold">${esc(link.label)}</text>
      <text x="78" y="57" font-size="11.5" fill="${palette.muted}">${esc(link.handle ?? "")}</text>
      <rect class="lsq lsq-0" x="${W - 44}" y="35" width="7" height="7" rx="2" fill="${palette.squares[1]}"/>
      <rect class="lsq lsq-1" x="${W - 34}" y="35" width="7" height="7" rx="2" fill="${palette.squares[2]}"/>
      <rect class="lsq lsq-2" x="${W - 24}" y="35" width="7" height="7" rx="2" fill="${palette.squares[3]}"/>
    </g>
  `;

  return wrapSvg({
    width: W,
    height: H,
    title: `${link.label} — ${link.handle ?? link.url}`,
    palette,
    styles,
    body,
  });
}

// ---------------------------------------------------------------------------
// 9. FOOTER CARD (1280 x 96, "git push origin main" + progress bar + done)
// ---------------------------------------------------------------------------
async function renderFooter(config, palette) {
  const W = 1280;
  const H = 96;
  const dur = 11;
  const barCount = 30;
  const barX = 290;
  const barY = 40;
  const cell = 16;
  const gap = 5;

  const barRects = [];
  for (let i = 0; i < barCount; i++) {
    const x = barX + i * (cell + gap);
    const lvl = i < 8 ? 1 : i < 18 ? 2 : i < 26 ? 3 : 4;
    barRects.push(
      `<rect x="${x}" y="${barY}" width="${cell}" height="${cell}" rx="3" fill="${palette.squares[0]}"/>`
    );
    barRects.push(
      `<rect class="fb fb-${i}" x="${x}" y="${barY}" width="${cell}" height="${cell}" rx="3" fill="${palette.squares[lvl]}"/>`
    );
  }

  let styles = `
.fb { transform-box: fill-box; transform-origin: center; }
@media (prefers-reduced-motion: no-preference) {
  @keyframes fbFill {
    0%, 2% { opacity: 0; transform: scale(0.4); }
    6%, 84% { opacity: 1; transform: scale(1); }
    93%, 100% { opacity: 0; transform: scale(0.4); }
  }
  @keyframes doneIn {
    0%, 16% { opacity: 0; transform: translateX(-6px); }
    24%, 84% { opacity: 1; transform: translateX(0); }
    93%, 100% { opacity: 0; }
  }
  .done-txt { animation: doneIn ${dur}s ease-out infinite both; }
`;
  for (let i = 0; i < barCount; i++) {
    styles += `  .fb-${i} { animation: fbFill ${dur}s cubic-bezier(.22,1,.36,1) ${f2(i * 0.06)}s infinite both; }\n`;
  }
  styles += `}\n`;

  const doneX = barX + barCount * (cell + gap) + 18;
  const body = `
    <g>
      <rect x="30" y="40" width="14" height="14" rx="3" fill="${palette.squares[3]}"/>
      <text x="54" y="53" font-size="15" fill="${palette.text}" class="mono-bold">$ git push origin main</text>
      ${barRects.join("")}
      <text class="done-txt" x="${doneX}" y="53" font-size="14" fill="${palette.muted}">Everything up-to-date</text>
      <text x="${W - 30}" y="53" font-size="12" fill="${palette.muted}" text-anchor="end">@${esc(config.username)}</text>
    </g>
  `;

  return wrapSvg({
    width: W,
    height: H,
    title: `git push origin main — Everything up-to-date`,
    palette,
    styles,
    body,
  });
}

// ---------------------------------------------------------------------------
// README.md generator (<picture> light/dark switching)
// ---------------------------------------------------------------------------
function pictureTag(baseName, alt, width) {
  return `<picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/${baseName}-dark.svg" /><source media="(prefers-color-scheme: light)" srcset="profile/cards/${baseName}-light.svg" /><img src="profile/cards/${baseName}-light.svg" alt="${esc(alt)}" width="${width}" /></picture>`;
}

function buildReadme(config, data) {
  const sampleNote = data.isSample ? " (currently showing sample data)" : "";
  const stackNames = normalizeStackGroups(config.stack)
    .flatMap((g) => g.items.map((s) => s.name))
    .join(", ");
  const lines = [
    `<!-- Generated by profile/render.mjs from profile/config.json — do not edit manually. -->`,
    ``,
    `<p align="center">`,
    `  ${pictureTag("header", `${config.name} — ${config.role}, ${config.location}`, "100%")}`,
    `</p>`,
    ``,
    `<p align="center">`,
    `  ${pictureTag("about", `About ${config.name} displayed as git log --graph`, "100%")}`,
    `</p>`,
    ``,
    `<p align="center">`,
    `  ${pictureTag("stack", `${config.name}'s tech stack: ${stackNames}`, "100%")}`,
    `</p>`,
    ``,
    `<p align="center">`,
    `  ${pictureTag("stats", `${config.name}'s GitHub stats${sampleNote}`, "49%")}`,
    `  ${pictureTag("languages", `${config.name}'s top languages${sampleNote}`, "49%")}`,
    `</p>`,
    ``,
    `<p align="center">`,
    `  ${pictureTag("streak", `${config.name}'s yearly contribution graph and streak${sampleNote}`, "100%")}`,
    `</p>`,
    ``,
    `<p align="center">`,
    `  ${pictureTag("projects-heading", `Featured projects by ${config.name}`, "100%")}`,
    `</p>`,
    ``,
  ];

  const projects = config.projects ?? [];
  for (let i = 0; i < projects.length; i += 2) {
    lines.push(`<p align="center">`);
    for (let j = i; j < Math.min(i + 2, projects.length); j++) {
      const p = projects[j];
      lines.push(
        `  <a href="${esc(p.url)}">${pictureTag(`project-${j + 1}`, `${p.name} — ${p.description}`, "49%")}</a>`
      );
    }
    lines.push(`</p>`);
    lines.push(``);
  }

  const links = config.links ?? [];
  lines.push(`<p align="center">`);
  links.forEach((l, i) => {
    const slug = l.label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    lines.push(
      `  <a href="${esc(l.url)}">${pictureTag(`link-${slug || i + 1}`, `${l.label} — ${l.handle ?? l.url}`, "23%")}</a>`
    );
  });
  lines.push(`</p>`);
  lines.push(``);

  lines.push(`<p align="center">`);
  lines.push(`  ${pictureTag("footer", "git push origin main — Everything up-to-date", "100%")}`);
  lines.push(`</p>`);
  lines.push(``);

  return lines.join("\n");
}

// ---------------------------------------------------------------------------
// Main render pipeline
// ---------------------------------------------------------------------------
async function main() {
  const config = JSON.parse(await fs.readFile(CONFIG_PATH, "utf8"));
  const data = await loadGitHubData();
  const portraitGrid = await buildPortraitGrid(config.avatar ?? "avatar.jpg");

  await fs.mkdir(CARDS_DIR, { recursive: true });

  const written = [];
  async function saveCard(name, mode, svg) {
    const file = path.join(CARDS_DIR, `${name}-${mode}.svg`);
    await fs.writeFile(file, svg, "utf8");
    written.push(file);
  }

  for (const mode of ["light", "dark"]) {
    const palette = config.colors[mode];
    await saveCard("header", mode, await renderHeader(config, palette, mode, portraitGrid));
    await saveCard("about", mode, await renderAbout(config, palette));
    await saveCard("stack", mode, await renderStack(config, palette));
    await saveCard("stats", mode, await renderStats(config, palette, data));
    await saveCard("languages", mode, await renderLanguages(config, palette, mode, data));
    await saveCard("streak", mode, await renderStreak(config, palette, mode, data));
    await saveCard("projects-heading", mode, await renderProjectsHeading(config, palette));

    for (let i = 0; i < (config.projects ?? []).length; i++) {
      await saveCard(`project-${i + 1}`, mode, await renderProjectCard(config.projects[i], i, palette));
    }

    for (let i = 0; i < (config.links ?? []).length; i++) {
      const link = config.links[i];
      const slug = link.label.toLowerCase().replace(/[^a-z0-9]+/g, "-") || String(i + 1);
      await saveCard(`link-${slug}`, mode, await renderLinkCard(link, i, palette));
    }

    await saveCard("footer", mode, await renderFooter(config, palette));
  }

  const readme = buildReadme(config, data);
  await fs.writeFile(README_PATH, readme, "utf8");

  console.log(`Rendered ${written.length} SVG cards into profile/cards/ and updated README.md.`);
}

main().catch((err) => {
  console.error("Failed to render profile cards:", err);
  process.exit(1);
});
