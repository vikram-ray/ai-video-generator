# AI Video Generator

Use **Cursor** to create short explainer videos from any topic. Clone the repo, add your ElevenLabs API key, then in Cursor you @ the instruction file and give a topic — Cursor generates the script, composition, and voiceover script. You run two commands and get an MP4.

## Quick start

1. **Clone**
   ```bash
   git clone <this-repo>
   cd ai-video-gen
   npm install
   ```

2. **Add env**  
   Create a file named `env` in the project root (no leading dot):
   ```bash
   ELEVENLABS_API_KEY=your_key_here
   ```
   Do not commit `env`; it is gitignored.

3. **Create a video with Cursor**  
   Open the project in Cursor. In chat:
   - @ mention **`prompts/CREATE_VIDEO.md`**
   - Give a **topic** (e.g. "How Persia became modern Iran", "Why Dubai has no income tax")

   Cursor will add a script, a new video composition, a voiceover script, and npm scripts for that topic. It can also add new layout components if needed.

4. **Generate voiceover and render**
   ```bash
   npm run voiceover:<topic-slug>   # e.g. voiceover:persia
   npm run studio                    # Preview; pick your composition
   npm run render:<topic-slug>       # e.g. render:persia → output/persia-video.mp4
   ```

## What this repo is

- **Remotion** (React) renders the video: animated scene layouts over a gradient, synced to voiceover.
- **ElevenLabs** TTS generates the voiceover; a script stitches per-scene audio with FFmpeg.
- **No backend.** Cursor generates the code; you run voiceover + render locally.

**Sample output (real video):** [sample-output/nvidia-video.mp4](sample-output/nvidia-video.mp4) — "Why NVIDIA Became the Most Important Company" (~2 min).

Included example in code: same topic (`npm run voiceover`, `npm run studio`, `npm run render`).

## Tech stack

- **Remotion** — 1080×1920, 30fps
- **ElevenLabs** — `@elevenlabs/elevenlabs-js`
- **FFmpeg** — audio concat and silence padding (`brew install ffmpeg`)

## Project structure

```
prompts/
  CREATE_VIDEO.md      # Instruction for Cursor: how to create a video from a topic

.cursor/rules/
  ai-video-gen.mdc     # Rule: when user asks for a video, follow prompts/CREATE_VIDEO.md

src/remotion/
  index.ts             # Remotion entry
  Root.tsx             # Registers all compositions
  Video.tsx            # NVIDIA video (example)
  data/
    nvidia-script.ts   # Example script
  components/
    SceneLayout.tsx    # Picks layout per scene
    GradientBackground.tsx
    layouts/           # StatCard, BigStatement, TypewriterBlock, SplitReveal, QuoteSlam

scripts/
  generate-voiceover.mjs   # NVIDIA voiceover (template for new topics)

sample-output/         # Sample rendered video (committed)
public/audio/          # Generated voiceovers (gitignored)
output/                # Your rendered MP4s (gitignored)
```

## Notes

- When concatenating MP3s, scripts must **re-encode** (`-ar 44100 -ac 2 -b:a 128k`), not `-c copy`, or playback can be silent.
- If voiceover is silent in Remotion Studio, hard reload the tab (`Cmd+Shift+R`).
