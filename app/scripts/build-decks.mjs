// Turns datasets/*.yaml into public/data/decks.json, copies the media the decks
// link to into public/data/media/, and lists the reward pictures in
// public/data/rewards.json. Runs the dataset check first and stops if it fails.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { load } from "js-yaml";

const APP_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const REPO_DIR = path.resolve(APP_DIR, "..");
const REWARD_EXT = new Set([".svg", ".png", ".jpg", ".jpeg", ".webp", ".gif"]);

export class BuildError extends Error {}

function pythonCommand() {
  if (process.env.PYTHON) return process.env.PYTHON;
  return process.platform === "win32" ? "python" : "python3";
}

export function runDatasetCheck(datasetsDir) {
  const script = path.join(REPO_DIR, "tools", "check_datasets", "check_datasets.py");
  const result = spawnSync(pythonCommand(), [script, "--datasets-dir", datasetsDir], {
    encoding: "utf8",
  });
  if (result.error) {
    throw new BuildError(`Could not run the dataset check (${pythonCommand()}): ${result.error.message}`);
  }
  if (result.status !== 0) {
    throw new BuildError(`Dataset check failed:\n${result.stdout}${result.stderr}`);
  }
  return result.stdout;
}

function copyFile(from, to) {
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
}

/**
 * @param {{datasetsDir?: string, outDir?: string, rewardsDir?: string, check?: boolean}} options
 */
export function buildDecks(options = {}) {
  const datasetsDir = options.datasetsDir ?? path.join(REPO_DIR, "datasets");
  const outDir = options.outDir ?? path.join(APP_DIR, "public", "data");
  const rewardsDir = options.rewardsDir ?? path.join(APP_DIR, "public", "rewards");
  if (options.check !== false) runDatasetCheck(datasetsDir);

  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  const files = fs.readdirSync(datasetsDir).filter((f) => f.endsWith(".yaml")).sort();
  const copied = new Set();
  const media = (link) => {
    if (!copied.has(link)) {
      copyFile(path.join(datasetsDir, link), path.join(outDir, link));
      copied.add(link);
    }
    return `data/${link}`;
  };

  const decks = files.map((file) => {
    const deck = load(fs.readFileSync(path.join(datasetsDir, file), "utf8"));
    return {
      id: String(deck.id),
      name: String(deck.name),
      date: deck.date instanceof Date ? deck.date.toISOString().slice(0, 10) : String(deck.date),
      cards: deck.cards.map((c) => ({
        id: String(c.id),
        key: String(c.key),
        en: String(c.en),
        pl: String(c.pl),
        image: media(c.image),
        audioEn: media(c.audio_en),
        audioPl: media(c.audio_pl),
      })),
    };
  });
  // Newest deck first, so the latest school unit is at the top of the list.
  decks.sort((a, b) => b.date.localeCompare(a.date) || a.name.localeCompare(b.name, "pl"));
  fs.writeFileSync(path.join(outDir, "decks.json"), JSON.stringify({ decks }, null, 2));

  const rewards = fs.existsSync(rewardsDir)
    ? fs
        .readdirSync(rewardsDir)
        .filter((f) => REWARD_EXT.has(path.extname(f).toLowerCase()))
        .sort()
        .map((f) => `rewards/${f}`)
    : [];
  fs.writeFileSync(path.join(outDir, "rewards.json"), JSON.stringify({ rewards }, null, 2));

  const oznacza = path.join(APP_DIR, "public", "sounds", "pl", "oznacza.mp3");
  if (!fs.existsSync(oznacza)) {
    console.warn(
      'warning: public/sounds/pl/oznacza.mp3 is missing; "Jeszcze nie" will skip the word "oznacza". ' +
        "Record it with tools/word_audio/word_audio.py (see app/README.md).",
    );
  }
  if (rewards.length === 0) {
    console.warn("warning: no reward pictures in public/rewards/; the app uses its built-in rocket picture.");
  }

  return { decks, rewards, mediaCount: copied.size };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const { decks, rewards, mediaCount } = buildDecks();
    console.log(
      `decks: ${decks.length} (${decks.map((d) => `${d.id}: ${d.cards.length} cards`).join(", ")}), ` +
        `media files: ${mediaCount}, reward pictures: ${rewards.length}`,
    );
  } catch (err) {
    console.error(err instanceof BuildError ? err.message : err);
    process.exit(1);
  }
}
