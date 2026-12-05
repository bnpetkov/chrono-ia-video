#!/usr/bin/env node
// Walks src/videos/*/index.tsx, finds each video's voice-mp3 template
// literal, and fails loudly if a beat's file is missing. This is the only
// thing that catches a broken audio path: staticFile() resolves at render
// time, so neither `remotion compositions` nor a still render ever sees it.
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const VIDEOS_DIR = path.join(ROOT, "src", "videos");

let failed = false;

for (const name of fs.readdirSync(VIDEOS_DIR)) {
  const indexPath = path.join(VIDEOS_DIR, name, "index.tsx");
  const beatsPath = path.join(VIDEOS_DIR, name, "beats.json");
  if (!fs.existsSync(indexPath) || !fs.existsSync(beatsPath)) continue;

  const src = fs.readFileSync(indexPath, "utf8");
  const match = src.match(/staticFile\(`(voice\/[^`]*\$\{[a-zA-Z]+\}[^`]*)`\)/);
  if (!match) {
    console.log(`SKIP  ${name}: no voice staticFile() template found`);
    continue;
  }
  const template = match[1]; // e.g. "voice/claude-code/beat${beat}.mp3"
  const beatCount = JSON.parse(fs.readFileSync(beatsPath, "utf8")).length;

  const missing = [];
  for (let i = 1; i <= beatCount; i++) {
    const rel = template.replace(/\$\{[a-zA-Z]+\}/, String(i));
    const full = path.join(ROOT, "public", rel);
    if (!fs.existsSync(full)) missing.push(rel);
  }

  if (missing.length > 0) {
    failed = true;
    console.error(`FAIL  ${name}: ${missing.length}/${beatCount} voice file(s) missing`);
    for (const m of missing) console.error(`        public/${m}`);
  } else {
    console.log(`OK    ${name}: ${beatCount}/${beatCount} voice files present`);
  }
}

if (failed) {
  console.error("\nvoice check failed — fix the path(s) above before rendering.");
  process.exit(1);
}
console.log("\nvoice check passed.");
