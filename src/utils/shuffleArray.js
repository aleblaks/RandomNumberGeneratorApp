// ─────────────────────────────────────────────
// shuffleArray.js
// Algoritmo Fisher-Yates: mescola un array in modo casuale.
// Parte dall'ultimo elemento e lo scambia con uno casuale
// tra quelli precedenti, ripetendo fino all'inizio.
// Garantisce distribuzione uniforme (ogni permutazione ha la stessa probabilità).
// ─────────────────────────────────────────────

export default function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    // Sceglie un indice casuale tra 0 e i (incluso)
    const j = Math.floor(Math.random() * (i + 1));
    // Swap senza variabile temporanea (destructuring assignment)
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}
