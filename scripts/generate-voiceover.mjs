/**
 * Generates per-scene voiceovers using ElevenLabs, then stitches them
 * into a single public/audio/voiceover.mp3 with silence padding so each
 * scene's audio aligns with its Remotion Sequence timing.
 *
 * Usage:  node scripts/generate-voiceover.mjs
 *
 * Requires: ffmpeg installed on your system (brew install ffmpeg)
 */

import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

// ── Config ────────────────────────────────────────────────────────────────────
const VOICE_ID = "JBFqnCBsd6RMkjVDRZzb"; // George – deep, authoritative
const MODEL_ID = "eleven_multilingual_v2";
const OUTPUT_FORMAT = "mp3_44100_128";
const FPS = 30;
const TITLE_DURATION_FRAMES = FPS * 3; // 3s title card before scenes

const AUDIO_DIR = path.join(ROOT, "public", "audio");
const TEMP_DIR = path.join(AUDIO_DIR, "temp");
// ─────────────────────────────────────────────────────────────────────────────

// Load API key from env file
const envPath = path.join(ROOT, "env");
const envContent = fs.readFileSync(envPath, "utf-8");
const apiKeyMatch = envContent.match(/ELEVENLABS_API_KEY=(.+)/);
if (!apiKeyMatch) {
  console.error("ELEVENLABS_API_KEY not found in env file");
  process.exit(1);
}
const apiKey = apiKeyMatch[1].trim();

// Load script
const scriptPath = path.join(ROOT, "src", "remotion", "data", "nvidia-script.ts");
const scriptContent = fs.readFileSync(scriptPath, "utf-8");

// Parse scenes from TS source (simple regex extraction)
const sceneMatches = [...scriptContent.matchAll(/text:\s*"([^"]+)"/g)];
const scenes = sceneMatches.map((m) => m[1]);

const durationMatches = [...scriptContent.matchAll(/durationInFrames:\s*(\d+)/g)];
const durations = durationMatches.map((m) => parseInt(m[1]));

if (scenes.length !== durations.length) {
  console.error("Scene/duration count mismatch — check nvidia-script.ts");
  process.exit(1);
}

console.log(`Found ${scenes.length} scenes`);

const client = new ElevenLabsClient({ apiKey });

fs.mkdirSync(TEMP_DIR, { recursive: true });

// ── Step 1: Generate audio for each scene ────────────────────────────────────
for (let i = 0; i < scenes.length; i++) {
  const outPath = path.join(TEMP_DIR, `scene-${i}.mp3`);
  if (fs.existsSync(outPath)) {
    console.log(`  [skip] scene ${i} already exists`);
    continue;
  }

  console.log(`  [${i + 1}/${scenes.length}] Generating: "${scenes[i].slice(0, 50)}..."`);

  const audioStream = await client.textToSpeech.convert(VOICE_ID, {
    text: scenes[i],
    modelId: MODEL_ID,
    outputFormat: OUTPUT_FORMAT,
  });

  // Collect stream into buffer
  const chunks = [];
  for await (const chunk of audioStream) {
    chunks.push(chunk);
  }
  fs.writeFileSync(outPath, Buffer.concat(chunks));
  console.log(`     Saved: scene-${i}.mp3`);
}

// ── Step 2: Pad each scene audio to match its Remotion durationInFrames ───────
// Title card offset (3s) is added as silence at the start
const paddedFiles = [];

// Add 3s silence for title card
const titleSilencePath = path.join(TEMP_DIR, "title-silence.mp3");
const titleSecs = TITLE_DURATION_FRAMES / FPS;
execSync(
  `ffmpeg -y -f lavfi -i anullsrc=r=44100:cl=stereo -t ${titleSecs} -q:a 9 -acodec libmp3lame "${titleSilencePath}"`,
  { stdio: "pipe" }
);
paddedFiles.push(titleSilencePath);

for (let i = 0; i < scenes.length; i++) {
  const scenePath = path.join(TEMP_DIR, `scene-${i}.mp3`);
  const paddedPath = path.join(TEMP_DIR, `scene-${i}-padded.mp3`);
  const targetSecs = durations[i] / FPS;

  // Get actual audio duration
  const probeOut = execSync(
    `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${scenePath}"`
  )
    .toString()
    .trim();
  const actualSecs = parseFloat(probeOut);

  const silenceSecs = Math.max(0, targetSecs - actualSecs);

  if (silenceSecs > 0.05) {
    const silencePath = path.join(TEMP_DIR, `silence-${i}.mp3`);
    execSync(
      `ffmpeg -y -f lavfi -i anullsrc=r=44100:cl=stereo -t ${silenceSecs.toFixed(3)} -q:a 9 -acodec libmp3lame "${silencePath}"`,
      { stdio: "pipe" }
    );
    // Concat scene + silence
    const listPath = path.join(TEMP_DIR, `list-${i}.txt`);
    fs.writeFileSync(listPath, `file '${scenePath}'\nfile '${silencePath}'\n`);
    execSync(
      `ffmpeg -y -f concat -safe 0 -i "${listPath}" -ar 44100 -ac 2 -b:a 128k "${paddedPath}"`,
      { stdio: "pipe" }
    );
  } else {
    fs.copyFileSync(scenePath, paddedPath);
  }

  paddedFiles.push(paddedPath);
  console.log(`  [padded] scene ${i}: ${actualSecs.toFixed(2)}s audio → ${targetSecs}s slot`);
}

// ── Step 3: Concatenate all padded files into final voiceover.mp3 ─────────────
const concatListPath = path.join(TEMP_DIR, "concat-all.txt");
fs.writeFileSync(concatListPath, paddedFiles.map((f) => `file '${f}'`).join("\n") + "\n");

const finalPath = path.join(AUDIO_DIR, "voiceover.mp3");
// Re-encode (not copy) so timestamps are clean and continuous — avoids silent playback in browsers
execSync(
  `ffmpeg -y -f concat -safe 0 -i "${concatListPath}" -ar 44100 -ac 2 -b:a 128k "${finalPath}"`,
  { stdio: "inherit" }
);

console.log(`\nDone! Voiceover saved to: public/audio/voiceover.mp3`);
console.log(`Now update Video.tsx to use the voiceover audio.`);
