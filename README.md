# Speechcraft 🗣️

![Speechcraft — speech rehearsal, perfected](social_preview.png)

[![CI](https://github.com/MattyB95/Speechcraft/actions/workflows/ci.yml/badge.svg)](https://github.com/MattyB95/Speechcraft/actions/workflows/ci.yml)
[![Deploy](https://github.com/MattyB95/Speechcraft/actions/workflows/deploy.yml/badge.svg)](https://github.com/MattyB95/Speechcraft/actions/workflows/deploy.yml)
[![Tests](https://img.shields.io/badge/tests-43%20passing-22c55e?style=flat&logo=jest&logoColor=white)](tests/)
[![Code style: Prettier](https://img.shields.io/badge/code_style-prettier-ff69b4?style=flat&logo=prettier&logoColor=white)](https://prettier.io)
[![Browser: Chrome & Edge](https://img.shields.io/badge/browser-Chrome%20%7C%20Edge-4285F4?style=flat&logo=googlechrome&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition)

[![GitHub Sponsors](https://img.shields.io/badge/sponsor-GitHub%20Sponsors-ea4aaa?style=flat&logo=githubsponsors&logoColor=white)](https://github.com/sponsors/MattyB95)
[![Ko-fi](https://img.shields.io/badge/support-Ko--fi-FF5E5B?style=flat&logo=ko-fi&logoColor=white)](https://ko-fi.com/MattyB95)
[![Thanks.dev](https://img.shields.io/badge/support-thanks.dev-orange?style=flat)](https://thanks.dev/u/gh/MattyB95)

A browser-based speech rehearsal tool. Paste a passage of text, speak it aloud, and get real-time feedback on your accuracy — with automatic prompts when you pause.

## Usage

Open `index.html` in **Chrome or Edge** (Firefox does not support the Web Speech API). No build step or server required.

## Features

- **Word-by-word tracking** — each word is highlighted as you say it, coloured by outcome (correct, skipped, missed)
- **Auto-hint** — if you pause for longer than the configured delay, the next word appears automatically
- **Manual hint** — request the next word at any time with the Hint button
- **Hide-text mode** — unspoken words are masked with blocks so you recite from memory; words reveal themselves as you say them
- **Results summary** — accuracy percentage with an animated arc, plus counts for correct, skipped, and missed words
- **Session controls** — restart the same passage or load a new one at any time

## How it works

Speech is captured via the browser's Web Speech API (`webkitSpeechRecognition`). Incoming words are matched against the target passage sequentially. A lookahead of up to four words handles skipped words gracefully — if you jump ahead, intermediate words are marked as skipped rather than blocking progress. Unrecognised or extra words are ignored without advancing the pointer.

## Word states

| Colour | Meaning                                        |
| ------ | ---------------------------------------------- |
| Purple | Next word to say                               |
| Green  | Correctly said                                 |
| Amber  | Skipped (jumped over, caught up via lookahead) |
| Grey   | Not yet reached                                |

## Options

| Option         | Description                                             |
| -------------- | ------------------------------------------------------- |
| Prompt delay   | Seconds of silence before the auto-hint appears (2–15s) |
| Hide text mode | Masks all unspoken words; reveals them as you go        |

## Browser support

Requires Chrome or Edge. The Web Speech API is not available in Firefox or Safari.

## Contributing

Contributions are welcome. Please follow the steps below to keep things consistent.

1. Fork the repository and create a branch from `main`
2. Install dependencies and set up hooks: `just install`
3. Make your changes, ensuring `just check` passes before committing
4. Open a pull request — the CI workflow will run automatically

All commits go through pre-commit linting and pre-push tests via husky. Please do not bypass these with `--no-verify`.

## Support

If Speechcraft has been useful to you, consider supporting its development:

- [GitHub Sponsors](https://github.com/sponsors/MattyB95)
- [Ko-fi](https://ko-fi.com/MattyB95)
- [Thanks.dev](https://thanks.dev/u/gh/MattyB95)

Bug reports and feature requests are welcome via [GitHub Issues](https://github.com/MattyB95/Speechcraft/issues).
