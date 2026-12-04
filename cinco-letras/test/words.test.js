import { it } from 'node:test';
import assert from 'node:assert/strict';
import { SECRET_WORDS } from '../src/data/words.js';
import { isWellFormedGuess } from '../src/domain/wordRules.js';

it('todas as palavras secretas têm 5 letras sem acento e não se repetem', () => {
  for (const word of SECRET_WORDS) assert.equal(isWellFormedGuess(word), true, word);
  assert.equal(new Set(SECRET_WORDS).size, SECRET_WORDS.length);
});
