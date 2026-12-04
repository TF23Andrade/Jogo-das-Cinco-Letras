/**
 * Guarda o ranking (em memória).
 * Observação: no plano gratuito do Render o servidor "dorme" e reinicia,
 * então o ranking zera.
 */
export function createScoreRepository() {
  const scores = [];

  return {
    add(entry) {
      scores.push(entry);
      return entry;
    },
    top(limit = 10) {
      return [...scores]
        .sort((a, b) => b.points - a.points || a.createdAt - b.createdAt)
        .slice(0, limit);
    },
  };
}
