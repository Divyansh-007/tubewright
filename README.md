<div align="center">

<img src="docs/banner.png" width="860" alt="Tubewright: one script file becomes a Short or a longer YouTube video. A cartoon Short and a wide video with a tea stall, side by side.">

<h3>Write a short script. Get a finished YouTube video.</h3>

Upright Shorts up to 3 minutes, and wide videos up to 20.<br>
Animation, a Hinglish voice, a thumbnail, subtitles and chapters.<br>
Free, open source, and it runs on your own computer.

<a href="LICENSE"><img src="docs/badges/license.svg" alt="License: MIT"></a>
<img src="docs/badges/price.svg" alt="Price: free">
<img src="docs/badges/api-key.svg" alt="API key: not needed">
<a href="#voices"><img src="docs/badges/voice.svg" alt="Voice: Hinglish"></a>
<a href="#use-it-with-claude-code"><img src="docs/badges/claude-code.svg" alt="Works with Claude Code"></a>

</div>

Tubewright is for people who explain things in Hinglish on YouTube. You write what the characters say and what appears on screen in one text file. Tubewright speaks the lines, times the animation to the voice and makes everything you upload.

It began as a copy of [Reelwright](https://github.com/Divyansh-007/reelwright), which makes Instagram Reels. The Shorts part comes from there. Wide videos, clips, chapters and thumbnails are new here.

Version 0.5. Tested on Linux. It should also work on macOS with Apple Silicon, but nobody has confirmed that yet. Windows is not supported.

**On this page:** [Quick start](#quick-start) · [Your first video](#your-first-video) · [Short or wide](#short-or-wide) · [Scenes](#scenes) · [Your own clips](#your-own-clips) · [Looks](#looks) · [Timing](#timing) · [Voices](#voices) · [Sound](#sound-effects) · [Thumbnail and chapters](#thumbnail-chapters-and-description) · [Commands](#commands) · [Before you upload](#before-you-upload) · [Problems](#problems) · [How it works](#how-it-works) · [Licence](#licence)

## Quick start

You need Node.js 22.19 or newer, Python 3.10 to 3.14, FFmpeg, and about 1 GB of free disk space.

On a Mac with [Homebrew](https://brew.sh):

    brew install node ffmpeg python@3.13

On Linux, install the same three with your package manager. On Debian and Ubuntu, Python also needs the `python3-venv` package.

Then, on either:

    git clone https://github.com/Divyansh-007/tubewright.git
    cd tubewright
    npm install
    npm run tube -- setup
    npm run tube -- render examples/lift.json

Setup runs once. It downloads the voice (about 130 MB) and, if you have none, a browser to draw the frames.

Everything appears in `out/`:

| File | What it is |
| --- | --- |
| `lift.mp4` | The video |
| `lift-thumbnail.jpg` | The thumbnail, in the size YouTube recommends |
| `lift.srt` | Subtitles, to upload in YouTube Studio |
| `lift.txt` | The title and description, with chapters if the video has them |

### Examples to try

| File | Shows |
| --- | --- |
| `examples/lift.json` | A 54 second Short: why the lift went past your floor |
| `examples/upi-andar.json` | A wide video with chapters, a thumbnail and an end screen: how UPI moves money |
| `examples/drift-clip.json` | Your own gameplay clip with a voice and labels on top |
| `examples/stale-cache.json` | A full explainer that works in every upright style |
| `examples/lost-phone.json` | An acted story: a customer pays a shopkeeper whose phone is off |
| `examples/skits.json` | The three other acted stories: a plane, a phone call and a cricket match |
| `examples/incognito.json` | The host, all three screens, word-by-word captions and step tags, in a mix of three styles |
| `examples/put-or-patch.json` | A side-by-side comparison in the notebook style |

## Your first video

Make a folder named `videos/` and save this in it as `my-video.json`. Git ignores that folder, so your scripts stay private.

```json
{
  "format": "short",
  "title": "Password bhool gaye? Site ko bhi nahi pata!",
  "description": "Password asli mein kabhi save hi nahi hota.",
  "style": "big",
  "handle": "@yourpage",
  "scenes": [
    {
      "type": "hook",
      "line1": "Password bhool gaye?",
      "line2": "Site ko nahi pata!",
      "alerts": [
        {
          "at": -20,
          "from": "Login page",
          "big": "Reset karo",
          "small": "purana nahi dikhega"
        }
      ],
      "voice": [
        {"who": "senior", "say": "Password भूल गए?"},
        {"who": "senior", "say": "Site को भी नहीं पता!"}
      ]
    },
    {
      "type": "punch",
      "lead": "Isko kehte hain",
      "term": "Hashing",
      "lines": [
        "Asli password",
        "save hi nahi hota"
      ],
      "linesAt": "v1",
      "cta": "Follow karo",
      "ctaAt": "v2",
      "voice": [
        {"who": "senior", "say": "इसको कहते हैं, hashing।"},
        {"who": "senior", "say": "असली password save ही नहीं होता।"},
        {"who": "senior", "say": "Follow करो।"}
      ]
    }
  ]
}
```

Then check it, look at a few frames, and make the video:

    npm run tube -- check videos/my-video.json
    npm run tube -- stills videos/my-video.json --at 1,4
    npm run tube -- render videos/my-video.json

These settings go at the top of the file, beside `scenes`:

| Setting | What it does |
| --- | --- |
| `format` | `short` or `wide`. `short` if you leave it out |
| `style`, `place` | The look and the background of the whole video. See [Looks](#looks) |
| `handle` | Your channel name, shown in every scene |
| `headline` | The line that stays on top in the notebook style |
| `title`, `description`, `sources`, `hashtags`, `thumbnail`, `opening` | What you upload with the video. See [Thumbnail, chapters and description](#thumbnail-chapters-and-description) |
| `hostLook` | Who the [host](#the-host) is: `senior`, or `young` in a yellow hoodie |
| `engine` | Which voice model speaks: `supertonic`, used if you leave it out, or the more natural [`chatterbox`](#a-more-natural-voice) |
| `cover` | Without a `thumbnail`, the frame that is used instead. There are 30 frames in a second |
| `music` | Your own music file. See [Sound effects and music](#sound-effects) |
| `voices` | Changes who sounds like what. See [Voices](#voices) |
| `sayAs` | Fixes how a word is spoken, in this video only |

## Short or wide

| | `short` | `wide` |
| --- | --- | --- |
| Shape | Upright, 1080x1920 | Wide, 1920x1080 |
| Longest | 3 minutes, YouTube's limit for Shorts | 20 minutes |
| Styles | All five | `big`, `cartoon` and `notebook` |
| Only here | The `plane`, `call` and `match` stories | `chapter`, `end`, `inside`, `timeline` and `netting` scenes, four places in a flow |

![Eight scenes from the wide example](docs/wide.jpg)

## Scenes

| Type | What happens | Main fields |
| --- | --- | --- |
| `hook` | Two lines and up to two alerts that stop the scroll | `line1`, `line2`, `alerts`, `icon` |
| `talk` | A question, a wrong answer and a stamp on it | `question`, `answer`, `answerAt`, `stamp` |
| `flow` | Messages travel between two to four things, such as an app and a bank | `nodes`, `messages`, `notes`, `counter` |
| `steps` | A numbered list that fills in. Cartoon, notebook and wide big | `title`, `items` |
| `compare` | Two things side by side, one row at a time. Upright, notebook only | `left`, `right`, `rows` |
| `inside` | One thing opened up: a big prop, and what is and isn't in it. Wide cartoon only | `icon`, `title`, `items` |
| `timeline` | A day as one strip, cut into slots, with pins on the hours that matter. Wide cartoon only | `title`, `slots`, `lit`, `pins` |
| `netting` | Two banks owe each other, the debts cancel, and only the difference moves. Wide cartoon only | `title`, `left`, `right`, `items`, `netAt`, `moveAt` |
| `screen` | Things happen on a phone, a laptop or an app window, while the host explains. Notebook, cartoon and big | `device`, `title`, `items`, `host` |
| `punch` | The name of the idea, the lesson and one ask | `lead`, `term`, `lines`, `linesAt`, `cta`, `ctaAt` |
| `clip` | Your own video or picture, with words on top | `file`, `start`, `title`, `labels` |
| `skit` | A short acted story. Cartoon only | `set`, and the fields below |
| `chapter` | A numbered title card. Wide only | `title` |
| `end` | Closing words, with empty frames for YouTube's end screen. Wide only | `line`, `next`, `cta` |

![A cartoon Short: seven scenes about a lift](docs/short.jpg)

![Three scenes for wide videos: what is inside a QR code, ten settlement slots in a day, and two banks that owe each other money](docs/explain.jpg)

### Screens

![A laptop on a notebook page, an app window on red and a phone in a cartoon room, each with the host](docs/screens.jpg)

Set `device` to `phone`, `laptop` or `window` (used if you leave it out), and give it a `title`. Then list what appears on it, in order:

    "items": [
      {"at": 0, "kind": "field", "text": "aapka@email.com"},
      {"at": 0, "kind": "button", "text": "Login", "tap": "v0+16"},
      {"at": "v1", "text": "Website: pehchan liya", "tone": "bad"}
    ]

| `kind` | What it draws |
| --- | --- |
| `row` | A line with a tick, a cross or a warning sign, from its `tone`: `good`, `bad` or `warn`. Used if you leave `kind` out |
| `field` | A text box that types itself |
| `button` | A button. `tap` is when the pointer presses it |
| `load` | A progress bar that fills up in `len` frames |
| `big` | One large word or number |
| `in`, `out` | Chat messages, received and sent |
| `alert` | A notification that drops in over the rest |

A phone holds up to 6 items, and the other two hold 4. Alerts don't count. In a wide video the same screens are drawn larger, beside the host. In the big style the background turns red after a `bad` item and green after a `good` one.

![Two wide screens: a phone on a notebook page and a laptop in a cartoon room, each with the host beside it](docs/screens-wide.jpg)

### The host

![The two hosts, each with six moods: explain, point, shock, think, wink and no](docs/host.jpg)

The host is one large character who talks to the viewer and moves when the senior speaks. Every `screen` scene has the host. In the notebook style, any other scene except `clip` can have the host too, in place of the small people. List the moods and when they start:

    "host": [{"at": 0, "mood": "point"}, {"at": "v1", "mood": "shock"}]

The moods are `explain`, `point`, `shock`, `think`, `wink` and `no`.

### Captions and step tags

- **Word-by-word captions.** In `screen` scenes, the caption grows as the words are spoken. Put stars around the key word to box it: `"show": "Sirf *aadha* sach hai."` Stars also work in upright notebook scenes and skits. Everywhere else, and in the subtitle file, they are left out. A caption can take two lines: the phone, laptop or window stays below it, even when the camera moves in.
- **Step tag.** `"step": "2/4"` or `"step": "2/4 Laptop"` shows how far along the story is. It works in `screen` scenes and in the notebook style.

### Skits

A skit happens in one of four places:

![Four cartoon skits: a samosa stall, two people in a plane, a mother calling a phone that is switched off, and two neighbours watching the same cricket match](docs/skits.jpg)

| `set` | Story | Fields |
| --- | --- | --- |
| `stall` | A customer pays, the shopkeeper's phone is off, and the money reaches the bank. Used if you leave `set` out | `amount`, `paidAt`, `sign`, `bank`, `phoneOffAt`, `shockAt`, `bankAt` |
| `plane` | Someone logs in while their phone is in airplane mode. Upright only | `code`, `codeAt`, `loginAt`, `app` |
| `call` | A mother calls a phone that is switched off, and its owner wonders how the network knew. Upright only | `message`, `askAt` |
| `match` | Two neighbours watch the same cricket match. The TV's result fills the stadium in huge letters, while the phone in front is still behind. Upright only | `tv` and `phone`, each a list of `at` and `show` (`run`, `six` or `out`), `netAt` for a fast network badge, and `faces`, a list of `at`, `who` and `mood` (`joy`, `confused`, `sad`, `smug` or `calm`) |

A shape that works for a Short is hook, the obvious answer proved wrong, what really happens, one more twist, then the name of the idea. For a wide video, open with a story and give each part a `chapter`.

[CLAUDE.md](CLAUDE.md) lists every field, and the examples show them in use.

## Your own clips

Gameplay, a screen recording or a photo goes in a `clip` scene. The path starts from the script's folder:

    {"type": "clip", "file": "drift.mp4", "start": 12.5, "seconds": 8, "title": "Drift lambi karo",
     "labels": [{"at": 30, "text": "Mod se pehle brake"}]}

- `start` is where to begin in your file, in seconds. The scene lasts as long as the voice, or `seconds` if that is longer. If your clip runs out first, its last frame stays.
- `fit` is `full`, which fills the frame and may crop the edges, or `card`, which shows the whole clip with the title above. Left out, Tubewright picks the one that suits the clip's shape.
- `volume` is for the clip's own sound: 0 is off and 1 is full. It is 1 without a voice and 0.2 with one.

Use your own recordings, or ones you have permission for.

## Looks

![The same opening scene in five styles: chalk, code, big, cartoon and notebook](docs/styles.jpg)

| `style` | Look | Good for |
| --- | --- | --- |
| `cartoon` | People and places with light and shadow. They talk, react and send each other money and letters. The default | Everyday stories |
| `notebook` | A real-looking spiral notebook, where a diagram fills in step by step | Explaining step by step |
| `chalk` | Hand-drawn chalkboard with simple faces | A classroom feel |
| `code` | Dark code editor, with review comments and a debugger | Developer topics |
| `big` | Poster type on light rays and comic dots. The colour bursts to red when something breaks and to green when it is fixed | Short, punchy points |

In `cartoon`, `notebook` and `big`, everyone's lips follow the sound of their recorded voice, with nothing to set up.

Put `"style"` inside a scene to mix looks. Wide videos can mix `cartoon`, `notebook` and `big`:

![Six wide scenes in the big style: a hook, a chapter card, a flow, a question with a wrong answer, a list and a comparison](docs/wide-big.jpg)

In the cartoon style and in clips, `"place"` changes the background: `street`, `day`, `room`, `office`, `servers` or `station`.

![The six places](docs/places.jpg)

A cartoon flow draws each thing as a picture, guessed from its name. To choose, add `"icons"` with one name for each node: `bank`, `phone`, `laptop`, `qr`, `office`, `server`, `database`, `cloud`, `box`, `shop`, `tower`, `lift`, `gate`, `train`, `gamepad`, `tv` or `clock`.

## Timing

You never need to count seconds. Any field named `at` or `tap`, or ending in `At`, can point to a spoken line:

- `"v0"` is when the first line of that scene starts, and `"v1"` is the second.
- `"v1+15"` is 15 frames after that, which is half a second.
- A plain number counts frames from the start of the scene.

Lines follow each other quickly, about a fifth of a second apart, because silence makes people leave. Add `"pause": 4` to a voice line for a small extra gap before it, for example before a new step or a joke. Add `"hold": 16` to the last scene so people can read the ask.

## Voices

Each voice line says who is speaking and what they say:

    {"who": "junior", "say": "Refund कर दो!", "show": "Refund kar do!"}

- **`who`** is `senior`, `junior`, `interviewer`, `vendor` or `mummy`. The `match` skit also has a `neighbour`.
- **`say`** is what you hear. Write Hindi words in Devanagari and English words in English letters, because the voice reads them better that way.
- **`show`** is the caption, in Roman letters. It also goes into the subtitle file for YouTube. A scene that already shows the same words leaves it off the screen.
- **`speed`** and **`pause`** are optional. `"speed": 0.95` suits an explanation.

There are ten voices, numbered 1 to 10. The senior and the vendor use 8, the junior 5, the interviewer 2, Mummy 4 and the neighbour 7. To hear another one:

    npm run tube -- say "App ने retry किया।" --voice 3

That saves `out/say.wav`. To use it in a video, add this at the top of the file:

    "voices": {"junior": {"voice": 3, "speed": 1.05}}

**If a word sounds wrong,** try other spellings with `say`. Then add the best one to `src/lexicon.json` to fix it everywhere, or put `"sayAs": {"cache": "कैश"}` in one video.

**To use your own voice,** record a line and write `"audio": "my-line.wav"` in place of `"say"`. The path starts from the script's folder.

### A more natural voice

Tubewright has two voice models. Supertonic is small and fast. [Chatterbox](https://github.com/resemble-ai/chatterbox) sounds closer to a real person and can act, but it is much larger and slower. Install it once, after the normal setup:

    npm run tube -- setup chatterbox

It needs Python 3.10 to 3.13, about 10 GB of free disk space and about 8 GB of free memory. Without an Nvidia graphics card, each second of speech takes roughly 5 seconds to make. Finished lines are reused, so only new or changed ones take time.

Then add `"engine": "chatterbox"` at the top of a video. It works for Shorts and wide videos, and Claude uses it for every new one. Scripts without `engine` keep the Supertonic voice they were made with. These are optional:

| Setting | Where | What it does |
| --- | --- | --- |
| `emotion` | A voice line, or a person in `voices` | How strongly the line is acted, from 0.25 to 2. It is 0.7 if you leave it out. Try 0.5 for an explanation and 1.2 for a shout |
| `take` | A voice line | `"take": 2` says the same line again in a different way. Any whole number works |
| `sample` | A person in `voices` | A clean recording of 5 to 10 seconds for the voice to copy, such as `"junior": {"sample": "my-voice.wav"}`. The path starts from the script's folder |

Without a `sample`, Chatterbox copies the numbered voice that the person already has. The mood of a sample carries over too, so an excited sample gives excited lines.

- **Write English words in Devanagari** for Chatterbox, such as `फ़ोन` for phone.
- **Listen to every line.** Each take is a little different, and Chatterbox can add made-up sounds after a line. Tubewright cuts those off, but it can miss one. If a line sounds wrong, change its `take`.
- **Only copy a voice with permission.** Use your own voice, or one whose owner has agreed.
- **Everything it says carries an inaudible watermark** that marks it as AI speech.

To hear one line: `npm run tube -- say "आज तो मज़ा आ गया!" --engine chatterbox`

## Sound effects

Any scene can play `cheer`, `coin`, `ding`, `pop`, `whoosh` or `wrong`:

    "sfx": [{"at": "v1", "sound": "ding", "volume": 0.25}]

`volume` is optional.

To play music under the whole video, add this at the top of the file:

    "music": {"file": "my-track.mp3", "volume": 0.12}

It repeats if it is short, and gets quieter while someone speaks. Use only music you may use on YouTube. **A Short longer than one minute with a copyright claim on it is blocked everywhere**, as [YouTube explains](https://support.google.com/youtube/answer/15424877).

## Thumbnail, chapters and description

![Thumbnails for a wide video and a Short](docs/thumbnails.jpg)

    "thumbnail": {"text": "Phone off", "accent": "Paisa aaya!", "tone": "good", "who": "vendor", "mood": "shock", "icon": "bank"}

`mood` is `shock`, `happy` or `puzzled`. `accent` is the coloured line. Keep it to about four words. To make only the thumbnail, run `npm run tube -- thumb <file>`.

Every `chapter` scene starts a chapter, and so does any scene with `"chapter": "Its name"`. `opening` names the part before the first one. YouTube needs at least three chapters of 10 seconds or more, and `check` tells you if yours don't fit. The description in `out/` has them in the form YouTube reads, followed by your `sources` and `hashtags`.

## Commands

| Command | What it does |
| --- | --- |
| `npm run tube -- setup` | Installs the voice and the browser, once |
| `npm run tube -- setup chatterbox` | Also installs the [more natural voice](#a-more-natural-voice) |
| `npm run tube -- check <file>` | Makes the voice and looks for mistakes, such as text that is too long |
| `npm run tube -- stills <file> --at 2,9.5` | Saves test pictures at those seconds |
| `npm run tube -- preview <file>` | Opens a live preview, without music. It keeps running, and prints how to stop it |
| `npm run tube -- thumb <file>` | Makes only the thumbnail |
| `npm run tube -- render <file>` | Makes the video, thumbnail, subtitles and description |
| `npm run tube -- say "..." --voice 8` | Speaks one line, to test how it sounds |

Add `--style <name>` to `check`, `stills`, `preview`, `thumb` or `render` to try another look.

The first render of a video takes about a minute and a half for each minute of video, on a computer with four cores. After that, only the scenes you changed are drawn again.

## Use it with Claude Code

You don't have to write the file by hand. Open this folder in [Claude Code](https://claude.com/claude-code) and describe the video, for example: "Make a 75 second Short on why the toll gate opens before you pay." [CLAUDE.md](CLAUDE.md) teaches it the format and the rules. Claude Code is a separate product with its own pricing, and Tubewright works fully without it.

Check the facts in any script before you post it, whoever wrote it.

## Before you upload

- **Make each video different.** YouTube can refuse to pay for videos that [look made from a template](https://support.google.com/youtube/answer/1311392). Change the place, people and style, and add your own view or a clip of your own.
- **Read the AI question in YouTube Studio.** YouTube asks about [realistic AI content](https://support.google.com/youtube/answer/14328491). Cartoons are not realistic, but the voice is synthetic, so decide for each video.
- **Add the `.srt` file** under Subtitles in YouTube Studio.
- **Watch it once on a phone.** Text is kept away from YouTube's own buttons, but it is worth a look.

## Problems

| You see | Do this |
| --- | --- |
| "The voice is not installed yet" | Run `npm run tube -- setup` |
| "The Chatterbox voice is not installed yet" | Run `npm run tube -- setup chatterbox` |
| "FFmpeg is missing" or "Python 3.10 or newer is missing" | Install it as in [Quick start](#quick-start), then run setup again |
| "Fix these first" | The lines below it name the scene and what is wrong |
| A word is unclear | Lower `speed` on that line, or respell the word. See [Voices](#voices) |
| The disk is filling up | Delete the folders `scenes`, `clips` and `work` in `.tube/`. They are made again when needed |

For anything else, [open an issue](https://github.com/Divyansh-007/tubewright/issues) with the full message and your script.

## How it works

1. **Check.** The script is checked for missing fields, long text and unknown names.
2. **Speak.** [Supertonic 3](https://huggingface.co/Supertone/supertonic-3) speaks each line on your computer, or [Chatterbox](https://github.com/resemble-ai/chatterbox) does if you chose it. Long pauses inside a line are shortened. Lines you haven't changed are reused, so a take you like stays the same until you delete `.tube/voice/`. Another computer will record a slightly different take.
3. **Time.** The length of each spoken line sets when everything moves.
4. **Draw.** Each frame is drawn with code from its frame number, so the same script gives the same pictures. [HyperFrames](https://github.com/heygen-com/hyperframes) turns each scene into a piece of video.
5. **Join.** FFmpeg joins the scenes and adds the mixed sound.

| Path | What is there |
| --- | --- |
| `examples/` | Videos to learn from and copy |
| `videos/` | Your own scripts. Ignored by Git |
| `out/` | Everything you upload. Ignored by Git |
| `src/styles/` | The upright looks, plus the host, the screens, the lighting, the people, props and places |
| `src/wide/` | The wide looks |
| `src/lexicon.json` | How to say words the voice gets wrong |
| `src/check.mjs` | The rules a script must pass |
| `test/` | Tests. Run them with `npm test` |

## Contributing

Ideas, bug reports and pull requests are welcome. Good places to start:

- a better spelling for a word the voice gets wrong, in `src/lexicon.json`
- a new person or prop in `src/styles/cartoon-parts.js`, or a place in `src/styles/places.js`
- a new mood for the host, in `src/styles/host.js`, or something new for a screen to show, in `src/styles/screen.js`
- the `plane`, `call` and `match` stories in a wide version

Please run `npm test`, attach a still of anything you drew, and update this page if you changed how something works. New fonts, sounds and artwork need a licence that lets everyone reuse them.

## Licence

The code is [MIT](LICENSE). The voice and other tools have their own licences, listed in [THIRD_PARTY.md](THIRD_PARTY.md). The one to know about is the Supertonic voice: it can be used commercially, but not for some things, such as impersonating someone without their consent.
