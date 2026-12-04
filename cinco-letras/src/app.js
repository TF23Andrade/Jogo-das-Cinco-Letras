import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SECRET_WORDS } from './data/words.js';
import { createStaticHandler } from './http/staticFiles.js';
import { createRouter } from './http/router.js';
import { createGameRepository } from './repositories/gameRepository.js';
import { createScoreRepository } from './repositories/scoreRepository.js';
import { createGameService } from './services/gameService.js';

const PUBLIC_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');

/**
 * Monta a aplicação juntando as peças (injeção de dependências).
 * Os testes usam esta função para criar um servidor com palavra fixa.
 */
export function createApp(options = {}) {
  const gameService = createGameService({
    gameRepository: createGameRepository(),
    scoreRepository: createScoreRepository(),
    words: SECRET_WORDS,
    ...options,
  });

  const router = createRouter({
    gameService,
    serveStatic: createStaticHandler(PUBLIC_DIR),
    logger: options.logger,
  });

  return http.createServer(router);
}
