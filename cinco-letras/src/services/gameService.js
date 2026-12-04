import { randomUUID } from 'node:crypto';
import {
  MAX_ATTEMPTS,
  WORD_LENGTH,
  calculateScore,
  evaluateGuess,
  isWellFormedGuess,
  isWinningResult,
  normalizeWord,
} from '../domain/wordRules.js';
import { badRequest, conflict, notFound } from '../errors/AppError.js';

export const GameStatus = Object.freeze({
  PLAYING: 'playing',
  WON: 'won',
  LOST: 'lost',
});

const PLAYER_NAME_PATTERN = /^[\p{L}\p{N} ]{2,15}$/u;

/**
 * Regras de uma partida: criar, receber tentativa, salvar pontuação.
 * Não sabe nada de HTTP — recebe dados e devolve dados (ou lança AppError).
 */
export function createGameService({
  gameRepository,
  scoreRepository,
  words,
  pickRandom = (list) => list[Math.floor(Math.random() * list.length)],
  now = Date.now,
}) {
  function getGameOrFail(gameId) {
    const game = gameRepository.findById(gameId);
    if (!game) throw notFound('Partida não encontrada ou expirada. Comece uma nova.');
    return game;
  }

  /** O que o cliente pode ver. A resposta só aparece quando a partida acaba. */
  function toPublicView(game) {
    const finished = game.status !== GameStatus.PLAYING;
    return {
      gameId: game.id,
      status: game.status,
      wordLength: WORD_LENGTH,
      maxAttempts: MAX_ATTEMPTS,
      attempts: game.attempts,
      attemptsLeft: MAX_ATTEMPTS - game.attempts.length,
      score: game.status === GameStatus.WON ? calculateScore(game.attempts.length) : 0,
      answer: finished ? game.answer : null,
    };
  }

  function nextStatus(game, result) {
    if (isWinningResult(result)) return GameStatus.WON;
    if (game.attempts.length >= MAX_ATTEMPTS) return GameStatus.LOST;
    return GameStatus.PLAYING;
  }

  return {
    startGame() {
      const game = {
        id: randomUUID(),
        answer: pickRandom(words),
        attempts: [],
        status: GameStatus.PLAYING,
        scoreSaved: false,
        createdAt: now(),
      };
      gameRepository.save(game);
      return toPublicView(game);
    },

    submitGuess(gameId, rawGuess) {
      const game = getGameOrFail(gameId);
      if (game.status !== GameStatus.PLAYING) throw conflict('Esta partida já terminou.');

      const guess = normalizeWord(rawGuess ?? '');
      if (!isWellFormedGuess(guess)) {
        throw badRequest(`A palavra precisa ter ${WORD_LENGTH} letras.`);
      }

      const result = evaluateGuess(guess, game.answer);
      game.attempts.push({ guess, result });
      game.status = nextStatus(game, result);
      return toPublicView(game);
    },

    saveScore(gameId, rawPlayerName) {
      const game = getGameOrFail(gameId);
      if (game.status !== GameStatus.WON) throw conflict('Só é possível salvar partidas vencidas.');
      if (game.scoreSaved) throw conflict('A pontuação desta partida já foi salva.');

      const playerName = String(rawPlayerName ?? '').trim();
      if (!PLAYER_NAME_PATTERN.test(playerName)) {
        throw badRequest('O nome deve ter de 2 a 15 letras ou números.');
      }

      game.scoreSaved = true;
      return scoreRepository.add({
        playerName,
        points: calculateScore(game.attempts.length),
        attempts: game.attempts.length,
        createdAt: now(),
      });
    },

    getRanking(limit = 10) {
      return scoreRepository.top(limit).map(({ playerName, points, attempts }) => ({
        playerName,
        points,
        attempts,
      }));
    },
  };
}
