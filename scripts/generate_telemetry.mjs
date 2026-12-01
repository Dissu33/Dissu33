/**
 * Zero-dependency Node.js generator for the live 3D Isometric Telemetry Skyline
 * (assets/telemetry-dark.svg and assets/telemetry-light.svg).
 *
 * Uses GitHub GraphQL API when GITHUB_TOKEN is provided, and falls back gracefully
 * to public GitHub contributions markup + public REST API when run locally without auth.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");
const OUT_DIR = path.join(REPO_ROOT, "assets");
const USERNAME = process.env.GITHUB_USERNAME || "Dissu33";
const TOKEN = process.env.GITHUB_TOKEN || "";

const THEMES = {
  dark: {
    outer: "#0D1117",
    card: "#10141B",
    elevated: "#161C26",
    border: "#262F3D",
    borderSoft: "#1C232E",
    ink: "#F2EFE9",
    inkMid: "#C4CCD6",
    inkDim: "#8792A2",
    inkMute: "#5B6575",
    copper: "#FF5A26",
    cyan: "#38BDF8",
    mint: "#3ECF8E",
    levels: [
      { top: "#1B222D", left: "#131820", right: "#0E1218", stroke: "#242D3B" },
      { top: "#6E2E1D", left: "#522114", right: "#3D180E", stroke: "#8A3B26" },
      { top: "#A64122", left: "#7E3018", right: "#5F2310", stroke: "#C9522C" },
      { top: "#DE5426", left: "#AD3E1A", right: "#872F13", stroke: "#F26E40" },
      { top: "#FF6B36", left: "#CC491D", right: "#A23713", stroke: "#FF9B70" },
    ],
  },
  light: {
    outer: "#FFFFFF",
    card: "#F6F3ED",
    elevated: "#FFFFFF",
    border: "#DBD5C9",
    borderSoft: "#E7E2D8",
    ink: "#15181C",
    inkMid: "#343B44",
    inkDim: "#57606A",
    inkMute: "#848D97",
    copper: "#E04412",
    cyan: "#0284C7",
    mint: "#1B9E68",
    levels: [
      { top: "#ECE7DD", left: "#DBD5C9", right: "#CCC5B7", stroke: "#D5CEC0" },
      { top: "#F5BCA6", left: "#DF9C83", right: "#C8846B", stroke: "#E6A38A" },
      { top: "#EE8D66", left: "#D47049", right: "#B85934", stroke: "#DC754D" },
      { top: "#E56232", left: "#C44A1E", right: "#A13A15", stroke: "#CC5226" },
      { top: "#CC3B0B", left: "#A82E06", right: "#862204", stroke: "#EB5828" },
    ],
  },
};

const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif";
const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

function esc(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function fetchJson(url, opts = {}) {
  const headers = {
    "User-Agent": "Dissu33-Telemetry-Generator",
    ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
    ...opts.headers,
  };
  const res = await fetch(url, { ...opts, headers });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`);
  }
  return res.json();
}

async function fetchContributionsViaGraphQL() {
  const query = `
    query($login: String!) {
      user(login: $login) {
        followers { totalCount }
        repositories(privacy: PUBLIC, ownerAffiliations: OWNER, first: 100) {
          totalCount
          nodes {
            name
            stargazerCount
            primaryLanguage { name color }
            pushedAt
          }
        }
        contributionsCollection {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
                contributionLevel
              }
            }
          }
        }
      }
    }
  `;
  const data = await fetchJson("https://api.github.com/graphql", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables: { login: USERNAME } }),
  });
  if (data.errors) {
    throw new Error(data.errors.map((e) => e.message).join("; "));
  }
  const user = data.data.user;
  const levelMap = {
    NONE: 0,
    FIRST_QUARTILE: 1,
    SECOND_QUARTILE: 2,
    THIRD_QUARTILE: 3,
    FOURTH_QUARTILE: 4,
  };
  const weeks = user.contributionsCollection.contributionCalendar.weeks.map((w) =>
    w.contributionDays.map((d) => ({
      date: d.date,
      count: d.contributionCount,
      level: levelMap[d.contributionLevel] ?? 0,
    }))
  );
  return {
    totalContributions: user.contributionsCollection.contributionCalendar.totalContributions,
    publicRepos: user.repositories.totalCount,
    followers: user.followers.totalCount,
    repos: user.repositories.nodes,
    weeks,
  };
}

async function fetchContributionsFallback() {
  const [userRes, reposRes, contribHtml] = await Promise.all([
    fetchJson(`https://api.github.com/users/${USERNAME}`).catch(() => ({
      public_repos: 7,
      followers: 18,
    })),
    fetchJson(`https://api.github.com/users/${USERNAME}/repos?per_page=100`).catch(() => []),
    fetch(`https://github.com/users/${USERNAME}/contributions`, {
      headers: { "User-Agent": "Dissu33-Telemetry-Generator" },
    })
      .then((r) => (r.ok ? r.text() : ""))
      .catch(() => ""),
  ]);

  const tdRegex = /<td\b[^>]*ContributionCalendar-day[^>]*>/g;
  const days = [];
  let m;
  while ((m = tdRegex.exec(contribHtml)) !== null) {
    const tag = m[0];
    const dateM = tag.match(/data-date="(\d{4}-\d{2}-\d{2})"/);
    const levelM = tag.match(/data-level="(\d)"/);
    if (dateM) {
      const level = levelM ? Number(levelM[1]) : 0;
      days.push({ date: dateM[1], level, count: level });
    }
  }
  days.sort((a, b) => a.date.localeCompare(b.date));

  const weeks = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  // Fallback synthetic empty 36-week baseline if GitHub HTML structure shifts
  if (weeks.length === 0) {
    for (let w = 0; w < 36; w++) {
      weeks.push(Array.from({ length: 7 }, (_, d) => ({ date: "", level: 0, count: 0 })));
    }
  }

  const totalText = contribHtml.match(/([\d,]+)\s+contributions?\s+in the last year/i);
  const totalContributions = totalText
    ? Number(totalText[1].replace(/,/g, ""))
    : days.reduce((acc, d) => acc + (d.level > 0 ? d.level : 0), 0);

  const langColors = {
    TypeScript: "#3178C6",
    JavaScript: "#F7DF1E",
    CSS: "#38BDF8",
    HTML: "#FF5A26",
  };
  const repos = (Array.isArray(reposRes) ? reposRes : []).map((r) => ({
    name: r.name,
    stargazerCount: r.stargazers_count || 0,
    primaryLanguage: r.language
      ? { name: r.language, color: langColors[r.language] || "#94A3B8" }
      : null,
    pushedAt: r.pushed_at,
  }));

  return {
    totalContributions,
    publicRepos: userRes.public_repos ?? 7,
    followers: userRes.followers ?? 18,
    repos,
    weeks,
  };
}

function isoProject(ox, oy, x, y, z) {
  const cos30 = 0.8660254;
  const sin30 = 0.5;
  return [
    +(ox + (x - y) * cos30).toFixed(2),
    +(oy + (x + y) * sin30 - z).toFixed(2),
  ];
}

function polyStr(pts) {
  return pts.map(([x, y]) => `${x},${y}`).join(" ");
}

function drawVoxel(ox, oy, gx, gy, size, gap, height, style) {
  const u0 = gx * (size + gap);
  const v0 = gy * (size + gap);
  const u1 = u0 + size;
  const v1 = v0 + size;

  const t0 = isoProject(ox, oy, u0, v0, height);
  const t1 = isoProject(ox, oy, u1, v0, height);
  const t2 = isoProject(ox, oy, u1, v1, height);
  const t3 = isoProject(ox, oy, u0, v1, height);

  const b1 = isoProject(ox, oy, u1, v0, 0);
  const b2 = isoProject(ox, oy, u1, v1, 0);
  const b3 = isoProject(ox, oy, u0, v1, 0);

  return [
    `<polygon points="${polyStr([t3, t2, b2, b3])}" fill="${style.left}" stroke="${style.stroke}" stroke-width="0.65" stroke-linejoin="round"/>`,
    `<polygon points="${polyStr([t1, t2, b2, b1])}" fill="${style.right}" stroke="${style.stroke}" stroke-width="0.65" stroke-linejoin="round"/>`,
    `<polygon points="${polyStr([t0, t1, t2, t3])}" fill="${style.top}" stroke="${style.stroke}" stroke-width="0.65" stroke-linejoin="round"/>`,
  ].join("");
}

function renderTelemetrySvg(themeName, stats) {
  const t = THEMES[themeName];
  const w = 1280;
  const h = 368;

  // Full 52-week rolling year at clean isometric proportions inside left 820px bay
  const slicedWeeks = stats.weeks.slice(-52);
  const numWeeks = slicedWeeks.length;
  const size = 6.2;
  const gap = 2.0;

  // Positioned cleanly below header (y>=96) and well inside bottom edge (y<=338)
  const ox = 216;
  const oy = 104;

  // Painter's algorithm: back-to-front (gx + gy ascending)
  const voxels = [];
  for (let gx = 0; gx < numWeeks; gx++) {
    const col = slicedWeeks[gx] || [];
    for (let gy = 0; gy < col.length; gy++) {
      const day = col[gy];
      const lvl = Math.max(0, Math.min(4, day.level || 0));
      const height = lvl === 0 ? 4.2 : 11 + lvl * 12.5;
      const style = t.levels[lvl];
      voxels.push(drawVoxel(ox, oy, gx, gy, size, gap, height, style));
    }
  }

  // Language distribution from public repositories
  const langCounts = new Map();
  for (const r of stats.repos) {
    if (r.primaryLanguage?.name) {
      const name = r.primaryLanguage.name;
      langCounts.set(name, {
        count: (langCounts.get(name)?.count || 0) + 1,
        color: r.primaryLanguage.color || t.cyan,
      });
    }
  }
  const langs = [...langCounts.entries()].sort((a, b) => b[1].count - a[1].count);
  const totalLangs = langs.reduce((acc, [, v]) => acc + v.count, 0) || 1;

  let barX = 874;
  const barW = 352;
  const langBars = [];
  const langLegend = [];
  langs.slice(0, 4).forEach(([name, info], idx) => {
    const segW = Math.max(12, Math.round((info.count / totalLangs) * barW));
    langBars.push(
      `<rect x="${barX}" y="270" width="${segW}" height="8" rx="2" fill="${info.color}"/>`
    );
    barX += segW + 3;
    const lx = 874 + (idx % 2) * 176;
    const ly = 298 + Math.floor(idx / 2) * 20;
    const pct = Math.round((info.count / totalLangs) * 100);
    langLegend.push(
      `<circle cx="${lx + 5}" cy="${ly - 4}" r="3.5" fill="${info.color}"/>` +
        `<text x="${lx + 15}" y="${ly}" font-family="${MONO}" font-size="11" fill="${t.inkMid}">${esc(name)} ${pct}%</text>`
    );
  });

  const activeDays = slicedWeeks.flat().filter((d) => d.level > 0).length;
  const syncStamp = new Date().toISOString().slice(0, 10);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="3D Isometric GitHub Telemetry Skyline">
  <rect width="${w}" height="${h}" fill="${t.outer}"/>
  <rect x="4" y="4" width="${w - 8}" height="${h - 8}" rx="22" fill="${t.card}" stroke="${t.border}" stroke-width="2"/>
  <text x="38" y="38" font-family="${MONO}" font-size="12" font-weight="700" fill="${t.copper}" letter-spacing="1.5">TELEMETRY // 3D ISOMETRIC ACTIVITY SKYLINE</text>
  <text x="38" y="58" font-family="${SANS}" font-size="13.5" fill="${t.inkDim}">Rolling ${numWeeks}-week commit elevation · auto-synced via GitHub Actions.</text>

  ${voxels.join("\n  ")}

  <line x1="842" y1="36" x2="842" y2="${h - 36}" stroke="${t.border}" stroke-width="1"/>
  <rect x="874" y="38" width="352" height="86" rx="14" fill="${t.elevated}" stroke="${t.border}" stroke-width="1.2"/>
  <text x="894" y="64" font-family="${MONO}" font-size="11" font-weight="700" fill="${t.copper}">LIVE REPOSITORY TELEMETRY</text>
  <text x="894" y="100" font-family="${SANS}" font-size="28" font-weight="800" fill="${t.ink}">${stats.publicRepos} <tspan font-size="13" font-weight="600" fill="${t.inkDim}">PUBLIC REPOS</tspan></text>

  <rect x="874" y="138" width="170" height="84" rx="14" fill="${t.elevated}" stroke="${t.border}" stroke-width="1.2"/>
  <text x="892" y="164" font-family="${MONO}" font-size="10.5" fill="${t.inkMute}">52W ACTIVE DAYS</text>
  <text x="892" y="200" font-family="${SANS}" font-size="28" font-weight="800" fill="${t.ink}">${activeDays}</text>

  <rect x="1056" y="138" width="170" height="84" rx="14" fill="${t.elevated}" stroke="${t.border}" stroke-width="1.2"/>
  <text x="1074" y="164" font-family="${MONO}" font-size="10.5" fill="${t.inkMute}">FOLLOWERS</text>
  <text x="1074" y="200" font-family="${SANS}" font-size="28" font-weight="800" fill="${t.ink}">${stats.followers}</text>

  <text x="874" y="254" font-family="${MONO}" font-size="11" font-weight="700" fill="${t.inkDim}">PUBLIC REPO LANGUAGE MIX</text>
  ${langBars.join("\n  ")}
  ${langLegend.join("\n  ")}

  <text x="38" y="${h - 22}" font-family="${MONO}" font-size="11" fill="${t.inkMute}">LOW</text>
  ${t.levels
    .map(
      (lv, idx) =>
        `<rect x="${72 + idx * 16}" y="${h - 32}" width="11" height="11" rx="2.5" fill="${lv.top}" stroke="${lv.stroke}" stroke-width="0.8"/>`
    )
    .join("")}
  <text x="160" y="${h - 22}" font-family="${MONO}" font-size="11" fill="${t.inkMute}">PEAK  ·  SYNCED ${syncStamp}</text>
</svg>`;
}

async function main() {
  let stats;
  if (TOKEN) {
    try {
      stats = await fetchContributionsViaGraphQL();
    } catch (err) {
      console.warn("GraphQL fallback triggered:", err.message);
      stats = await fetchContributionsFallback();
    }
  } else {
    stats = await fetchContributionsFallback();
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  for (const theme of ["dark", "light"]) {
    const svg = renderTelemetrySvg(theme, stats);
    const outFile = path.join(OUT_DIR, `telemetry-${theme}.svg`);
    fs.writeFileSync(outFile, svg, "utf8");
    console.log(`Generated ${path.basename(outFile)} (${(svg.length / 1024).toFixed(1)} KB)`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
