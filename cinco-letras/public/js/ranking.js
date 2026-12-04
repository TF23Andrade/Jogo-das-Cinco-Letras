/** Mostra a lista do ranking. Só cuida da tela. */
export function renderRanking(listElement, scores) {
  listElement.replaceChildren();

  if (scores.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'ranking__empty';
    empty.textContent = 'Ninguém pontuou ainda. Seja o primeiro!';
    listElement.append(empty);
    return;
  }

  for (const { playerName, points } of scores) {
    const item = document.createElement('li');
    const pointsLabel = document.createElement('span');
    pointsLabel.textContent = `${points} pts`;
    item.textContent = playerName;
    item.append(pointsLabel);
    listElement.append(item);
  }
}
