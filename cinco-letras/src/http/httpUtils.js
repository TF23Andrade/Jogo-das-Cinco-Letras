import { badRequest, AppError } from '../errors/AppError.js';

const MAX_BODY_BYTES = 1024; // tentativas e nomes são pequenos; evita abuso

export function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

/** Lê o corpo da requisição como JSON, com limite de tamanho. */
export async function readJsonBody(req) {
  let size = 0;
  const chunks = [];

  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw new AppError('Requisição muito grande.', 413);
    chunks.push(chunk);
  }

  if (chunks.length === 0) return {};

  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw badRequest('JSON inválido.');
  }
}
