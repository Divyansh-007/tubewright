# Notes for Claude

One video is one JSON file. Write JSON first. Change `src/` only when a video needs a new kind of scene.

`"format"`: `short` (default, upright 1080x1920, up to 180 seconds) or `wide` (1920x1080, up to 20 minutes).

## Scenes (30 frames = 1 second)
- `hook`: line1, line2, up to 2 alerts {at, from, big, small, tone?}. The second alert is bad news unless it has `tone: "good"`. It must be readable on frame 0, so give the first alert `at: -20`. `icon` puts a prop beside the person, who then holds no phone.
- `talk`: question, answer, answerAt, stamp {at, big, small}. In the cartoon style the first two different people in `voice` ask and answer.
- `flow`: 2 or 3 nodes (up to 4 when wide), up to 7 messages (12 when wide or notebook) {at, from, to, text, tone, lost}, notes {at, text, tone}, counter {at, text, tone}. The same `from` and `to` draws a box on that node. `lost: true` draws a broken arrow.
- `steps`, cartoon, notebook and wide big: title, items {at, text, tone}. Up to 5, or 6 when wide.
- `punch`: lead, term, lines, linesAt, cta, ctaAt. In the notebook style the last line is red; `linesTone` changes that.
- `compare`, notebook only when upright: left, right, up to 4 rows {at, label, left, right, leftTone, rightTone}.
- `inside`, wide cartoon only: icon (a prop), title, up to 5 items {at, text, tone}. `good` gets a tick and `bad` a cross, for what is not in there.
- `timeline`, wide cartoon only: title, slots ([from, to] in hours, 0 to 24), slotsAt, lit {at, hour}, pins {at, hour, text, tone, below}.
- `netting`, wide cartoon only: title, left, right, hub (RBI), up to 3 items {at, from: 0 or 1, amount}, netAt, moveAt, notes {at, text}. It works out the sums itself.
- `clip`: your own video or picture. file (from the script's folder), start (seconds), title, labels {at, text, tone}, fit (`full` or `card`), volume of its own sound.
- `skit`, cartoon only: a customer pays at a stall, the shopkeeper's phone is off and the money lands in a bank. sign, bank, amount, paidAt, phoneOffAt, shockAt, bankAt. Leave out phoneOffAt, shockAt or bankAt to skip that part.
- `skit` with `"set": "plane"`, upright only: someone logs in with airplane mode on. code, codeAt, loginAt, app.
- `skit` with `"set": "match"`, upright only: two neighbours watch the same cricket match, one on TV and one on a phone that runs behind. tv and phone are lists of {at, show}, and show is run, six or out. netAt drops a fast network badge on the phone. faces is a list of {at, who, mood} for how neighbour and junior act: joy, confused, sad, smug or calm. Without it they follow their own screen. The only skit where `neighbour` can speak.
- `skit` with `"set": "call"`, upright only: Mummy calls a phone that is switched off. message, which she hears, and askAt, when its owner looks up puzzled.
- `screen`, in cartoon, notebook and big: device (phone, laptop, window), title, items {at, text, kind, tone}, up to 6 on a phone and 4 on the others. Kinds: row (default), field (types itself), button (`tap` is when it is pressed), load (`len` frames to fill), big, in and out (chat), alert (drops in over the rest, not counted). The host is always there.
- `host`: a list of {at, mood} for the large host. Moods: explain, point, shock, think, wink, no. Works in `screen` and in every notebook scene except `clip`, where it replaces the small people. The host moves only when `senior` speaks, so keep the small people for conversations. `hostLook` on the video picks senior (default) or young.
- `step`: "2/4" or "2/4 Laptop", for `screen` and notebook scenes. Use the same total in every scene that has one.
- `chapter`, wide only: title. Numbers itself and starts a YouTube chapter. Any scene can start one with `"chapter": "name"`.
- `end`, wide only: line, next, cta. 5 to 20 seconds, with empty frames for YouTube's end screen.
- tone: plain, warn, bad, good.
- Any scene can have `sfx`: a list of {at, sound, volume?}. Sounds: cheer (a crowd), coin, ding, pop, whoosh, wrong.
- `seconds` is the shortest a scene may be. Without voice lines it is the length.

Shapes that work:
- Short, 60 to 90 seconds: hook > talk (the obvious answer proved wrong) > flow or steps (what really happens) > one more twist > punch with the technical name.
- Wide: cold open > chapter > flow > talk > chapter > steps or compare > punch > end.

## Looks
- `"style"`: cartoon (default), notebook, chalk, code or big. Wide videos have cartoon, notebook and big only. Set it on the video, or on a scene to mix. `--style` tries a whole video in one look.
- `"place"`, cartoon and clip: street, day, room, office, servers, station. Set it on the video or a scene. The skits `plane`, `call` and `match` have their own place.
- YouTube can refuse to pay for videos that look made from a template. Change place, people, style and order from video to video, and add the creator's own view, demo or clip.
- Upright styles are in `src/styles/`, wide ones in `src/wide/`. Both are listed in `src/draw.js`. Text sizes come from `fit`, so check long text with `stills`.
- A cartoon flow draws each node as a prop, guessed from its name. Override with `icons`: any name in `props`. A message with `coin: true` sends money, so use it only where money really moves.
- The notebook style shows the `headline` on every talk, flow and compare scene, unless the scene has its own. In its flows, a box on a node adds a row to that card, and `row` (from 0) replaces a row instead.
- In a wide cartoon, whoever is speaking stands on the left. `who` on a scene keeps one person there.
- People and props are in `src/styles/cartoon-parts.js`, places in `src/styles/places.js`, the host in `src/styles/host.js`, the screens in `src/styles/screen.js` and the lit backgrounds in `src/styles/light.js`. Wrap a new prop in `lit` from `kit.js`, so it gets the same light and shadow. Lips follow the voice recording through `mouthOf`. Add new ones there so every video can use them.
- A new font also goes in `FONTS` in `src/project.mjs` and in `src/stage.js`. It must have the ₹ sign and an open licence.

## Voice
- Each scene has `voice`: a list of {who, say, show?, pause?, speed?}. who: senior (also narrator), junior, interviewer, vendor, mummy, or neighbour (match skit only).
- Write Hindi words in Devanagari. For Chatterbox write English words in Devanagari too, and for Supertonic in English letters: "Payment एक बार किया।"
- `show` is the caption in Roman letters. It is also written to the `.srt` file, so give every line one. It stays off the screen when the scene already shows the same words. Put *stars* around one key word to box it in `screen` scenes, upright notebook scenes and skits. Elsewhere, and in the `.srt`, the stars are dropped.
- The voice sets the scene length. Time things with "v0" or "v1+12": when voice line 0 or 1 starts, plus frames. `hold` adds frames at the end.
- Keep it moving: viewers complained about silence between lines. Lines are already about 0.2 s apart, so leave `pause` out of conversation. Before a new step, a reveal or a joke use 2 to 5. Give the last scene `hold: 16`.
- Give explanations room with `speed: 0.95`, not with silence.
- The voice records a slightly different take on every machine. Before re-rendering an approved video elsewhere, copy its `.tube/voice/` files too.
- Short lines blur first when sped up. Keep them at `speed: 1` or lower, and listen to them.
- Start every new video with `"engine": "chatterbox"`, the more natural voice. Run `setup chatterbox` once first. Without `engine` a script keeps the older Supertonic voice, so leave finished scripts as they are. Write English words in Devanagari for it. Each line can have `emotion` (0.25 to 2, usually .7) and `take` (another number gives another reading), and a person in `voices` can have a `sample` to copy. Only use a sample with its owner's permission. Listen to every line, or check it with speech-to-text: it can add sounds after a line.
- A word sounds wrong: test spellings with `say`, then add the best one to `src/lexicon.json`.

## What goes to YouTube
- `title` (100 characters or fewer), `description`, `sources`, `hashtags`, `opening` (name of the first chapter). `render` writes them to `out/<name>.txt`, with chapters.
- `thumbnail`: text, accent, tone, who, mood (shock, happy or puzzled), icon, place. Four words or fewer in total read best. The `thumb` command makes only this.
- `music`: {file, volume}. It drops under the voice. Use only music with a licence for YouTube: a Short over one minute with a copyright claim is blocked.

## Rules
- Update `README.md` in the same commit as any change a user would notice: a style, scene, place, prop, field, sound, command, example or requirement. Replace the pictures in `docs/` if the look changed.
- On-screen text is Hinglish in Roman script, short and spoken.
- The technical content must be correct. Never invent numbers or claims about the creator's own work.
- Upright: keep text between y 230 and 1440. Below y 900 keep the right 230 px clear, because the Shorts buttons sit there.
- Wide: keep text above y 1040, because YouTube's controls sit below. Captions are centred on y 972.
- Run `check`, then look at `stills` of the busiest moments, before `render`.
- `src/draw.js`, `src/clip.js`, `src/thumb.js`, `src/styles/` and `src/wide/` run in the browser and must draw any frame from its number alone: no clocks, no Math.random().
- `render` keeps each finished scene in `.tube/scenes/` and draws only the ones that changed. Any change to the drawing code redraws everything.
- Do not add GSAP. Its licence is not open source.
- `.tube/` and `out/` are generated. Never edit them.
- This kit began as a copy of Reelwright, which makes Instagram Reels. Changes here do not go there by themselves.
