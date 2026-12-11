# REFİKOĞLU real-estate videos — production notes

Remotion project lives in `my-video/`. Finished videos go to `my-video/final/`, sources in `my-video/src/`, assets in `my-video/public/<project>/`.
Render with `npx remotion render <Comp> out/x.mp4 --browser-executable=/opt/pw-browsers/chromium --codec=h264 --crf=18 --concurrency=3`, then re-encode to `final/` (crf 21, aac 192k, faststart).

## Client feedback to apply on every new project (from the Kayaşehir/Nevbahar review)

- Quality bar: the earlier projects (Bağcılar 3D, Batışehir, İstova, Kırklareli land) were judged better than the Kayaşehir video. Aim for their level of finish; do not over-rely on AI-generated transformation shots.
- Voice-over: the Kayaşehir VO had problems (mixed/reused lines, mispronunciations, missing sentences). Record every line fresh for the project with the Harrison voice, check each clip by listening/transcribing before use, and do not patch in lines from other projects.
- Sound effects: keep them light and subtle (soft whooshes / gentle hits), never loud booms over the voice.
- Opening shot: start from the project and move toward the nature/forest (project → forest), not from the forest to the project.
- Location: whenever possible use real aerial/drone or satellite imagery of the site to show where the project is and mark the important nearby places (metro, hospitals, malls, airport, parks) on it.

## Standing preferences

- Voice: ElevenLabs "Harrison" via Higgsfield `text2speech_v2` (voice_id 573e5163-59b3-4926-aab1-951ef2985f81). One sentence per clip, measure durations, sync scenes to the clips.
- Arabic place names: write Turkish names in Latin inside Arabic sentences when pronunciation is risky (e.g. "Güneşli").
- Logo top-left during the video; logo + phone `+90 534 878 42 22` at the end. Use the original logo colours (black + copper, `public/onur/r/logo_dark.png`) on a light card.
- Text and numbers must NOT animate (no letter-by-letter, no counters, no flips/slides) — a light fade-in only. The phone number is always static.
- Keep videos ≤ 40 s when the client asks for short versions; music-only versions should be the more cinematic one.
- Remove other developers' logos/watermarks from imagery; do not invent prices, dates or figures.
- Before sending any video, run a full-frame check for corrupted/tiled frames and jump cuts (`verify.py` approach: tile-repeat detector + frame-difference spikes). Avoid CSS blur/backdrop-filter on full-frame 3D layers and stacking many copies of large images — they caused corrupted frames.
- Drone source videos from Drive are often edited masters with internal cuts: detect scene cuts and cut clips inside a single shot.
- Higgsfield: max 3 concurrent jobs; a "grace period daily limit" error means the account plan needs attention — tell the user.
