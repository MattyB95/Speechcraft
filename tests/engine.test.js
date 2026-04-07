'use strict';

const { cleanWord, tokenise, createSession, matchWords, getResults } = require('../engine.js');

// ── cleanWord ─────────────────────────────────────────────────────────────────

describe('cleanWord', () => {
  it('lowercases a word', () => {
    expect(cleanWord('Hello')).toBe('hello');
  });

  it('strips trailing punctuation (comma, full stop, exclamation)', () => {
    expect(cleanWord('world,')).toBe('world');
    expect(cleanWord('end.')).toBe('end');
    expect(cleanWord('go!')).toBe('go');
  });

  it('strips leading punctuation', () => {
    expect(cleanWord('"start')).toBe('start');
    expect(cleanWord('(hello')).toBe('hello');
  });

  it("preserves apostrophes (don't → don't)", () => {
    expect(cleanWord("don't")).toBe("don't");
  });

  it('returns empty string for all-punctuation input', () => {
    expect(cleanWord('...')).toBe('');
    expect(cleanWord('---')).toBe('');
  });

  it('leaves digits intact', () => {
    expect(cleanWord('42')).toBe('42');
    expect(cleanWord('mp3')).toBe('mp3');
  });
});

// ── tokenise ──────────────────────────────────────────────────────────────────

describe('tokenise', () => {
  it('splits a normal sentence into words', () => {
    expect(tokenise('the quick brown fox')).toEqual(['the', 'quick', 'brown', 'fox']);
  });

  it('handles multiple consecutive spaces', () => {
    expect(tokenise('hello   world')).toEqual(['hello', 'world']);
  });

  it('handles leading and trailing whitespace', () => {
    expect(tokenise('  hello world  ')).toEqual(['hello', 'world']);
  });

  it('handles newlines between words', () => {
    expect(tokenise('hello\nworld')).toEqual(['hello', 'world']);
  });

  it('filters out tokens that are purely punctuation', () => {
    expect(tokenise('hello --- world')).toEqual(['hello', 'world']);
    expect(tokenise('one ... two')).toEqual(['one', 'two']);
  });

  it('returns empty array for an empty string', () => {
    expect(tokenise('')).toEqual([]);
  });
});

// ── createSession ─────────────────────────────────────────────────────────────

describe('createSession', () => {
  it('targetWords is correctly tokenised from the passage', () => {
    const s = createSession('Hello world');
    expect(s.targetWords).toEqual(['Hello', 'world']);
  });

  it('currentIndex is 0', () => {
    const s = createSession('foo bar');
    expect(s.currentIndex).toBe(0);
  });

  it('first word state is "current"', () => {
    const s = createSession('one two three');
    expect(s.wordStates[0]).toBe('current');
  });

  it('remaining word states are all "pending"', () => {
    const s = createSession('one two three');
    s.wordStates.slice(1).forEach((st) => expect(st).toBe('pending'));
  });

  it('does not share array references between calls', () => {
    const s1 = createSession('foo bar');
    const s2 = createSession('foo bar');
    expect(s1.wordStates).not.toBe(s2.wordStates);
    expect(s1.targetWords).not.toBe(s2.targetWords);
  });
});

// ── matchWords ────────────────────────────────────────────────────────────────

describe('matchWords', () => {
  it('empty spokenWords → session unchanged, advanced: false', () => {
    const s = createSession('one two three');
    const result = matchWords(s, []);
    expect(result.currentIndex).toBe(0);
    expect(result.advanced).toBe(false);
  });

  it('single correct word → state "correct", currentIndex advances to 1', () => {
    const s = createSession('one two three');
    const result = matchWords(s, ['one']);
    expect(result.wordStates[0]).toBe('correct');
    expect(result.currentIndex).toBe(1);
  });

  it('matching is case-insensitive', () => {
    const s = createSession('the quick fox');
    const result = matchWords(s, ['The']);
    expect(result.wordStates[0]).toBe('correct');
  });

  it('punctuation on target word is ignored ("fox," matched by "fox")', () => {
    const s = createSession('the fox,');
    const r1 = matchWords(s, ['the']);
    const r2 = matchWords(r1, ['fox']);
    expect(r2.wordStates[1]).toBe('correct');
  });

  it('punctuation on spoken word is ignored', () => {
    const s = createSession('hello world');
    const result = matchWords(s, ['hello,']);
    expect(result.wordStates[0]).toBe('correct');
  });

  it('apostrophe contractions match ("don\'t" matches "don\'t")', () => {
    const s = createSession("I don't know");
    const r1 = matchWords(s, ['I']);
    const r2 = matchWords(r1, ["don't"]);
    expect(r2.wordStates[1]).toBe('correct');
  });

  it('unrecognised word does not advance currentIndex', () => {
    const s = createSession('one two three');
    const result = matchWords(s, ['blah']);
    expect(result.currentIndex).toBe(0);
    expect(result.advanced).toBe(false);
  });

  it('multiple unrecognised words before a correct one — correct one still matches', () => {
    const s = createSession('one two three');
    const result = matchWords(s, ['blah', 'blah', 'one']);
    expect(result.wordStates[0]).toBe('correct');
    expect(result.currentIndex).toBe(1);
  });

  it('skip 1 word via lookahead — intermediate marked "skipped", matched word "correct"', () => {
    const s = createSession('one two three');
    const result = matchWords(s, ['two']);
    expect(result.wordStates[0]).toBe('skipped');
    expect(result.wordStates[1]).toBe('correct');
    expect(result.currentIndex).toBe(2);
  });

  it('skip 2 words via lookahead', () => {
    const s = createSession('one two three four');
    const result = matchWords(s, ['three']);
    expect(result.wordStates[0]).toBe('skipped');
    expect(result.wordStates[1]).toBe('skipped');
    expect(result.wordStates[2]).toBe('correct');
    expect(result.currentIndex).toBe(3);
  });

  it('skip exactly LOOKAHEAD (4) words — still matches', () => {
    const s = createSession('a b c d e f');
    const result = matchWords(s, ['e']);
    expect(result.wordStates[0]).toBe('skipped');
    expect(result.wordStates[1]).toBe('skipped');
    expect(result.wordStates[2]).toBe('skipped');
    expect(result.wordStates[3]).toBe('skipped');
    expect(result.wordStates[4]).toBe('correct');
    expect(result.currentIndex).toBe(5);
  });

  it('skip LOOKAHEAD+1 (5) words — not matched, no advance', () => {
    const s = createSession('a b c d e f g');
    const result = matchWords(s, ['f']);
    expect(result.currentIndex).toBe(0);
    expect(result.advanced).toBe(false);
  });

  it('sequential calls accumulate progress correctly', () => {
    const s = createSession('one two three four');
    const r1 = matchWords(s, ['one', 'two']);
    expect(r1.currentIndex).toBe(2);
    const r2 = matchWords(r1, ['three', 'four']);
    expect(r2.currentIndex).toBe(4);
    expect(r2.wordStates[2]).toBe('correct');
    expect(r2.wordStates[3]).toBe('correct');
  });

  it('after all words matched, currentIndex equals targetWords.length', () => {
    const s = createSession('one two');
    const r1 = matchWords(s, ['one']);
    const r2 = matchWords(r1, ['two']);
    expect(r2.currentIndex).toBe(r2.targetWords.length);
  });

  it('the word at the new currentIndex is marked "current" after advance', () => {
    const s = createSession('one two three');
    const result = matchWords(s, ['one']);
    expect(result.wordStates[result.currentIndex]).toBe('current');
  });

  it('advanced is true when at least one word matched', () => {
    const s = createSession('one two three');
    const result = matchWords(s, ['one']);
    expect(result.advanced).toBe(true);
  });

  it('advanced is false when no words matched', () => {
    const s = createSession('one two three');
    const result = matchWords(s, ['xyz']);
    expect(result.advanced).toBe(false);
  });

  it('input session is not mutated', () => {
    const s = createSession('one two three');
    const originalStates = [...s.wordStates];
    const originalIndex = s.currentIndex;
    matchWords(s, ['one', 'two']);
    expect(s.currentIndex).toBe(originalIndex);
    expect(s.wordStates).toEqual(originalStates);
  });

  it('extra words after all target words are consumed are silently ignored', () => {
    const s = createSession('one two');
    const r1 = matchWords(s, ['one', 'two']);
    const r2 = matchWords(r1, ['three', 'four', 'five']);
    expect(r2.currentIndex).toBe(2);
    expect(r2.targetWords.length).toBe(2);
  });

  it('full perfect recitation in a single call → all words "correct"', () => {
    const s = createSession('the quick brown fox');
    const result = matchWords(s, ['the', 'quick', 'brown', 'fox']);
    result.wordStates.forEach((st) => expect(st).toBe('correct'));
    expect(result.currentIndex).toBe(4);
  });
});

// ── getResults ────────────────────────────────────────────────────────────────

describe('getResults', () => {
  it('all-correct session → accuracy 100%, missed 0, skipped 0', () => {
    const s = createSession('one two three');
    const perfect = matchWords(s, ['one', 'two', 'three']);
    const r = getResults(perfect);
    expect(r.accuracy).toBe(100);
    expect(r.correct).toBe(3);
    expect(r.skipped).toBe(0);
    expect(r.missed).toBe(0);
  });

  it('fresh session (all pending) → accuracy 0%, missed equals total', () => {
    const s = createSession('one two three');
    const r = getResults(s);
    expect(r.accuracy).toBe(0);
    expect(r.missed).toBe(3);
  });

  it('half correct, half pending → accuracy 50%', () => {
    const s = createSession('one two three four');
    const half = matchWords(s, ['one', 'two']);
    const r = getResults(half);
    expect(r.accuracy).toBe(50);
  });

  it('words marked "skipped" are counted in skipped, not correct', () => {
    const s = createSession('one two three');
    const result = matchWords(s, ['one', 'three']); // skips "two"
    const r = getResults(result);
    expect(r.skipped).toBe(1);
    expect(r.correct).toBe(2);
  });

  it('words marked "current" count as missed', () => {
    const s = createSession('one two three');
    const r = getResults(s);
    expect(r.missed).toBe(3);
  });

  it('total always equals targetWords.length', () => {
    const s = createSession('alpha beta gamma delta');
    const r = getResults(s);
    expect(r.total).toBe(s.targetWords.length);
    expect(r.total).toBe(4);
  });
});
