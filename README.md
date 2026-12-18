# Museum AI Halu

[![CI](https://github.com/Al-faruq04/museum-ai-halu/actions/workflows/ci.yml/badge.svg)](https://github.com/Al-faruq04/museum-ai-halu/actions/workflows/ci.yml)
[![Live EN](https://img.shields.io/badge/live-EN-1B6B4A)](https://museum-ai-halu.netlify.app/?lang=en)
[![Live ID](https://img.shields.io/badge/live-ID-C03227)](https://museum-ai-halu.netlify.app/)

![Museum AI Halu: a typed 12,50 is read as 1250](og-image.png)

An interactive exhibit of 12 AI and parser mistakes. For each one you decide: **pass** or **hallucinated**?

- English: <https://museum-ai-halu.netlify.app/?lang=en>
- Bahasa Indonesia: <https://museum-ai-halu.netlify.app/>
- Deep link to one exhibit: <https://museum-ai-halu.netlify.app/?case=ex-11&lang=en>

All examples are reproduced test patterns and educational simulations, not quotes from any product or anyone's data.

## Why zero-API

The mistakes on display can be explained with fixed examples, so the site needs no model, no backend and no database. It loads once, runs in your browser and sends nothing anywhere. The look is a "forensic archive": paper, ink, exhibit codes and rubber stamps.

## Features

- **Number Lab:** type a number and compare a naive parser with `id-ID` (`1.234,56`) and `en-US` (`1,234.56`) readings.
- **Inspect the Bug:** a collapsed panel per exhibit with a short illustrative snippet of the risky and the safer version.
- **Highlighted cause:** after your verdict, the character or phrase that broke the output is marked.
- **Synthesized sound:** stamp, tick and ding made with the Web Audio API. Off by default, no audio files.
- **Sharing:** `?case=` deep links, copy-link buttons and a 1080x1350 score card PNG.
- **Bilingual:** `ID | EN` toggle. English case text is a layer (`CASES_EN`) over the Indonesian data, and the tests check they stay in step.
- **Keyboard:** `H` hallucinated, `L` pass, `Enter` next.

## Run it

Open `index.html`, or serve the folder:

    python -m http.server 8080

## Test

Node's built-in test runner, no dependencies, no install:

    node --test

## Files

| File | Contents |
|---|---|
| `cases.js` | The 12 exhibits, English layer, highlights and code snippets |
| `parser.js` | Pure number parsers used by the Lab and the tests |
| `i18n.js` | Interface text |
| `app.js` | UI, sound, score card |
| `tests/` | `node:test` suite |

## Promo video (concept)

The promo video is a single HTML stage rendered deterministically: a script calls `window.setTime(ms)` for every frame in headless Chromium, screenshots it, and FFmpeg joins the frames with procedurally generated sound effects. The video sources are not part of this repository.

## Add a case

[Submit a case](https://github.com/Al-faruq04/museum-ai-halu/issues/new?template=submit-case.md), or send a pull request: add the case to `CASES`, `CASES_EN` and `CUPLIKAN` (plus `TANDA` if it is a HALU case). The tests and the score card expect 12; change both if the count changes.

## Ringkas (Bahasa Indonesia)

Pameran interaktif 12 pola kesalahan AI dan parser: tebak LOLOS atau HALU. Situs statis tanpa API, tanpa backend, tanpa build. Ada Lab Angka (baca `id-ID` vs `en-US`), panel "Lihat Kode", suara sintetis (default mati), tautan per kasus, dan Kartu Skor PNG. Jalankan tes dengan `node --test`. Usul kasus lewat halaman Issues.

## License

MIT, see [LICENSE](LICENSE).
