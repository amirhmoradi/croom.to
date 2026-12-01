# The model that tells speech from silence

`silero_vad.onnx`: Silero VAD, the voice activity detector of the Silero Team, MIT License. Meeting notes run it on the room
computer to cut the silence out of a recording before it goes to the speech service (`src/croom/notes/silence.py`; spec
2026-11-30 AI in the room, phase 4).

- Source: https://github.com/snakers4/silero-vad, release v6.3 (tag `v6.3`, commit 63d4a2a7bfce8cd9bb39ed8fa0afcb5236d73e01,
  published 2026-11-23), the file `src/silero_vad/data/silero_vad.onnx`, fetched on 2026-12-01 from
  https://raw.githubusercontent.com/snakers4/silero-vad/v6.3/src/silero_vad/data/silero_vad.onnx and not changed.
- SHA-256 f6f4407b41e05e277e7f5cfd9b9ae957b1dfe763c6076a934734c0b448e09b31 (2204103 bytes); its Git blob is
  f3aa68d990e039c19832edc9c04f79e473bf71b3, the same as the repository's at that tag.
- Run with the `onnxruntime` the room software depends on (1.32.0 when this was written), inputs `input`, `state` and `sr`.

The license, as it comes with the model:

    MIT License

    Copyright (c) 2020-present Silero Team

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE.
