import { createApp } from './app.js';

const PORT = Number(process.env.PORT) || 3000;

createApp().listen(PORT, () => {
  process.stdout.write(`Cinco Letras rodando em http://localhost:${PORT}\n`);
});
