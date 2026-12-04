/**
 * Teclado virtual + teclado físico. Só traduz cliques/teclas em comandos
 * (letra, apagar, enviar) e pinta as teclas conforme as dicas.
 */
const LAYOUT = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'APAGAR'],
];

// Uma tecla verde não pode "voltar" a ficar amarela ou cinza.
const STATUS_PRIORITY = { absent: 1, present: 2, correct: 3 };

export function createKeyboard(container, { onLetter, onDelete, onEnter }) {
  const keys = new Map();

  function press(key) {
    if (key === 'ENTER') onEnter();
    else if (key === 'APAGAR' || key === 'BACKSPACE') onDelete();
    else if (/^[A-Z]$/.test(key)) onLetter(key);
  }

  container.replaceChildren();
  for (const rowKeys of LAYOUT) {
    const row = document.createElement('div');
    row.className = 'keyboard__row';
    for (const key of rowKeys) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = key.length > 1 ? 'key key--wide' : 'key';
      button.textContent = key === 'APAGAR' ? '⌫' : key;
      button.setAttribute('aria-label', key);
      button.addEventListener('click', () => press(key));
      row.append(button);
      keys.set(key, button);
    }
    container.append(row);
  }

  document.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.target instanceof HTMLInputElement) return; // digitando o nome no ranking
    // Evita que o Enter "clique" no botão que estiver em foco (ex.: Nova partida).
    if (event.key === 'Enter') event.preventDefault();
    press(event.key.toUpperCase());
  });

  return {
    paint(result) {
      for (const { letter, status } of result) {
        const button = keys.get(letter);
        if (!button) continue;
        const current = button.dataset.status;
        if (!current || STATUS_PRIORITY[status] > STATUS_PRIORITY[current]) {
          button.dataset.status = status;
          button.classList.remove('key--absent', 'key--present', 'key--correct');
          button.classList.add(`key--${status}`);
        }
      }
    },

    reset() {
      for (const button of keys.values()) {
        delete button.dataset.status;
        button.classList.remove('key--absent', 'key--present', 'key--correct');
      }
    },
  };
}
