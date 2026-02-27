// ─────────────────────────────────────────────
// storage.js
// Tutte le operazioni di lettura/scrittura su AsyncStorage.
//
// AsyncStorage è il "localStorage" di React Native:
// salva dati in modo permanente sul dispositivo (come un mini-database chiave→valore),
// e sopravvive alla chiusura dell'app, al contrario delle variabili in memoria.
//
// Limitazione: accetta solo stringhe.
// Per salvare oggetti e array usiamo JSON.stringify (oggetto → stringa)
// e JSON.parse (stringa → oggetto) ad ogni lettura/scrittura.
// ─────────────────────────────────────────────

import AsyncStorage from "@react-native-async-storage/aws-storage";
// STORAGE_KEYS: oggetto con le chiavi usate per identificare ogni "slot" di storage.
// Es: STORAGE_KEYS.HISTORY potrebbe essere la stringa "@history".
// MAX_HISTORY: numero massimo di estrazioni da tenere nello storico.
import { STORAGE_KEYS, MAX_HISTORY } from "../constants";


// ═══════════════════════════════════════════════
// SEZIONE 1 — Ultima estrazione
// Salva/carica/cancella i numeri dell'estrazione corrente.
// ═══════════════════════════════════════════════

/**
 * Salva i numeri generati e i parametri usati per generarli.
 * @param {Array}  numeri          - Array dei numeri estratti
 * @param {number} numeriRichiesti - Quanti numeri erano stati richiesti
 * @param {number} range           - Il range massimo usato
 *
 * "async" perché AsyncStorage è asincrono: scrive su disco, non in memoria.
 * "await" blocca l'esecuzione finché la scrittura non è completata.
 * Tre setItem separati perché ogni valore ha la sua chiave dedicata.
 */
export async function saveResult(numeri, numeriRichiesti, range) {
  try {
    // JSON.stringify(numeri) converte l'array in stringa, es: "[{number:3},{number:7}]"
    await AsyncStorage.setItem(STORAGE_KEYS.LAST_RESULT, JSON.stringify(numeri));
    // numeriRichiesti e range sono già numeri → String() li converte in "10", "90" ecc.
    await AsyncStorage.setItem(STORAGE_KEYS.NUMERI_RICHIESTI, String(numeriRichiesti));
    await AsyncStorage.setItem(STORAGE_KEYS.RANGE, String(range));
  } catch (e) {
    // Se la scrittura fallisce (disco pieno, permessi...) logghiamo l'errore senza crashare.
    console.error("Errore salvataggio:", e);
  }
}

/**
 * Carica l'ultima estrazione salvata.
 * Restituisce valori di default se non c'è nulla (es. primo avvio dell'app).
 * @returns {{ numeri: Array, numeriRichiesti: number, range: number }}
 */
export async function loadResult() {
  try {
    // getItem restituisce la stringa salvata, oppure null se non esiste.
    const numeri = await AsyncStorage.getItem(STORAGE_KEYS.LAST_RESULT);
    const numeriRichiesti = await AsyncStorage.getItem(STORAGE_KEYS.NUMERI_RICHIESTI);
    const range = await AsyncStorage.getItem(STORAGE_KEYS.RANGE);

    return {
      // Se numeri è null (niente salvato) → array vuoto. Altrimenti parsiamo la stringa.
      numeri: numeri ? JSON.parse(numeri) : [],
      // Number() converte la stringa "10" → numero 10. Se null → usa il default.
      numeriRichiesti: numeriRichiesti ? Number(numeriRichiesti) : 10,
      range: range ? Number(range) : 90,
    };
  } catch (e) {
    console.error("Errore caricamento:", e);
    // In caso di errore restituiamo uno stato "pulito" per non bloccare l'app.
    return { numeri: [], numeriRichiesti: 10, range: 90 };
  }
}

/**
 * Cancella solo i numeri estratti (non tocca range e numeriRichiesti).
 * Questo permette all'utente di generare una nuova estrazione
 * mantenendo le impostazioni precedenti già pre-compilate negli input.
 */
export async function clearResult() {
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.LAST_RESULT);
    // Cancella anche i numeri "fatti" (spuntati), che non avrebbero senso
    // senza l'estrazione a cui si riferiscono.
    await AsyncStorage.removeItem(STORAGE_KEYS.DONE_NUMBERS);
  } catch (e) {
    console.error("Errore cancellazione:", e);
  }
}


// ═══════════════════════════════════════════════
// SEZIONE 2 — Storico estrazioni
//
// Ogni voce dello storico è un oggetto con questa forma:
// {
//   id: "1710498600000",   ← timestamp univoco come stringa
//   date: "2024-03-15T10:30:00.000Z",
//   numeriRichiesti: 10,
//   range: 90,
//   numeri: [...],
//   name: "Tombola Pasqua" ← opzionale, aggiunto dopo dalla rinomina
// }
// ═══════════════════════════════════════════════

/**
 * Carica l'intero storico dal dispositivo.
 * @returns {Array} - Array di voci storico, ordinato dal più recente
 */
export async function loadHistory() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.HISTORY);
    // Se non c'è nulla (primo avvio o storico cancellato) → array vuoto.
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error("Errore caricamento storico:", e);
    return [];
  }
}

/**
 * Aggiunge una nuova estrazione in cima allo storico.
 * Se lo storico supera MAX_HISTORY voci, quella più vecchia viene eliminata.
 * (Come una pila: entra dalla cima, se è troppo alta cade quella in fondo.)
 *
 * @returns {Array} - Lo storico aggiornato
 */
export async function addToHistory(numeri, numeriRichiesti, range) {
  try {
    const history = await loadHistory(); // carica lo storico esistente

    const newEntry = {
      // Date.now() restituisce i millisecondi dall'epoch Unix → ID sempre unico
      // .toString() perché le chiavi degli oggetti devono essere stringhe
      id: Date.now().toString(),
      date: new Date().toISOString(), // data ISO: "2024-03-15T10:30:00.000Z"
      numeriRichiesti,
      range,
      numeri,
      // "name" non è incluso qui: viene aggiunto dopo se l'utente rinomina la voce
    };

    // [newEntry, ...history] mette la nuova voce in cima all'array esistente.
    // .slice(0, MAX_HISTORY) taglia l'array al limite massimo (es. 50 voci).
    // In questo modo le voci più vecchie vengono automaticamente eliminate.
    const updated = [newEntry, ...history].slice(0, MAX_HISTORY);

    // Salviamo l'array aggiornato come stringa
    await AsyncStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error("Errore aggiunta storico:", e);
    return [];
  }
}

/**
 * Rimuove una singola voce dallo storico tramite il suo id.
 * @param {string} id - L'id della voce da eliminare
 * @returns {Array} - Lo storico aggiornato senza quella voce
 */
export async function removeFromHistory(id) {
  try {
    const history = await loadHistory();
    // filter crea un nuovo array escludendo la voce con quell'id.
    // Non modifica l'array originale (immutabilità).
    const updated = history.filter((entry) => entry.id !== id);
    await AsyncStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error("Errore rimozione storico:", e);
    return [];
  }
}

/**
 * Rinomina una voce dello storico trovandola per id.
 * @param {string} id   - L'id della voce da rinominare
 * @param {string} name - Il nuovo nome (può essere stringa vuota)
 * @returns {Array} - Lo storico aggiornato
 */
export async function renameHistoryEntry(id, name) {
  try {
    const history = await loadHistory();
    // map trasforma ogni voce:
    // - se l'id corrisponde → crea un nuovo oggetto uguale ({ ...entry })
    //   ma con la proprietà "name" sovrascritta con il nuovo valore
    // - altrimenti → restituisce la voce invariata
    const updated = history.map((entry) =>
      entry.id === id ? { ...entry, name } : entry
    );
    await AsyncStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error("Errore rinomina storico:", e);
    return [];
  }
}

/**
 * Svuota completamente lo storico eliminando la chiave da AsyncStorage.
 * removeItem cancella proprio la chiave, non solo il valore.
 */
export async function clearHistory() {
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.HISTORY);
  } catch (e) {
    console.error("Errore cancellazione storico:", e);
  }
}
