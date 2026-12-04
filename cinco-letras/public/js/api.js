/**
 * Única parte do front-end que conversa com o back-end.
 * Se a API mudar de endereço ou formato, só este arquivo muda.
 */

export class ApiError extends Error {}

async function request(path, { method = 'GET', body } = {}) {
  let response;
  try {
    response = await fetch(path, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Sem conexão com o servidor. Verifique sua internet.');
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(data.error ?? `Erro ${response.status} no servidor.`);
  }
  return data;
}

export const api = {
  startGame: () => request('/api/games', { method: 'POST' }),
  sendGuess: (gameId, guess) =>
    request(`/api/games/${gameId}/guesses`, { method: 'POST', body: { guess } }),
  saveScore: (gameId, playerName) =>
    request(`/api/games/${gameId}/score`, { method: 'POST', body: { playerName } }),
  getRanking: () => request('/api/scores'),
};
