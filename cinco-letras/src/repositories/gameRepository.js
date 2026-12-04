/**
 * Guarda as partidas em andamento (em memória).
 * Única responsabilidade: armazenar e buscar partidas.
 * Se um dia trocarmos por banco de dados, só este arquivo muda.
 */
export function createGameRepository({ ttlMs = 60 * 60 * 1000, now = Date.now } = {}) {
  const games = new Map();

  function removeExpired() {
    const limit = now() - ttlMs;
    for (const [id, game] of games) {
      if (game.createdAt < limit) games.delete(id);
    }
  }

  return {
    save(game) {
      removeExpired();
      games.set(game.id, game);
      return game;
    },
    findById(id) {
      return games.get(id) ?? null;
    },
    count() {
      return games.size;
    },
  };
}
