import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';

/**
 * Teste de integração: sobe o servidor de verdade numa porta livre
 * e faz requisições HTTP, como o navegador faria.
 */
describe('API HTTP', () => {
  let server;
  let baseUrl;

  before(async () => {
    server = createApp({
      words: ['CARRO'],
      pickRandom: (list) => list[0],
      logger: { error: () => {} },
    });
    await new Promise((resolve) => server.listen(0, resolve));
    baseUrl = `http://localhost:${server.address().port}`;
  });

  after(() => new Promise((resolve) => server.close(resolve)));

  const post = (path, body) =>
    fetch(baseUrl + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });

  it('GET /api/health responde ok', async () => {
    const response = await fetch(`${baseUrl}/api/health`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true });
  });

  it('fluxo completo: criar, acertar, salvar e ver ranking', async () => {
    const created = await (await post('/api/games')).json();
    assert.equal(created.answer, null);

    const guessResponse = await post(`/api/games/${created.gameId}/guesses`, { guess: 'CARRO' });
    assert.equal((await guessResponse.json()).status, 'won');

    const scoreResponse = await post(`/api/games/${created.gameId}/score`, { playerName: 'Bia' });
    assert.equal(scoreResponse.status, 201);

    const ranking = await (await fetch(`${baseUrl}/api/scores`)).json();
    assert.equal(ranking[0].playerName, 'Bia');
  });

  it('responde 400 com mensagem amigável para JSON inválido', async () => {
    const { gameId } = await (await post('/api/games')).json();
    const response = await fetch(`${baseUrl}/api/games/${gameId}/guesses`, {
      method: 'POST',
      body: '{quebrado',
    });
    assert.equal(response.status, 400);
    assert.equal((await response.json()).error, 'JSON inválido.');
  });

  it('responde 404 para rota inexistente da API', async () => {
    const response = await fetch(`${baseUrl}/api/nada`);
    assert.equal(response.status, 404);
  });

  it('serve a página inicial do jogo', async () => {
    const response = await fetch(baseUrl);
    assert.equal(response.status, 200);
    assert.match(await response.text(), /Cinco/);
  });
});
