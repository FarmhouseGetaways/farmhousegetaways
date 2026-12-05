// Writes the bedroom blocks from data/bedrooms.js into the two property pages.
// Run from the repo root: node tools/render-bedrooms.mjs

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { houses } from "../data/bedrooms.js";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");

function esc(value) {
  return String(value).replace(/[&<>"]/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;"
  }[c]));
}

function dim(n) {
  if (!Number.isInteger(n) || n <= 0) throw new Error("Image width and height must be positive integers");
  return String(n);
}

function house(id) {
  const found = houses[id];
  if (!found) throw new Error("Unknown house: " + id);
  return found;
}

function roomFacts(room) {
  return [room.beds, room.bath, ...(room.also || [])].filter(Boolean);
}

function boardLabel(room) {
  if (room.boardLabel) return `${room.n} &middot; ${esc(room.boardLabel)}`;
  return `Bedroom ${room.n}`;
}

export function boardHtml(houseId) {
  const data = house(houseId);
  const lines = data.rooms.map((room) => {
    const facts = roomFacts(room);
    if (!facts.length) throw new Error(`${houseId} bedroom ${room.n} has no beds or bath for the summary board`);
    return `<li><span class="k">${boardLabel(room)}</span><span class="dots"></span><span class="v">${facts.map(esc).join("<br>")}</span></li>`;
  });
  if (data.hallBaths) {
    lines.push(`<li><span class="k">${esc(data.hallBaths.label)}</span><span class="dots"></span><span class="v">${esc(data.hallBaths.value)}</span></li>`);
  }
  return lines.join("\n");
}

function imageTag(image, { shot }) {
  const srcset = image.srcset ? ` srcset="${esc(image.srcset)}"` : "";
  const sizes = image.sizes ? ` sizes="${esc(image.sizes)}"` : "";
  const cls = shot ? ` class="shot shot-169"` : "";
  return `<img${cls} src="${esc(image.src)}"${srcset}${sizes} width="${dim(image.width)}" height="${dim(image.height)}" loading="lazy" decoding="async" alt="${esc(image.alt)}">`;
}

function floorPlanHtml(plan) {
  if (!plan) {
    return `<figure class="floorplan">
  <div class="frame frame-wide">
    <p class="frame-note">Floor plan</p>
  </div>
</figure>`;
  }
  const href = plan.href || plan.src;
  return `<figure class="floorplan">
  <div class="floorplan-scroll">
    ${imageTag(plan, { shot: false })}
  </div>
  <figcaption>${esc(plan.caption)} <a href="${esc(href)}">Open it larger</a></figcaption>
</figure>`;
}

function navHtml(rooms) {
  const links = rooms.map((room) => `  <a href="#bedroom-${room.n}">Bedroom ${room.n}</a>`).join("\n");
  return `<nav class="bedroom-nav" aria-label="Bedrooms">
${links}
</nav>`;
}

function mediaHtml(room) {
  if (room.image) {
    return `<figure>\n  ${imageTag(room.image, { shot: true })}\n</figure>`;
  }
  return `<div class="frame frame-wide" aria-hidden="true">\n  <p class="bedroom-num">${room.n}</p>\n</div>`;
}

function roomHtml(room) {
  const facts = roomFacts(room);
  const lead = room.lead && room.image ? " bedroom-lead" : "";
  const heading = room.name
    ? `<p class="bedroom-kicker">Bedroom ${room.n}</p>\n<h3 class="subhead">${esc(room.name)}</h3>`
    : `<h3 class="subhead">Bedroom ${room.n}</h3>`;
  const list = facts.length
    ? `<ul class="bedroom-facts">\n${facts.map((fact) => `  <li>${esc(fact)}</li>`).join("\n")}\n</ul>`
    : "";
  const body = [heading, list].filter(Boolean).join("\n");
  return [
    `  <article class="bedroom${lead}" id="bedroom-${room.n}">`,
    nest(mediaHtml(room), "    "),
    "    <div class=\"bedroom-body\">",
    nest(body, "      "),
    "    </div>",
    "  </article>"
  ].join("\n");
}

export function detailHtml(houseId) {
  const data = house(houseId);
  const parts = [
    floorPlanHtml(data.floorPlan),
    navHtml(data.rooms),
    `<div class="bedrooms">\n${data.rooms.map(roomHtml).join("\n")}\n</div>`
  ];
  if (data.hallBaths && data.hallBaths.note) {
    parts.push(`<div class="prose rooms-note">\n  <p>${esc(data.hallBaths.note)}</p>\n</div>`);
  }
  return parts.join("\n");
}

function nest(html, pad) {
  return html.split("\n").map((line) => (line.length ? pad + line : line)).join("\n");
}

export function blockInner(kind, houseId) {
  const pad = kind === "board" ? "          " : "      ";
  const raw = kind === "board" ? boardHtml(houseId) : detailHtml(houseId);
  return nest(raw, pad);
}

const BLOCKS = [
  { file: "red-barn-ranch.html", kind: "board", houseId: "red-barn-ranch" },
  { file: "red-barn-ranch.html", kind: "detail", houseId: "red-barn-ranch" },
  { file: "mountain-retreat.html", kind: "detail", houseId: "mountain-retreat" }
];

export function applyToHtml(html, kind, houseId) {
  const name = kind === "board" ? "bedrooms-board" : "bedrooms-detail";
  const start = `${name}:start ${houseId}`;
  const end = `${name}:end ${houseId}`;
  const re = new RegExp(`<!-- ${start} -->[\\s\\S]*?<!-- ${end} -->`);
  if (!re.test(html)) throw new Error(`Missing bedroom markers for ${houseId} ${kind} `);
  const pad = kind === "board" ? "          " : "      ";
  return html.replace(re, `<!-- ${start} -->\n${blockInner(kind, houseId)}\n${pad}<!-- ${end} -->`);
}

export function renderFiles() {
  const byFile = new Map();
  for (const block of BLOCKS) {
    if (!byFile.has(block.file)) byFile.set(block.file, []);
    byFile.get(block.file).push(block);
  }
  for (const [file, blocks] of byFile) {
    const full = path.join(ROOT, file);
    let html = fs.readFileSync(full, "utf8");
    for (const block of blocks) html = applyToHtml(html, block.kind, block.houseId);
    fs.writeFileSync(full, html);
  }
}

function isDirectRun() {
  const entry = process.argv[1];
  if (!entry) return false;
  return import.meta.url === pathToFileURL(entry).href;
}

if (isDirectRun()) renderFiles();
