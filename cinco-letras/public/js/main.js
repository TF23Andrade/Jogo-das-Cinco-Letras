import { api } from './api.js';
import { createBoard } from './board.js';
import { createKeyboard } from './keyboard.js';
import { renderRanking } from './ranking.js';

/**
 * "Maestro" do front-end: guarda o estado da partida e coordena
 * tabuleiro, teclado, API e mensagens. Não desenha nada diretamente.
 */
const elements = {
  board: document.getElementById('board'),
  keyboard: document.getElementById('keyboard'),
  message: document.getElementById('message'),
  rankingList: document.getElementById('ranking-list'),
  newGameButton: document.getElementById('new-game-button'),
  dialog: document.getElementById('end-dialog'),
  endTitle: document.getElementById('end-title'),
  endText: document.getElementById('end-text'),
  scoreForm: document.getElementById('score-form'),
  playAgainButton: document.getElementById('play-again-button'),
};

const state = {
  game: null,
  currentLetters: [],
  busy: false,
};

let board;
const keyboard = createKeyboard(elements.keyboard, {
  onLetter: addLetter,
  onDelete: removeLetter,
  onEnter: submitGuess,
});

function showMessage(text, isError = false) {
  elements.message.textContent = text;
  elements.message.classList.toggle('message--error', isError);
}

function currentRow() {
  return state.game.attempts.length;
}

function canType() {
  return state.game && state.game.status === 'playing' && !state.busy;
}

function addLetter(letter) {
  if (!canType() || state.currentLetters.length >= state.game.wordLength) return;
  state.currentLetters.push(letter);
  board.showTyping(currentRow(), state.currentLetters);
}

function removeLetter() {
  if (!canType()) return;
  state.currentLetters.pop();
  board.showTyping(currentRow(), state.currentLetters);
}

async function submitGuess() {
  if (!canType()) return;
  if (state.currentLetters.length < state.game.wordLength) {
    showMessage('Faltam letras!', true);
    board.shakeRow(currentRow());
    return;
  }

  state.busy = true;
  const rowIndex = currentRow();
  try {
    const updatedGame = await api.sendGuess(state.game.gameId, state.currentLetters.join(''));
    const { result } = updatedGame.attempts.at(-1);
    board.revealRow(rowIndex, result);
    keyboard.paint(result);
    state.game = updatedGame;
    state.currentLetters = [];
    showMessage(`Tentativas restantes: ${updatedGame.attemptsLeft}`);
    if (updatedGame.status !== 'playing') setTimeout(showEndDialog, 700);
  } catch (error) {
    showMessage(error.message, true);
    board.shakeRow(rowIndex);
  } finally {
    state.busy = false;
  }
}

function showEndDialog() {
  const won = state.game.status === 'won';
  elements.endTitle.textContent = won ? '🎉 Você acertou!' : '😢 Não foi dessa vez';
  elements.endText.textContent = won
    ? `A palavra era ${state.game.answer}. Você fez ${state.game.score} pontos.`
    : `A palavra era ${state.game.answer}.`;
  elements.scoreForm.hidden = !won;
  elements.dialog.showModal();
}

async function handleScoreSubmit(event) {
  event.preventDefault();
  const playerName = new FormData(elements.scoreForm).get('playerName');
  try {
    await api.saveScore(state.game.gameId, playerName);
    elements.scoreForm.hidden = true;
    elements.endText.textContent = 'Pontuação salva! Confira no ranking.';
    await refreshRanking();
  } catch (error) {
    elements.endText.textContent = error.message;
  }
}

async function refreshRanking() {
  try {
    renderRanking(elements.rankingList, await api.getRanking());
  } catch {
    elements.rankingList.textContent = 'Não foi possível carregar o ranking.';
  }
}

async function startNewGame() {
  elements.dialog.close();
  elements.scoreForm.reset();
  showMessage('Carregando...');
  try {
    state.game = await api.startGame();
    state.currentLetters = [];
    board = createBoard(elements.board, {
      rows: state.game.maxAttempts,
      columns: state.game.wordLength,
    });
    keyboard.reset();
    showMessage('Adivinhe a palavra de 5 letras!');
  } catch (error) {
    showMessage(error.message, true);
  }
}

elements.newGameButton.addEventListener('click', startNewGame);
elements.playAgainButton.addEventListener('click', startNewGame);
elements.scoreForm.addEventListener('submit', handleScoreSubmit);

startNewGame();
refreshRanking();
