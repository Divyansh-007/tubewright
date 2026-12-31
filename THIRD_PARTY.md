# Tools this project uses

Apart from short sound effects, none of these are copied into this repository. They are downloaded during setup.

| Tool | Used for | Licence |
| --- | --- | --- |
| [HyperFrames](https://github.com/heygen-com/hyperframes) | Rendering the video | Apache 2.0 |
| [Supertonic 3](https://huggingface.co/Supertone/supertonic-3) | Voice model | OpenRAIL-M (model), MIT (sample code) |
| [Chatterbox Multilingual](https://huggingface.co/ResembleAI/chatterbox) | Second voice model, optional | MIT |
| [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) | Running the voice model | Apache 2.0 |
| [rough.js](https://github.com/rough-stuff/rough) | Hand-drawn lines | MIT |
| [Kalam](https://fonts.google.com/specimen/Kalam), [Fira Code](https://github.com/tonsky/FiraCode), [Anton](https://github.com/googlefonts/AntonFont), [Baloo 2](https://github.com/EkType/Baloo2) | Fonts | SIL Open Font License 1.1 |
| [earshot](https://github.com/Leonxlnx/earshot) | Made the sound effects in `src/sounds` | MIT (code). Sounds it makes are free for any use |
| [FFmpeg](https://ffmpeg.org) | Video encoding, installed by you | LGPL or GPL, depending on the build |

## About the voices

Supertonic 3 allows commercial use, but its OpenRAIL-M licence bans some uses, such as harming people or impersonating someone without consent. The same limits apply to anyone you pass the model to. Read the full licence on the model's page before you use the voice.

Chatterbox is MIT, so commercial use is allowed. It adds [an inaudible watermark](https://github.com/resemble-ai/perth) to everything it says, and Tubewright leaves that in. No voice samples come with this project. When a video brings none, a short sample is made on your computer with Supertonic, so Supertonic's limits apply to that voice as well.

HyperFrames can report usage data to its maker. This project switches that off when it runs HyperFrames.

`src/sounds/cheer.mp3` was made for this project from noise and reshaped Supertonic voices.
