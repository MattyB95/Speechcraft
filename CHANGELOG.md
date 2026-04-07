# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

## [1.0.0] - 2026-04-07

### Added

- Word-by-word speech recognition against a target passage using the Web Speech API
- Real-time word state tracking: correct (green), skipped (amber), current (purple), not yet reached (grey)
- Auto-hint system that reveals the next word after a configurable pause (2–15 seconds)
- Manual hint button for on-demand prompting
- Hide-text mode — unspoken words are masked and reveal as you say them
- Results screen with animated accuracy arc and correct/skipped/missed word counts
- Session controls: restart the same passage or load a new one at any time
- Support for auto-restarting the speech recogniser to work around Chrome's 60-second limit
- Core matching logic extracted into `engine.js` as a pure, testable module
- Greedy lookahead matching (up to 4 words) to handle skipped words without blocking progress
- Jest test suite with 43 tests covering `cleanWord`, `tokenise`, `createSession`, `matchWords`, and `getResults`
- Browser-based test runner at `tests/index.html`
- ESLint flat config (`eslint.config.mjs`) for linting `engine.js`
- Prettier configuration for consistent formatting across all file types
- `justfile` task runner with recipes for development, testing, linting, and formatting
- GitHub Pages compatible structure served from the repository root
