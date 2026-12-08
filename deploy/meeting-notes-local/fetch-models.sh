#!/bin/sh
# Croom meeting notes on your own network: downloads the two models into the `models` volume, once.
# Run by the one-shot `models` service of compose.yaml. A file already there whose SHA-256 is the expected one is kept; anything
# else is downloaded again into a temporary name, checked, and only then put in place. A download that does not match stops
# everything: the servers start only after this script succeeds.
set -eu

fetch() {   # $1 file name, $2 address, $3 expected SHA-256
  file="/models/$1"
  if [ -f "$file" ] && [ "$(sha256sum "$file" | cut -d' ' -f1)" = "$3" ]; then
    echo "$1: already here, SHA-256 checked"
    return 0
  fi
  echo "$1: downloading from $2"
  curl --fail --location --silent --show-error --retry 3 --output "$file.part" "$2"
  got="$(sha256sum "$file.part" | cut -d' ' -f1)"
  if [ "$got" != "$3" ]; then
    rm -f "$file.part"
    echo "$1: the download's SHA-256 is $got, not $3: stopped" >&2
    exit 1
  fi
  mv "$file.part" "$file"
  echo "$1: downloaded, SHA-256 checked"
}

fetch "$SPEECH_MODEL_FILE" "$SPEECH_MODEL_URL" "$SPEECH_MODEL_SHA256"
fetch "$TEXT_MODEL_FILE" "$TEXT_MODEL_URL" "$TEXT_MODEL_SHA256"
