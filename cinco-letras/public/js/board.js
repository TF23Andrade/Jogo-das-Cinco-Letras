/**
 * Desenha o tabuleiro (as linhas de quadradinhos). Só cuida da tela.
 * Usa textContent (nunca innerHTML) para evitar injeção de HTML (XSS).
 */
export function createBoard(container, { rows, columns }) {
  const tiles = [];

  container.replaceChildren();
  for (let r = 0; r < rows; r += 1) {
    const row = document.createElement('div');
    row.className = 'board__row';
    const rowTiles = [];
    for (let c = 0; c < columns; c += 1) {
      const tile = document.createElement('div');
      tile.className = 'tile';
      row.append(tile);
      rowTiles.push(tile);
    }
    container.append(row);
    tiles.push(rowTiles);
  }

  return {
    showTyping(rowIndex, letters) {
      tiles[rowIndex].forEach((tile, i) => {
        tile.textContent = letters[i] ?? '';
        tile.classList.toggle('tile--filled', Boolean(letters[i]));
      });
    },

    revealRow(rowIndex, result) {
      result.forEach(({ letter, status }, i) => {
        const tile = tiles[rowIndex][i];
        tile.textContent = letter;
        tile.style.animationDelay = `${i * 0.1}s`;
        tile.classList.add('tile--reveal', `tile--${status}`);
      });
    },

    shakeRow(rowIndex) {
      const row = container.children[rowIndex];
      row.classList.remove('board__row--shake');
      void row.offsetWidth; // força o navegador a reiniciar a animação
      row.classList.add('board__row--shake');
    },
  };
}
