// Generates the project illustrations in assets/projects/*.svg
// Run: node scripts/make-project-images.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const out = join(dirname(fileURLToPath(import.meta.url)), "..", "assets", "projects");
mkdirSync(out, { recursive: true });

const NAVY = "#0a192f", TEAL = "#54d6bb", ORANGE = "#f97316", MUTED = "#9db0c9";
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

const projects = [
  { file: "dialnexa-ai-calling", title: "DialNexa AI calling", sub: "Zoho CRM  >  lead workflow",
    nodes: ["New lead", "AI call", "CRM updated", "Round robin", "Owner notified"], hot: [1] },
  { file: "claude-estimate-assistant", title: "Claude AI estimate assistant", sub: "Zoho CRM + Zoho Books  >  MCP",
    nodes: ["CRM deal", "Books items", "Preview", "Approval", "Draft Estimate"], hot: [3] },
  { file: "crm-bridge", title: "Magppie to Sunrooof CRM Bridge", sub: "Two Zoho CRM organizations  >  OAuth",
    nodes: ["Magppie CRM", "Bridge", "Sunrooof CRM"], hot: [1] },
  { file: "psm-auto-dialer", title: "PSM Auto-Dialer", sub: "Ozonetel calls  >  Zoho CRM stages",
    nodes: ["CRM lead", "Ozonetel call", "Stage change", "CRM updated"], hot: [2] },
  { file: "crm-widgets", title: "Custom Zoho CRM widgets", sub: "Blueprint transitions  >  JavaScript + Deluge",
    nodes: ["Blueprint stage", "Widget form", "Next stage"], hot: [1] },
  { file: "campaigns-billing", title: "Campaigns and billing automation", sub: "Zoho Campaigns + Zoho Books",
    nodes: ["Campaign", "Open and click", "CRM", "Invoice"], hot: [1] },
];

const W = 640, H = 400, NW = 150, NH = 56;

function layout(n) {
  if (n <= 3) {
    const gap = (W - 80 - n * NW) / Math.max(n - 1, 1);
    const total = n * NW + (n - 1) * gap;
    const x0 = (W - total) / 2;
    return Array.from({ length: n }, (_, i) => ({ x: x0 + i * (NW + gap), y: 170 }));
  }
  const gap = (W - 80 - 3 * NW) / 2;
  const row = (i, y) => ({ x: 40 + i * (NW + gap), y });
  return Array.from({ length: n }, (_, i) => (i < 3 ? row(i, 130) : row(i - 3, 245)));
}

function svg(p) {
  const pos = layout(p.nodes.length);
  let body = "";
  // connectors first
  for (let i = 0; i < pos.length - 1; i++) {
    const a = pos[i], b = pos[i + 1];
    const sameRow = a.y === b.y;
    if (sameRow) {
      const x1 = a.x + NW, x2 = b.x, y = a.y + NH / 2;
      body += `<path d="M${x1} ${y} H${x2 - 6}" stroke="${TEAL}" stroke-width="2" stroke-dasharray="5 5" fill="none"/>` +
        `<path d="M${x2 - 6} ${y - 5} L${x2} ${y} L${x2 - 6} ${y + 5}" fill="none" stroke="${TEAL}" stroke-width="2"/>`;
    } else {
      const x1 = a.x + NW / 2, y1 = a.y + NH, x2 = b.x + NW / 2, y2 = b.y, mid = (y1 + y2) / 2;
      body += `<path d="M${x1} ${y1} V${mid} H${x2} V${y2 - 6}" stroke="${TEAL}" stroke-width="2" stroke-dasharray="5 5" fill="none"/>` +
        `<path d="M${x2 - 5} ${y2 - 6} L${x2} ${y2} L${x2 + 5} ${y2 - 6}" fill="none" stroke="${TEAL}" stroke-width="2"/>`;
    }
  }
  p.nodes.forEach((label, i) => {
    const { x, y } = pos[i];
    const hot = p.hot.includes(i);
    const stroke = hot ? ORANGE : TEAL;
    const fill = hot ? "rgba(249,115,22,0.14)" : "rgba(84,214,187,0.09)";
    body += `<rect x="${x}" y="${y}" width="${NW}" height="${NH}" rx="14" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>` +
      `<circle cx="${x + 18}" cy="${y + NH / 2}" r="5" fill="${stroke}"/>` +
      `<text x="${x + 34}" y="${y + NH / 2 + 5}" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="600" fill="#e6eef9">${esc(label)}</text>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(p.title)} flow diagram">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0f2744"/><stop offset="1" stop-color="${NAVY}"/></linearGradient>
    <pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="rgba(255,255,255,0.06)"/></pattern>
  </defs>
  <rect width="${W}" height="${H}" rx="18" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" rx="18" fill="url(#dots)"/>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="18" fill="none" stroke="rgba(255,255,255,0.12)"/>
  <rect x="0" y="0" width="${W}" height="44" rx="18" fill="rgba(255,255,255,0.05)"/>
  <rect x="0" y="26" width="${W}" height="18" fill="rgba(255,255,255,0.05)"/>
  <circle cx="26" cy="22" r="6" fill="#ff5f57"/><circle cx="46" cy="22" r="6" fill="#febc2e"/><circle cx="66" cy="22" r="6" fill="#28c840"/>
  <text x="${W / 2}" y="27" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="12" fill="${MUTED}">${esc(p.file)}.flow</text>
  <text x="40" y="84" font-family="Montserrat, Inter, Arial, sans-serif" font-size="20" font-weight="800" fill="#ffffff">${esc(p.title)}</text>
  <text x="40" y="106" font-family="JetBrains Mono, monospace" font-size="12" fill="${ORANGE}">${esc(p.sub)}</text>
  ${body}
  <text x="40" y="${H - 28}" font-family="JetBrains Mono, monospace" font-size="11" fill="${MUTED}">// illustration of the workflow, not a screenshot of company data</text>
</svg>
`;
}

for (const p of projects) writeFileSync(join(out, `${p.file}.svg`), svg(p));
console.log(`Wrote ${projects.length} images to ${out}`);
