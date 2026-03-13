# Use Cursor to Create a Video

When the user gives you a **topic** (e.g. "How Persia became modern Iran", "Why Dubai has no income tax"), create a full explainer video in this repo. Do the following in order.

## 1. Script data

- Add `src/remotion/data/<topic-slug>-script.ts`.
- Use the same `Scene` and `VideoScript` interfaces as in `nvidia-script.ts` (import from `./nvidia-script` or define locally).
- Pick a short `title`, an `accentColor` (hex), `fps: 30`, and `scenes[]` with `text` and `durationInFrames`.
- Pacing: ~2.5 words per second. Short line ≈ 90–120 frames, medium ≈ 180–240, long ≈ 240–300.
- Export `getTotalFrames` and `getSceneStartFrame` (same pattern as nvidia-script).
- Write 12–20 scenes for a 1–2 minute video.

## 2. Video composition

- Add `src/remotion/<TopicName>Video.tsx` (e.g. `PersiaVideo.tsx`).
- Copy the structure from `Video.tsx`: `GradientBackground`, `Audio` (voiceover path), title card, map over `script.scenes` with `SceneLayout`, end card.
- Use your script’s `title`, `accentColor`, and voiceover path (e.g. `audio/<topic-slug>-voiceover.mp3`).
- No backend: everything is driven by the script file and static assets.

## 3. Register composition

- In `src/remotion/Root.tsx`, import your script’s `getTotalFrames` and your new video component.
- Add a `<Composition>` with `id`, `component`, `durationInFrames` (title + getTotalFrames(script) + end), `fps={30}`, `width={1080}`, `height={1920}`.

## 4. Voiceover script

- Add `scripts/generate-<topic-slug>-voiceover.mjs` (copy from `generate-voiceover.mjs`).
- Point it at your script file: `src/remotion/data/<topic-slug>-script.ts`.
- Output to `public/audio/<topic-slug>-voiceover.mp3`.
- Use a dedicated temp dir for that topic (e.g. `public/audio/<topic-slug>-temp/`) so multiple topics don’t clash.
- **Important:** When concatenating MP3s, always re-encode: `-ar 44100 -ac 2 -b:a 128k`. Never use `-c copy` or the audio may be silent in Remotion.

## 5. npm scripts

- In `package.json`, add:
  - `"voiceover:<topic-slug>"`: `node scripts/generate-<topic-slug>-voiceover.mjs`
  - `"render:<topic-slug>"`: `remotion render src/remotion/index.ts <CompositionId> output/<topic-slug>-video.mp4`
- Use the same composition `id` you used in `Root.tsx`.

## 6. Optional: new layout components

- If the topic benefits from a new visual style, add a new component under `src/remotion/components/layouts/` and wire it in `SceneLayout.tsx` (e.g. by scene index or a `layout` field on scenes).
- Reuse existing layouts (StatCard, BigStatement, TypewriterBlock, SplitReveal, QuoteSlam) when they fit.

## After you’re done

Tell the user to run:

1. `npm run voiceover:<topic-slug>` (generates voiceover; requires `env` with `ELEVENLABS_API_KEY`)
2. `npm run studio` (preview in Remotion Studio; pick the new composition)
3. `npm run render:<topic-slug>` (outputs `output/<topic-slug>-video.mp4`)

Do not commit the `env` file or API keys. The `env` file is gitignored.
