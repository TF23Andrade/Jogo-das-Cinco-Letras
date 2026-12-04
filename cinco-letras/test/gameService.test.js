import { beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createGameRepository } from '../src/repositories/gameRepository.js';
import { createScoreRepository } from '../src/repositories/scoreRepository.js';
import { createGameService } from '../src/services/gameService.js';
import { AppError } from '../src/errors/AppError.js';

function buildService() {
  return createGameService({
    gameRepository: createGameRepository(),
    scoreRepository: createScoreRepository(),
    words: ['CARRO'],
    pickRandom: (list) => list[0], // palavra fixa para o teste ser previsível
  });
}

const isAppError = (statusCode) => (error) =>
  error instanceof AppError && error.statusCode === statusCode;

describe('gameService', () => {
  let service;
  beforeEach(() => {
    service = buildService();
  });

  it('cria partida sem revelar a resposta', () => {
    const game = service.startGame();
    assert.equal(game.status, 'playing');
    assert.equal(game.answer, null);
    assert.equal(game.attemptsLeft, 6);
  });

  it('vence ao acertar e revela a resposta', () => {
    const { gameId } = service.startGame();
    const game = service.submitGuess(gameId, 'carro');
    assert.equal(game.status, 'won');
    assert.equal(game.answer, 'CARRO');
    assert.equal(game.score, 600);
  });

  it('perde após 6 tentativas erradas', () => {
    const { gameId } = service.startGame();
    let game;
    for (let i = 0; i < 6; i += 1) game = service.submitGuess(gameId, 'PEDRA');
    assert.equal(game.status, 'lost');
    assert.equal(game.answer, 'CARRO');
  });

  it('recusa tentativa em partida encerrada', () => {
    const { gameId } = service.startGame();
    service.submitGuess(gameId, 'CARRO');
    assert.throws(() => service.submitGuess(gameId, 'CARRO'), isAppError(409));
  });

  it('recusa tentativa mal formada sem gastar tentativa', () => {
    const { gameId } = service.startGame();
    assert.throws(() => service.submitGuess(gameId, 'abc'), isAppError(400));
    assert.equal(service.submitGuess(gameId, 'PEDRA').attemptsLeft, 5);
  });

  it('retorna 404 para partida inexistente', () => {
    assert.throws(() => service.submitGuess('nao-existe', 'CARRO'), isAppError(404));
  });

  it('salva pontuação apenas uma vez e só de partida vencida', () => {
    const lost = service.startGame();
    service.submitGuess(lost.gameId, 'PEDRA');
    assert.throws(() => service.saveScore(lost.gameId, 'Ana'), isAppError(409));

    const won = service.startGame();
    service.submitGuess(won.gameId, 'CARRO');
    service.saveScore(won.gameId, 'Ana');
    assert.throws(() => service.saveScore(won.gameId, 'Ana'), isAppError(409));
    assert.deepEqual(service.getRanking(), [{ playerName: 'Ana', points: 600, attempts: 1 }]);
  });

  it('recusa nomes inválidos (vazio, longo ou com HTML)', () => {
    const { gameId } = service.startGame();
    service.submitGuess(gameId, 'CARRO');
    for (const name of ['', 'A', 'NomeMuitoGrandeDemais', '<script>']) {
      assert.throws(() => service.saveScore(gameId, name), isAppError(400), name);
    }
  });
});
