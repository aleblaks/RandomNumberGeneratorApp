// ─────────────────────────────────────────────
// constants.js
// Tutte le costanti dell'app in un unico posto.
// Evita "magic numbers" e stringhe hardcodate sparse nei file.
// ─────────────────────────────────────────────

// Altezza fissa di ogni riga nella FlatList.
// Serve per getItemLayout() che ottimizza il rendering della lista.
export const ITEM_HEIGHT = 52;

// Millisecondi di attesa prima di spostare un numero "fatto" in basso
// quando l'opzione "Porta selezionati in basso" è attiva.
// Dà un piccolo delay per non far saltare l'elemento subito.
export const SETTLE_DELAY = 3000;

// Quante estrazioni massime tenere nello storico.
export const MAX_HISTORY = 20;

// ─── Chiavi AsyncStorage ───────────────────────
// Centralizzate qui per evitare typo sparsi nel codice.
export const STORAGE_KEYS = {
  LAST_RESULT: "lastResult", // array numeri dell'ultima estrazione
  NUMERI_RICHIESTI: "numeriRichiesti", // quanti numeri erano stati richiesti
  RANGE: "range", // range massimo usato
  DONE_NUMBERS: "doneNumbers", // numeri marcati come "fatti"
  HISTORY: "extractionHistory", // storico delle estrazioni passate
  DARK_MODE: "darkMode", // preferenza tema scuro
};
