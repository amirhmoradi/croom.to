# Meeting notes on your own network

One computer of yours runs the two services that [meeting notes](../../docs/reference.md#meeting-notes) need: a speech
service that turns the sound into words, and a language model that writes the notes from the words. `compose.yaml` starts
both with Docker Compose: [whisper.cpp](https://github.com/ggml-org/whisper.cpp)'s server for the speech and
[llama.cpp](https://github.com/ggml-org/llama.cpp)'s server for the notes. You then type their addresses in **Settings**
on each room and press **Check the services**.

What this gives you, and what it does not. The rooms send the sound and the words to that computer and to no other, and each
room says the two services are **on this network**. That is a claim about the addresses, as the reference says in
[On this network, or outside it](../../docs/reference.md#on-this-network-or-outside-it): the room cannot know what the
machine at the address does with what it receives. What this setup adds is what you can see for yourself: the two servers are
given their models as files, are given no address to download anything from, and answered with no network at all
([What was tried](#what-was-tried)).

**Run in containers on one workstation, not with a real room.** Nothing here has been tried with a room computer, a real
microphone, a graphics card or a Raspberry Pi.

## What it starts

| Service | Image (pinned by its digest) | Port | Model, by default |
|---|---|---|---|
| `models-cpu` or `models-gpu` | `curlimages/curl:8.17.0` | none | Downloads the profile's two models into the `models` volume once, checks their SHA-256, and exits. |
| `speech-cpu` | `ghcr.io/ggml-org/whisper.cpp:main` (whisper.cpp 1.9.6) | 8000 | Whisper `small`, multilingual (`ggml-small.bin`, 488 MB). |
| `speech-gpu` | `ghcr.io/ggml-org/whisper.cpp:main-cuda` | 8000 | Whisper `large-v3-turbo`, 5-bit (`ggml-large-v3-turbo-q5_0.bin`, 574 MB). |
| `text-cpu`, `text-gpu` | `ghcr.io/ggml-org/llama.cpp:server-b13043`, `server-cuda-b13043` | 8080 | Qwen3 4B Instruct 2507, 4-bit (`Qwen3-4B-Instruct-2507-Q4_K_M.gguf`, 2.5 GB). |

Licences: whisper.cpp and llama.cpp are MIT. OpenAI's Whisper models are MIT; the files are whisper.cpp's conversions, from
`huggingface.co/ggerganov/whisper.cpp`. Qwen3 4B Instruct 2507 is Apache 2.0; the file is a conversion by `unsloth` on
Hugging Face. Each model is downloaded from an address fixed to one revision of its repository and checked against the SHA-256
in `compose.yaml`: a file that does not match stops the start, and the servers do not start.

Why these. Whisper's multilingual models and Qwen3 are published for all eleven languages of the room's screens (Arabic,
Chinese, Dutch, English, French, German, Indonesian, Japanese, Persian, Portuguese, Spanish) and more: Whisper for 99
languages, Qwen3 for 119. Of the two Whisper models tried, only `small` answered a ten-minute piece within the room's limit
on this workstation's processor; `large-v3-turbo`, published as the more accurate of the two, took far longer there, so the GPU
profile takes it. Qwen3 4B Instruct
2507 wrote the notes of a short French and a short Persian meeting in their own languages with the facts right, where the
smaller Qwen3 1.7B, faster, wrote both in English and got the Persian one's days wrong ([Languages](#languages)).

## What the computer needs

- Docker with Compose v2, and about 3 GB of disk for each profile's models, on top of the images.
- **With a graphics card** (`--profile gpu`): an NVIDIA card and the
  [NVIDIA Container Toolkit](https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/latest/install-guide.html).
  How much memory the card needs was not measured: on the CPU profile the two services took 0.6 GB and 8.3 GB of the
  computer's memory, so count on at least that much on the card, or set a smaller `TEXT_CONTEXT`.
  **Not tried**: the workstation this was written on has no graphics card.
- **With no graphics card** (`--profile cpu`): read [the times](#measured-on-this-workstation) first. The room gives the
  speech service 180 seconds for each ten-minute piece of sound, and the language model **Language model time limit
  (seconds)** in Settings, 1200 by default, for the whole meeting's words. On this workstation's processor the speech fits, and
  the language model read an hour's words in 681 seconds, which is why its limit is 1200 seconds and no longer 180. That was
  Check's hour-long text, with a reply of two words: how long it takes to write the notes after an hour's words was not
  measured.
- Memory: on the CPU profile, about 0.6 GB for the speech service and 8.3 GB for the language model with its context of
  40,960 tokens.

## Start it

From this folder, on the computer that will serve the rooms:

    docker compose --profile cpu up -d          # or: --profile gpu
    docker compose --profile cpu logs models-cpu
    docker compose --profile cpu ps -a          # speech-cpu and text-cpu Up, models-cpu Exited (0)

The first start downloads the models (the CPU profile's 3 GB took 44 seconds here, on a fast connection); later starts find
them in the volume, check them and go on. Without `--profile`, Compose starts nothing. To stop: `docker compose --profile cpu
down` (add `-v` to delete the models too).

What you may set in a `.env` file beside `compose.yaml`:

| Variable | Default | What it is |
|---|---|---|
| `SPEECH_PORT`, `TEXT_PORT` | 8000, 8080 | The ports the rooms reach. |
| `THREADS` | 6 | The processor threads each CPU server uses. |
| `TEXT_CONTEXT` | 40960 | The language model's context, in tokens: the words of a three-hour meeting, with room to spare. |
| `TEXT_MODEL_NAME` | `notes` | The name the language model answers to: what you type as **Language model** in Settings. |
| `SPEECH_MODEL_FILE`, `SPEECH_MODEL_URL`, `SPEECH_MODEL_SHA256` | the profile's | Another Whisper model, in whisper.cpp's format: all three. |
| `TEXT_MODEL_FILE`, `TEXT_MODEL_URL`, `TEXT_MODEL_SHA256` | the profile's | Another model, in GGUF: all three. |

## Point the rooms at it

On each room, **Settings**, then **AI & dashboard**, the group **Meeting notes**. Say the computer is `192.168.1.40`:

| Setting | Value |
|---|---|
| **Speech service** | An OpenAI-compatible address |
| **Speech service address** | `http://192.168.1.40:8000/v1` |
| **Speech model** | `whisper` (any name with no spaces: whisper.cpp's server uses the model it was started with) |
| **Language model service** | An OpenAI-compatible address |
| **Language model address** | `http://192.168.1.40:8080/v1` |
| **Language model** | `notes` |
| **Language of the meetings** | The meetings' language when they have one (Whisper does better told), or **Any** |
| **Allow services outside this network** | Off |

No key: neither server asks for one ([What it does not do](#what-it-does-not-do)). Save, then press **Check the services**.
The room adds `/audio/transcriptions` and `/chat/completions` to the addresses. A name instead of the address
(`http://notes.example.lan:8000/v1`) works as long as it resolves to addresses on your network. With `http://`, the sound and
the words cross your network unencrypted: see [Behind TLS](#behind-tls).

## Check

**Check the services** sends the speech service the room's recording of one sentence, then the language model a short text and
a text as long as the words of a one-hour meeting, with a code word at its start and another at its end
([Check](../../docs/reference.md#check) in the reference). Against the CPU profile, started from an empty volume on this
workstation, the room's own Check code (`croom.notes.check.check`, what the button runs) said:

- Speech service, "127.0.0.1, on this network": "Answered in 8.9 s", the sentence word for word but "10" for "ten", and "With
  times for each piece of text". **Passed.**
- Language model, "127.0.0.1, on this network": the short text "Answered in 2.7 s"; then "A text as long as an hour's
  meeting: The service did not answer within 180 seconds". **Did not pass**, with the 180 seconds the room then gave every
  request.

Given the time (the same Check code with only its limit raised, outside the room), the language model read the hour-long text
whole, 12,465 tokens, gave back both code words, and took 681 seconds (that run was given 1500 seconds). That run is why
the room now gives the language model a time limit of its own, **Language model time limit (seconds)**, 1200 by default, for
the notes and for Check's hour-long text: on this processor the CPU profile then gives the room words it can use and a
language model that reads an hour's words whole within the limit. Writing the notes after them was not measured, and Check
was not run again through the button with the new limit. How long the GPU profile takes was not measured.

One more thing was seen, and is not something to rely on: the room's notes writing sends the same words again after a request
runs out of time, and llama.cpp's server kept what it had read of them before. With Qwen3 1.7B, the same hour-long text sent a
second time was answered in 86 seconds, since only 2,175 of its 12,470 tokens were left to read. That was the same text sent
twice by hand; it was not tried through the room's own writing. Check's text changes every time (its code words are drawn at
random), so Check never gains from it.

## Measured on this workstation

An Intel Core i7-8700 (6 cores, 12 threads), 62 GB of memory, no graphics card, Docker 29.6, on 2026-12-07 and 2026-12-08.
**The machine was running other work at the same time** (a load average of 6 to 25 on its 12 threads, read with `uptime` before and after each run), so a computer doing
nothing else will be faster; by how much was not measured. The sound was read by synthesized voices (Flite's `slt` for
English, eSpeak NG for the other languages), 16 kHz, one channel, as the room sends it. The times are those of the room's own
request code (`croom.notes.providers.openai_compatible`), from sending to the answer, except the one marked as sent with
`curl`.

| Speech, 6 threads | Check's 6.4 s sentence | One minute | Ten minutes |
|---|---|---|---|
| Whisper `small` (CPU profile) | 8.6 to 10.1 s | 19.7 s | 123.5 s |
| Whisper `large-v3-turbo`, 5-bit (the GPU profile's, on the processor) | 58.5 s | 101 s | 647 s (946 s at 12 threads, sent with `curl`) |

The room sends pieces of ten minutes at most: on this processor only `small` answers one within 180 seconds. Once, the room did
not read `large-v3-turbo`'s answer to the ten-minute recording as JSON, and took it as one piece of text with no times (the 647 s
run); the same request sent again with `curl` gave a valid answer, and it was not seen again. The room now refuses such an
answer ("The speech service's answer could not be read as a transcription") and tries the piece again, rather than taking its
text for words.

| Language model, reading Check's hour-long text (about 12,500 tokens) | Reading speed | Within 180 seconds (the room's limit then)? |
|---|---|---|
| Qwen3 0.6B, 8-bit | 125 falling to 71 tokens a second | No: 10,240 tokens read at 143 s |
| Qwen3 1.7B, 4-bit | 46 tokens a second on average | No: read whole, both code words, in 274 s |
| Qwen3 4B Instruct 2507, 4-bit (both profiles) | 20 to 27 tokens a second | No: read whole, both code words, in 681 s |
| Granite 4.0 H Tiny, 4-bit | 35 tokens a second | No: 6,191 tokens read at 178 s |

Qwen3 1.7B and Qwen3 4B Instruct read it whole within the room's default limit for the language model, 1200 seconds; the
other two were not given longer than 180.

Reading slows as the text grows. Writing is the smaller part: notes are a few hundred tokens. llama.cpp's own timings here
gave 1.8 tokens a second (Qwen3 4B) and 3.3 to 3.5 (Qwen3 1.7B) after the hour-long text, and 8.3 (Qwen3 4B) and 24.8 (Qwen3
1.7B) after Check's short one. How long the notes of a real meeting take to write was not measured.

## Languages

The room's speech request, with Whisper `small` told the language, on one sentence in each language read by eSpeak NG:
English, German, Spanish and Dutch came back right; French, Portuguese, Indonesian and Persian came back with words wrong;
Chinese came back right, in traditional characters; Arabic came back wrong. Japanese was not tried: eSpeak NG reads its kanji
as "Chinese letter". With **Any**, Persian was taken for another language. eSpeak NG's voice is far from a person's, so this
says little about real speech, except that telling the service the language helps. `large-v3-turbo`'s languages were not
tried.

The room's own notes instructions on a short transcript in French and one in Persian: Qwen3 4B Instruct 2507 wrote both in
their own language with the facts right (the four headings stayed in English); Qwen3 1.7B wrote both in English and turned the
Persian meeting's Thursday and Monday into Tuesdays. The other languages were not tried with either model.

## Behind TLS

whisper.cpp's and llama.cpp's servers speak plain HTTP. To keep the sound and the words encrypted on your network, put a
reverse proxy with a certificate in front of them, and give the rooms `https://` addresses. With
[Caddy](https://caddyserver.com) on the same computer, a `Caddyfile` such as this one, with a certificate for the computer's
name:

    notes.example.lan:8443 {
        tls /certs/notes.crt /certs/notes.key
        reverse_proxy speech-cpu:8080
    }
    notes.example.lan:8444 {
        tls /certs/notes.crt /certs/notes.key
        reverse_proxy text-cpu:8080
    }

started on the Compose project's network:

    docker run -d --name croom-notes-tls --network croom-notes_default -p 8443:8443 -p 8444:8444 \
      -v "$PWD/Caddyfile:/etc/caddy/Caddyfile:ro" -v "$PWD/certs:/certs:ro" caddy:2.10.2-alpine

and in Settings `https://notes.example.lan:8443/v1` and `https://notes.example.lan:8444/v1`. The room checks the certificate
and its name against the room computer's trusted authorities: a certificate of your organization's own authority needs that
authority in each room computer's trust store, and without it Check says "The service could not be reached". Then set
`SPEECH_PORT=127.0.0.1:8000` and `TEXT_PORT=127.0.0.1:8080` in `.env`, so that the servers are reached through the proxy only.

Tried with Caddy's own authority (`tls internal`, for `localhost`) in place of a real certificate: the room's speech Check and
a short text passed over `https://` with that authority trusted, and failed with "The service could not be reached" without it.

## What it does not do

- **No key, no sign-in.** Anyone who can reach the ports can use both services. Keep the computer on a network that only the
  rooms and its administrators reach, or behind the proxy above with the servers' own ports closed. llama.cpp's server can
  ask for a key (`--api-key`, added to `text-cpu`'s command): type it in Settings as the language model's key, and the room
  sends it. Tried: with no key or a wrong one, the room says "The service refused the room's key (401)". whisper.cpp's server
  takes no key.
- **One meeting at a time.** The language model takes one request at a time (`--parallel 1`); a second room waits, and its
  wait counts in its time limit (**Language model time limit (seconds)**, 1200 by default). A request that runs out of time
  is tried again, as the reference says, for up to an hour.
- **Not tried:** the GPU profile, a real room, a real microphone, speech by a person, Ollama, and several rooms at once.
- **No updates by itself.** The images and the models are pinned. For newer ones, change the digests and the model variables,
  then `docker compose --profile cpu pull` and `up -d`.

## What was tried

On 2026-12-07 and 2026-12-08, on the workstation above, by hand, outside the room's tests:

- `docker compose --profile cpu up -d` with no `models` volume: both downloads, their SHA-256 checked, both servers up.
- The room's own Check code against the two servers, with the results under [Check](#check), and the same code with only its
  time limit raised.
- The times above, through the room's own request code, and the languages, through the room's own notes instructions.
- Both servers started with no network at all (`--network none`) and asked from inside their own containers: the speech
  service gave the words of Check's recording, the language model (Qwen3 1.7B then) answered.
- The proxy and the key, as said under [Behind TLS](#behind-tls) and [What it does not do](#what-it-does-not-do).
