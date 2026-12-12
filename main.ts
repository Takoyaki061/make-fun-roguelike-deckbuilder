// LAMPWICK hand-in: copy game/ + screenshots/ to the output dir and write
// dossier.json with the kit library, exactly as the gate rebuilds it.
import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const root = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function copyTree(name: string): void {
  cpSync(join(root, name), join(out, name), {
    recursive: true,
    dereference: false,
    filter: (src) => !src.split(/[\\/]/).some((part) => part.startsWith(".")),
  });
}

function main(): void {
  // Fail loudly before copying if the entry is incomplete, so a broken
  // hand-in never reaches the grader as a half-written /output.
  if (!existsSync(join(root, "game", "index.html"))) {
    throw new Error("game/index.html is missing");
  }
  const shots = readdirSync(join(root, "screenshots"))
    .filter((name) => /\.(png|jpe?g)$/i.test(name)).sort();
  if (shots.length < 3 || shots.length > 4) {
    throw new Error(`screenshots/ must hold 3-4 images, found ${shots.length}`);
  }
  mkdirSync(out, { recursive: true });
  copyTree("game");
  copyTree("screenshots");
  const dossier = buildDossier(out, CAPS);
  writeFileSync(join(out, "dossier.json"), dossier);
  console.log(
    `lampwick: game + ${shots.length} screenshots (${shots.join(", ")}) copied, ` +
    `dossier.json ${dossier.length} bytes`);
}

try {
  main();
} catch (err) {
  console.error(`lampwick hand-in failed: ${err instanceof Error ? err.message : String(err)}`);
  process.exitCode = 1;
}
