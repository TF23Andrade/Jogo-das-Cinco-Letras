import { AppError } from '../errors/AppError.js';
import { readJsonBody, sendJson } from './httpUtils.js';

/**
 * Liga cada rota (método + caminho) a uma função do serviço.
 * Também é o ÚNICO lugar que transforma erros em respostas HTTP.
 *
 * Rotas:
    GET  /api/health
    POST /api/games - nova partida
    POST /api/games/:id/guesses - enviar tentativa { guess }
    POST /api/games/:id/score  - salvar no ranking { playerName }
    GET  /api/scores - top 10
 */
export function createRouter({ gameService, serveStatic, logger = console }) {
  const routes = [
    { method: 'GET', pattern: /^\/api\/health$/, handler: () => [200, { ok: true }] },
    { method: 'POST', pattern: /^\/api\/games$/, handler: () => [201, gameService.startGame()] },
    {
      method: 'POST',
      pattern: /^\/api\/games\/([\w-]+)\/guesses$/,
      handler: async (req, [gameId]) => {
        const { guess } = await readJsonBody(req);
        return [200, gameService.submitGuess(gameId, guess)];
      },
    },
    {
      method: 'POST',
      pattern: /^\/api\/games\/([\w-]+)\/score$/,
      handler: async (req, [gameId]) => {
        const { playerName } = await readJsonBody(req);
        return [201, gameService.saveScore(gameId, playerName)];
      },
    },
    { method: 'GET', pattern: /^\/api\/scores$/, handler: () => [200, gameService.getRanking()] },
  ];

  function findRoute(method, pathname) {
    for (const route of routes) {
      const match = pathname.match(route.pattern);
      if (match && route.method === method) return { route, params: match.slice(1) };
    }
    return null;
  }

  return async function handleRequest(req, res) {
    const { pathname } = new URL(req.url, 'http://localhost');

    if (!pathname.startsWith('/api/')) {
      await serveStatic(req, res);
      return;
    }

    const found = findRoute(req.method, pathname);
    if (!found) {
      sendJson(res, 404, { error: 'Rota não encontrada.' });
      return;
    }

    try {
      const [status, body] = await found.route.handler(req, found.params);
      sendJson(res, status, body);
    } catch (error) {
      if (error instanceof AppError) {
        sendJson(res, error.statusCode, { error: error.message });
        return;
      }
      logger.error('Erro inesperado:', error);
      sendJson(res, 500, { error: 'Erro interno. Tente novamente.' });
    }
  };
}
