# Speechcraft — project task runner
# Run `just` to list available recipes

# List all available recipes
default:
    @just --list

# ── Setup ─────────────────────────────────────────────────────────────────────

# Install dependencies and set up git hooks
install:
    npm install

# Set up git hooks (run once after cloning if hooks are not active)
hooks:
    npm run prepare

# ── Development ───────────────────────────────────────────────────────────────

# Open the app in the browser
open:
    npx open-cli index.html

# Open the browser-based test runner
open-tests:
    npx open-cli tests/index.html

# Start a local HTTP server (mirrors the GitHub Pages environment)
serve:
    npx serve .

# ── Testing ───────────────────────────────────────────────────────────────────

# Run all tests
test:
    npm test

# Run tests in watch mode (re-runs on file changes)
test-watch:
    npm run test:watch

# Run tests with a coverage report
coverage:
    npm run test:coverage

# ── Linting & formatting ──────────────────────────────────────────────────────

# Lint engine.js
lint:
    npm run lint

# Lint and auto-fix engine.js
lint-fix:
    npm run lint:fix

# Format all files with Prettier
format:
    npm run format

# Check formatting without making changes
format-check:
    npm run format:check

# ── CI ────────────────────────────────────────────────────────────────────────

# Run all checks — lint, format, and tests (useful before committing)
check:
    npm run lint
    npm run format:check
    npm test
