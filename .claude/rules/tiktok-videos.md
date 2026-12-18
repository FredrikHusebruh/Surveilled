---
paths:
  - "videos/**"
  - "frontend/src/videos/**"
  - "frontend/videos.html"
---

# Marketing videos (TikTok)

Short vertical videos that advertise Surveilled on TikTok. They're **HyperFrames films** in `videos/films/`, one folder per film, built by `npm run film` and rendered by `npm run film:render` ([videos/README.md](../../videos/README.md) has the commands). Load the `hyperframes` skill (`.claude/skills/hyperframes/`) before writing a scene or a format: it holds HyperFrames' rules for timelines, clips, captions and audio.

The first pipeline (`frontend/src/videos/`, the Studio at `frontend/videos.html` and `videos/render.ts`) is superseded and due to be removed: make new videos as films.

## Start from the script

Write the script before anything is drawn. A good film is a small story or a real idea, not a tour of the board:

- **A hook that's about the world, not the game.** A real concept or piece of history (Bentham's panopticon, how a city's cameras add up, why being watched changes how people act), a character's moment (the note in the drawer), or a question. Then the turn: *that's this game*. Facts must be true and checkable; never accuse a real living person or a current government.
- **A character, when the story has one.** Operative K-7's backstory, the contact, the Ministry over the public address. The game's world is in `frontend/src/game/briefings.ts` and its canon in [lore.md](lore.md); our own words, never Orwell's.
- **The game when it's earned**: shown once the viewer knows why it matters, played for real (see Boards).
- **The call comes from the resistance, never the Ministry.** The Ministry is the regime being fought; it never asks the viewer to play. "Report for duty" belongs inside the game only. The resistance asks: "We need more eyes inside.", "Join the resistance."

Put the script in the plan for the owner to read before building.

### What worked in the story films (0005 onwards)

- **Have the manuscript reviewed before building.** Three reviewers read it: a first-time viewer scrolling TikTok, picture by picture (can every beat be read muted, in its time?), and script, facts and sound. Facts get checked in a source, and a claim that can't be confirmed is cut.
- **Hook:**
  - Frame 0 shows a dated mystery or a true piece of history (0005: the 14 March security tape that shows nothing; 0006: twelve coins, one fake).
  - The first line is the strongest one, never a lecture line ("In 1945, a puzzle went round…").
  - The ending returns to the hook and answers it (0005 cuts back to the same tape on "That's how they crossed the corridors unseen").
- **Series films:**
  - Name the whole before the part: "Four plans. This is the second.", over the four folders.
  - The orders carry on from the last part ("K-7, the corridors are marked. They end at…"). Never open an order with "Next,".
- **Plain words:**
  - Say what someone did, in order.
  - Poetic compression ("marked in secret, camera by camera") reads as unclear.
  - Over a board, say exactly what lights up ("the same hidden cells", not "the same cells").
- **Who speaks:**
  - The narrator shows the method in the game scene: "Here's how I marked my plans.", then what a number counts, then the level's rule.
  - The contact keeps the call: "Help overthrow the Ministry. Join us now."
  - A "how many to go" line is weaker than the call; end on the call.
- **The game's look stays in the game:** a story scene strikes a false figure in its own style (pencil), never with the game's stamp.

## Two looks

- **The game's look is for the game.** Whenever the game itself is on screen (its board, its cells, its typed numbers, its stamps and sounds, its poster), it looks and moves exactly as in [design.md](design.md): same tokens, faces and motion, played from exported boards.
- **Everything else gets its own look, chosen for the story.** A story or concept scene should *not* look like the game: no concrete ground, stencil stamps, tile cells or gaze yellow by default. Pick a visual language that serves the scene: cinematic light and shadow, archival photographs and documents, film grain, real textures, colour palettes of their own, illustration, kinetic type. Gradients, glow, blur, depth and camera moves are all fine here. The contrast is the point: the story feels like a world, and when the game appears it's recognisably the game.
- Story scenes may still *echo* the game (a camera icon, a floor plan, a typewriter) when the story calls for it, in their own style.
- A story film told in the dark sets `"look": "night"` in `film.json`: black ground between scenes and pale captions on a shadow, the spoken word in warm lamp light. Its scenes build their texture and light with `filmKit.look` (`shared/film-kit.js`): grain, vignette, rain, haze, flicker, glow, a CCTV picture, the resistance's mark, and for a documentary's reconstructions archive film (`archive`: dust, the odd scratch) and gate weave (`weave`). See `films/0003-never-alone`, and `films/0005-corridors` for a film told as a documentary.
- **In a night film the game stays inside the night.** Its board scene is played on a paper sheet in K-7's typewriter on the dark desk under the lamp (`setting: "desk"` in `tools/kit/board.ts`, set by `story.ts`): the board, its stamps and sounds exactly the game's, the desk's grain and light under the sheet only, never over the board. It opens on the scene before's last typed words settling into the sheet's letterhead, then types "Standing orders" on the sheet and ends the line with the bell and a carriage return (`deskSounds`; the scene's `lead` must cover `DESK_INTRO_S`), so the rules that follow are plainly orders, and closes punching in on the last camera marked, so the film cuts in and out of the game on a match. A film told as a documentary turns to the present here instead: `title` stamps the game's name on the sheet in place of "Standing orders", `taps` puts a fingertip press on each cell played, and the narrator shows the method ("Here's how I marked my plans.") with the rules in the present tense (see `films/0005-corridors`).
- Before hand-building a look, search the `hyperframes-registry` (grain, light leaks, camera moves, kinetic type, transitions) and use `media-use` for images or footage. Generating or fetching media from an outside service needs the owner's say-so first.

## Formats

- **`challenge`** (`tools/challenge.ts`): a board demo with a hook, a punch-in on one number, a countdown, the solve, a teaser and the call. 15 to 30 seconds. All data, no hand-made scenes.
- **`story`** (`tools/story.ts`): scenes in order, each with its spoken lines. A scene is either drawn by hand (`scenes/<id>.html`) or the game's board played from `board.json` (generated). No fixed length: as long as the story needs to be understood and holds (the owner dropped the 75-second cap with film 0006). Every second still has to earn its place; cut a scene before speeding one up.

## Format and safe area

- **1080×1920, 30 fps**, H.264 (yuv420p) with AAC at 48 kHz, mastered to **−14 LUFS** (true peak −1.5 dB). `npm run film:render` does all of this.
- **Words stay where TikTok, Reels and Shorts leave the frame clear**: 288 to 1248 px down, 120 to 888 px across, and only to 780 px below 840 px (the apps' button rail down the right edge). HyperFrames' check uses this, the strictest of the three apps.
- **Words are centred on the frame (x 540), never pushed left**: above y 840 they stand in `UPPER` (192 to 888), below it in `LOWER` (300 to 780), both in `tools/kit/scene.ts`. The rail is only in the lower half, so a left-aligned column for the whole height leaves every frame leaning left (`COLUMN`, 120 to 780, is the first films' and is not for new ones). Pictures run full-bleed as decoration.
- `npm run hf -- check films/<id>` must pass, with no `outside_safe_zone` warnings and no text under 28 px unless it's marked as texture (`data-layout-ignore`).

## Pace and motion

- **The first frame already shows the hook**: never open on black or an empty frame.
- **Something new every 1 to 3 seconds**: a cut, a move, a word stamped or typed, a reveal.
- **Beats are timed by the voice.** A scene lasts its lines (with its lead, gaps and tail) or its minimum. To let a picture land after a line, give the scene `"pauses": { "<line>": seconds }`: silence after that line while the picture holds. Hand-made scenes time themselves to words through named cues (see Engineering); never hand-time a moment to a line.
- In the game's scenes, motion is the game's own plus punch-ins (up to 1.4×, never past the board's edge). Story scenes move however the story needs.
- **Never** flash faster than 1.25 times a second.
- Closing lines hold at least 2 seconds before the film ends.

## Words

- **Only cameras see.** A number "counts the cameras that can see its cell"; it never "sees" anything.
- **Flat and deadpan in the game's voice**: no exclamation marks, no emoji, no hype, no "wait for it", no "only 1% can solve this".
- Fixed vocabulary when talking about the game: cameras, records, filing, Rectified, Seen, Toppled, Party records, Operative K-7, The Resistance. Inside the story, "plans" is fine (the briefings use it).
- **The post caption** (`meta.caption` in `film.json`) uses the same voice, plus a few plain hashtags.

## Captions

- **Always burned in** from the voice's own word timings; never hand-timed.
- At most 3 words and 16 letters a group, one line, under the picture inside the safe area. Courier Prime bold on a paper strip, the spoken word inverted.

## Cast

The same characters speak in every film, always with the same voice, so a viewer who sees two films hears the same people. Their voices live in `videos/films/voices.json` (Kokoro voice, and for Chatterbox the `actor` block: the reference clip's Kokoro voice, pace and words, and default delivery). Never recast a character for one film; change `voices.json` and say so to the owner.

| Speaker id | Who | Sounds like | Kokoro voice | Chatterbox reference | Default delivery |
|---|---|---|---|---|---|
| `operative` | **Operative K-7**, the narrator: an insider in the Ministry's Planning Office for eleven years, who drew its floor plans and now marks the cameras for the resistance. Tells their own story in the first person. Never gendered in the words. | A woman's voice, low, tired and close to the microphone; someone who has kept a secret for years. Flat when describing the Ministry, heavier at the stakes. | `af_heart` (1.04) | `af_heart` at 0.9 | exaggeration 0.45, cfg 0.35 |
| `contact` | **The resistance's contact**, the voice of The Resistance (never named): writes the note in K-7's drawer, welcomes K-7, gives the orders and asks the viewer to join. The call to action is always theirs. | A man's voice, British, low, quiet and urgent, almost a whisper; warm only for "Welcome, K-7." Clearly a different person from K-7. | `bm_george` (1.0) | `bm_george` at 0.9 | exaggeration 0.5, cfg 0.35; orders and the note at 0.45 / 0.3 |
| `contact-pa` | **The contact over the city's public address** (film 0007's dawn broadcast): the same man as `contact`, once the resistance holds the speakers. | The contact's voice, steady now, through a tannoy (added at build). | `bm_george` (1.0) | `bm_george` at 0.9 | exaggeration 0.5, cfg 0.35; the broadcast at 0.45 / 0.35 |
| `ministry-pa` | **The Ministry over the public address**: the regime speaking to the city. Inside the story only; it never asks the viewer to play. | A man's voice, flat, cold and unhurried, through a tannoy (band-limited, a little crushed, a hall echo, added at build). | `am_michael` (0.98) | `am_michael` at 0.95 | exaggeration 0.3, cfg 0.5 |
| `ministry` | **The Ministry** speaking directly, without the tannoy (an announcement, a verdict). Inside the story only. | A man's voice, cold, official, unhurried but never slow. | `am_michael` (1.05) | `am_michael` at 1.0 (film 0007) | exaggeration 0.3, cfg 0.5 |
| `resistance` | **The Resistance** reading rules and solves in challenge films (the board demos, no story). | Quick, low and practical. | `af_heart` (1.12) | none: challenge films use Kokoro | none |

- **The contact is a man** in every film, Kokoro and Chatterbox alike (`bm_george`); film 0002 was first voiced with a woman's voice (`bf_emma`) and re-voiced.
- **K-7 is never gendered in the words**: the game's letters address them only as "K-7,". Only the voice is a woman's. Keep it that way in scripts and captions.
- **A new character** gets its own speaker id, a row here, a Kokoro voice and an `actor` block in `voices.json`, and a reference clip (`uv run reference.py ../films/voices.json` in `videos/voice/`) before any line is acted. References come only from Kokoro's own voices, never a real person's recording.
- **Delivery that worked in film 0003** (exaggeration / cfg): K-7's story 0.4 to 0.55 / 0.3; the stakes 0.6 / 0.3; the contact's note and orders 0.45 / 0.3; the welcome 0.4 / 0.3; the call 0.5 / 0.3; the tannoy 0.3 / 0.5. Spell anything Chatterbox might misread in `say` ("K-seven" for "K-7").

## Voice and sound

- **House voices** in `videos/films/voices.json`: `operative` (K-7 telling the story), `contact` (the resistance, who asks the viewer to join), `resistance` (rules and solves in challenge films), `ministry` and `ministry-pa` (the regime, inside the story only; `ministry-pa` goes through a tannoy at build). Change a voice there, not per line. Kokoro grades its voices; check a new one for long pauses in its word timings before using it.
- **Two engines.** Kokoro (`videos/voice/speak.py`) is quick and flat: fine for challenge films. A story that needs feeling is **acted by Chatterbox** (`videos/actor/act.py`, `"engine": "chatterbox"` in `voiceover.json`), locally on the CPU:
  - Each speaker's `actor` block in `voices.json` names the Kokoro voice and words of its **reference clip** (`films/voices/<speaker>.wav`, made by `videos/voice/reference.py`), the voice Chatterbox imitates, so no real person's voice is ever cloned. Never use a recording of a real person as a reference.
  - **Direct per line** with `delivery`: `exaggeration` (feeling; 0.3 flat to 0.7 shaken) and `cfg` (lower is slower and looser). `say` reads a line differently from its caption, word for word ("K-seven" for "K-7").
  - Each line is acted in **takes** (`assets/voice/takes/`). `takes.json` flags a take whose transcript misses words or that stalls; the owner picks takes by ear and the line's `take` names the one used. Word timings come from a local whisper model matched to the script.
- **One or two short sentences per line.** Write numbers the way they're said ("seventeen ninety-one"); show them as digits on screen.
- **Sound**: the game's own sounds (`lib/sfx.ts`) for game moments, about 6 dB under the voice. Story scenes have their own, synthesised in `tools/foley.ts`: spot sounds at a scene's cues (a camera's servo, a match, static) and a **bed** per scene (`"bed"` in `film.json`: prison, city, office, night-office, cctv, street), crossfading between scenes and well under the voice. In a night film the game scene keeps the bed of the scene before it (the same bed plays on unbroken), low under the game's sounds; otherwise it has none. Any music or sound not made here must be licensed for commercial use, sit well under the voice, and never be a trending track (add those in the TikTok app).

## Boards

- **Export every board from the backend; never type numbers by hand:** `uv run python -m scripts.export_board --training N`, or `--layout ... --clue ...` for a drawn board. To show a method on its words before the hints solve the rest, add scripted moves (`--move select:16 --move stamp:16 --move clear:21 ...`; the exporter refuses a wrong one, such as a true Party record stamped) and give the board scene one `guided` cue per move in `film.json` (see `films/0006-archive`). A hand-made scene that shows a board reads it from `window.__film.board`.
- **Never show a live daily record or its solution.**

## Engineering

- **A film is data plus its hand-made scenes.** `npm run film -- <id>` writes `index.html`, `compositions/`, `assets/voice-fx/`, the copied shared assets and `assets/sfx/sfx.wav`. Never edit those; change the data, a scene or a format.
- **Hand-made scenes** (`scenes/<id>.html`) are HyperFrames sub-compositions: a `<template>` whose root has `data-composition-id` equal to the scene's id, one paused GSAP timeline registered on `window.__timelines`, ids prefixed per scene. They read `window.filmKit` (`shared/film-kit.js`): `scene(id)` gives each line's and word's start in the scene's seconds and the scene's named `cues` from `film.json`; `seeded`, `typeOut`, `thunk`, `snap` and `keystrike` help. A scene's sounds in `film.json` use the same cues, so a picture and its sound land together. A line typed on screen as it's spoken (each word's letters `typeStep` apart from the word's start) gets its keys from `typeKeys` with `"line"` (`spokenDelays` in `tools/kit/scene.ts`); `"typed"` types fixed text from a cue. A board scene in a night film can name the words it opens on with `"match"` (default "Operative K-7").
- **Pure functions of time:** no `Date.now`, timers, unseeded randomness or network fetches in a scene. Use `fromTo` with `immediateRender: false` for any later tween.
- **No rule is written twice.** Board states are the exported `GameView`s; timings come from `revealDelays`, `sightDistances` and `SWEEP_MS_PER_STEP` in `frontend/src/game/board.ts`; game sounds from `lib/sfx.ts`. Shared parts of formats live in `tools/kit/`.
- **Silhouettes** are solid black. Haze and window light go behind the figure, never over it, so pass the look helpers a layer that sits under the figure. Leave no props near the outline: a chair back read as a stray shadow in 0005.
- **Clear of the captions:**
  - Lower-thirds, labels and source lines stay out of the caption band (about y 1150–1250).
  - Papers that overlap on purpose (a file of folders) carry `data-layout-allow-overlap`, and only the top one carries a stamp.
  - Typed per-letter spans carry `data-layout-allow-occlusion` on the spans themselves, not their container.
- **A picture shared by two scenes** (the cold open's tape and its callback) lives once in the film's own `assets/` (for example `0005-corridors/assets/tape-corridor.svg`), shown as an `<img>`.
- **Length:**
  - Trim gaps, tails and pauses first, then cut a line; never speed up the voice.
  - The contact speaks slower than K-7, so a line moved between them changes the length.
  - Closing words and "Link in bio" still hold 2 s.
- **Rendering** needs several GB of free disk space for its frames. With less, `film:render` stops with "Low disk space"; free space (with the owner's say-so) and render again.
- Run `npm run check` and `npm run hf -- check films/<id>`, and look at stills of every scene (`npm run hf -- snapshot films/<id> --at ...`), before calling a film done.

## Organisation

- **One folder per film:** `videos/films/NNNN-slug/` with `film.json`, `voiceover.json`, `board.json` (if it shows the game), `scenes/` (story films), `assets/voice/` (generated, kept so building needs no Python), and HyperFrames' `hyperframes.json` and `meta.json`.
- **`meta.status`** in `film.json` moves from `draft` to `ready` (rendered and watched on a phone) to `posted`, with `postedOn` and the post's `url`.
- **The whole `videos/` folder is kept out of git** (owner decision; `/videos/` in `.gitignore`): films, voices, tools and renders live only on this machine, so back them up some other way. Rendered MP4s go to `videos/out/`.

## Checklist for a new film

1. Write the script and get it read.
2. Write `voiceover.json` and voice it: `uv run speak.py ../films/<id> --out assets/voice` in `videos/voice/` (Kokoro), or `uv run act.py ../films/<id>` in `videos/actor/` (Chatterbox, after `uv run reference.py ../films/voices.json` in `videos/voice/` for a new speaker). Look at the timings, or `takes.json`, for odd pauses and missed words, and have the owner pick takes.
3. Export the board, write `film.json` and the scenes.
4. `npm run film -- <id>`, `npm run hf -- check films/<id>`, stills of every scene.
5. Watch it in the preview (`npm run hf -- preview films/<id> --background`), with sound and then muted.
6. `npm run film:render -- <id>` and watch the MP4 on a phone.
7. Post it, then set `status: "posted"`, `postedOn` and `url`.

## Privacy

- **Films never show player data.** No real standings, no real share cards, nothing from Supabase.
- **Everything runs locally.** Kokoro, Chatterbox, whisper and the renderer run on this machine (their models are downloaded once from Hugging Face; Chatterbox's output carries Resemble AI's inaudible watermark), and the HyperFrames CLI runs with telemetry off (`npm run hf` sets it). Don't sign in to outside services or send a film's script, audio or pictures anywhere without the owner's say-so.
