'use strict';

const LOOKAHEAD = 4;

/**
 * Strip punctuation and lowercase a word for comparison purposes.
 * Apostrophes are preserved (for contractions like "don't").
 */
function cleanWord(w) {
  return w.toLowerCase().replace(/[^a-z0-9']/g, '');
}

/**
 * Split text into an array of word tokens, excluding tokens that
 * reduce to nothing after cleaning (e.g. bare punctuation).
 */
function tokenise(text) {
  return text
    .trim()
    .split(/\s+/)
    .filter((w) => cleanWord(w).length > 0);
}

/**
 * Create a fresh session state for the given passage string.
 * The first word is marked 'current'; all others are 'pending'.
 *
 * @param {string} passage
 * @returns {{ targetWords: string[], wordStates: string[], currentIndex: number }}
 */
function createSession(passage) {
  const targetWords = tokenise(passage);
  const wordStates = targetWords.map((_, i) => (i === 0 ? 'current' : 'pending'));
  return { targetWords, wordStates, currentIndex: 0 };
}

/**
 * Match an array of newly spoken words against the current session.
 * Does NOT mutate the input session — returns a new state object.
 *
 * Matching rules:
 *  - Direct match at currentIndex  → mark correct, advance index
 *  - Match within next LOOKAHEAD positions → mark intermediate as skipped,
 *    mark matched word as correct, advance index
 *  - No match in lookahead → spoken word is extra/unrecognised, ignored
 *
 * @param {{ targetWords: string[], wordStates: string[], currentIndex: number }} session
 * @param {string[]} spokenWords
 * @returns {{ targetWords: string[], wordStates: string[], currentIndex: number, advanced: boolean }}
 */
function matchWords(session, spokenWords) {
  const { targetWords } = session;
  const wordStates = [...session.wordStates];
  let currentIndex = session.currentIndex;
  let advanced = false;

  for (const spoken of spokenWords) {
    const cleanSpoken = cleanWord(spoken);
    if (!cleanSpoken) continue;
    if (currentIndex >= targetWords.length) break;

    if (cleanSpoken === cleanWord(targetWords[currentIndex])) {
      wordStates[currentIndex] = 'correct';
      currentIndex++;
      advanced = true;
    } else {
      let found = -1;
      for (let k = 1; k <= LOOKAHEAD && currentIndex + k < targetWords.length; k++) {
        if (cleanSpoken === cleanWord(targetWords[currentIndex + k])) {
          found = k;
          break;
        }
      }
      if (found !== -1) {
        for (let k = 0; k < found; k++) {
          wordStates[currentIndex + k] = 'skipped';
        }
        wordStates[currentIndex + found] = 'correct';
        currentIndex += found + 1;
        advanced = true;
      }
      // else: unrecognised extra word — do not advance
    }
  }

  // Mark the word at the new currentIndex as 'current'
  if (currentIndex < targetWords.length) {
    wordStates[currentIndex] = 'current';
  }

  return { targetWords, wordStates, currentIndex, advanced };
}

/**
 * Compute summary statistics for a session.
 *
 * @param {{ wordStates: string[], targetWords: string[] }} session
 * @returns {{ correct: number, skipped: number, missed: number, total: number, accuracy: number }}
 */
function getResults(session) {
  const { wordStates, targetWords } = session;
  const correct = wordStates.filter((s) => s === 'correct').length;
  const skipped = wordStates.filter((s) => s === 'skipped').length;
  const missed = wordStates.filter((s) => s === 'pending' || s === 'current').length;
  const total = targetWords.length;
  const accuracy = total ? Math.round((correct / total) * 100) : 0;
  return { correct, skipped, missed, total, accuracy };
}

// Node.js compatibility (for future CLI/CI testing)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { cleanWord, tokenise, createSession, matchWords, getResults, LOOKAHEAD };
}
