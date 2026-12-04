import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateScore,
  evaluateGuess,
  isWellFormedGuess,
  isWinningResult,
  normalizeWord,
} from '../src/domain/wordRules.js';

const statuses = (result) => result.map(({ status }) => status);

describe('normalizeWord', () => {
  it('remove acentos e coloca em maiúsculas', () => {
    assert.equal(normalizeWord('ação'), 'ACAO');
    assert.equal(normalizeWord('  limão '), 'LIMAO');
  });
});

describe('isWellFormedGuess', () => {
  it('aceita exatamente 5 letras', () => {
    assert.equal(isWellFormedGuess('CARRO'), true);
  });

  it('recusa tamanho errado, números e símbolos', () => {
    for (const invalid of ['CASA', 'CARROS', 'CARR0', 'CA-RO', '']) {
      assert.equal(isWellFormedGuess(invalid), false, invalid);
    }
  });
});

describe('evaluateGuess', () => {
  it('marca tudo verde quando acerta', () => {
    const result = evaluateGuess('CARRO', 'CARRO');
    assert.deepEqual(statuses(result), Array(5).fill('correct'));
    assert.equal(isWinningResult(result), true);
  });

  it('marca amarelo para letra no lugar errado', () => {
    assert.deepEqual(statuses(evaluateGuess('ROCAR', 'CARRO')), Array(5).fill('present'));
  });

  it('não pinta letra repetida a mais do que existe na resposta', () => {
    // CARRO tem só um A: o segundo A de RARAS deve ficar cinza
    assert.deepEqual(statuses(evaluateGuess('RARAS', 'CARRO')), [
      'present', 'correct', 'correct', 'absent', 'absent',
    ]);
  });

  it('prioriza o verde antes do amarelo em letras repetidas', () => {
    // PEDRA tem um E; ele já foi usado pelo verde, então o 1º E de EESAS fica cinza
    assert.deepEqual(statuses(evaluateGuess('EESAS', 'PEDRA')), [
      'absent', 'correct', 'absent', 'present', 'absent',
    ]);
  });

  it('não considera vitória se alguma letra não for verde', () => {
    assert.equal(isWinningResult(evaluateGuess('CARRA', 'CARRO')), false);
  });
});

describe('calculateScore', () => {
  it('dá mais pontos para menos tentativas', () => {
    assert.equal(calculateScore(1), 600);
    assert.equal(calculateScore(6), 100);
  });

  it('retorna 0 para valores fora do intervalo', () => {
    assert.equal(calculateScore(0), 0);
    assert.equal(calculateScore(7), 0);
  });
});
