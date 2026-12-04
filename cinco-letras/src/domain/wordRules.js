/*
 * Regras puras do jogo: não acessam rede, arquivo nem estado global.
 * Por isso são as funções mais fáceis de testar.
 */

export const WORD_LENGTH = 5;
export const MAX_ATTEMPTS = 6;

export const LetterStatus = Object.freeze({
  CORRECT: 'correct', // letra certa no lugar certo (verde)
  PRESENT: 'present', // letra existe na palavra, mas em outro lugar (amarelo)
  ABSENT: 'absent', // letra não existe na palavra (cinza)
});

/** Remove acentos e deixa em maiúsculas: "Ação" -> "ACAO". */
export function normalizeWord(text) {
  return String(text)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toUpperCase()
    .trim();
}

/** Verdadeiro se tiver exatamente 5 letras de A a Z (já normalizada). */
export function isWellFormedGuess(word) {
  return new RegExp(`^[A-Z]{${WORD_LENGTH}}$`).test(word);
}

/*
  Compara a tentativa com a resposta e devolve o status de cada letra.
 * Ex.: resposta "CARRO", tentativa "RARAS" -> R(amarelo) A(verde) R(verde) A(cinza) S(cinza)
 */
export function evaluateGuess(guess, answer) {
  const result = Array.from(guess, (letter) => ({ letter, status: LetterStatus.ABSENT }));
  const remainingLetters = {};

  for (let i = 0; i < answer.length; i += 1) {
    if (guess[i] === answer[i]) {
      result[i].status = LetterStatus.CORRECT;
    } else {
      remainingLetters[answer[i]] = (remainingLetters[answer[i]] ?? 0) + 1;
    }
  }

  for (let i = 0; i < guess.length; i += 1) {
    const letter = guess[i];
    if (result[i].status !== LetterStatus.CORRECT && remainingLetters[letter] > 0) {
      result[i].status = LetterStatus.PRESENT;
      remainingLetters[letter] -= 1;
    }
  }

  return result;
}

export function isWinningResult(result) {
  return result.every(({ status }) => status === LetterStatus.CORRECT);
}

/** Pontuação: quanto menos tentativas, mais pontos (1ª = 600, 6ª = 100). */
export function calculateScore(attemptsUsed) {
  if (attemptsUsed < 1 || attemptsUsed > MAX_ATTEMPTS) return 0;
  return (MAX_ATTEMPTS - attemptsUsed + 1) * 100;
}
