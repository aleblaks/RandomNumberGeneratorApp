// ─────────────────────────────────────────────
// storage.js
// Tutte le operazioni di lettura/scrittura su AsyncStorage.
// AsyncStorage è il "localStorage" di React Native:
// salva dati in modo permanente sul dispositivo, sopravvive alla chiusura dell'app.
// Accetta solo stringhe → usiamo JSON.stringify/parse per oggetti e array.
// ─────────────────────────────────────────────

import AsyncStorage from "@react-native-async-storage/async-storage";
import { STORAGE_KEYS, MAX_HISTORY } from "../constants";

// ─── Ultima estrazione ─────────────────────────

// Salva i numeri generati e i parametri usati.
export async function saveResult(numeri, numeriRichiesti, range) {
  try {
    await AsyncStorage.setItem(
      STORAGE_KEYS.LAST_RESULT,
      JSON.stringify(numeri),
    );
    await AsyncStorage.setItem(
      STORAGE_KEYS.NUMERI_RICHIESTI,
      String(numeriRichiesti),
    );
    await AsyncStorage.setItem(STORAGE_KEYS.RANGE, String(range));
  } catch (e) {
    console.error("Errore salvataggio:", e);
  }
}

// Carica l'ultima estrazione salvata.
// Restituisce valori di default se non c'è nulla (primo avvio).
export async function loadResult() {
  try {
    const numeri = await AsyncStorage.getItem(STORAGE_KEYS.LAST_RESULT);
    const numeriRichiesti = await AsyncStorage.getItem(
      STORAGE_KEYS.NUMERI_RICHIESTI,
    );
    const range = await AsyncStorage.getItem(STORAGE_KEYS.RANGE);
    return {
      numeri: numeri ? JSON.parse(numeri) : [],
      numeriRichiesti: numeriRichiesti ? Number(numeriRichiesti) : 10,
      range: range ? Number(range) : 90,
    };
  } catch (e) {
    console.error("Errore caricamento:", e);
    return { numeri: [], numeriRichiesti: 10, range: 90 };
  }
}

// Cancella solo i numeri (mantiene range e numeriRichiesti per comodità).
export async function clearResult() {
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.LAST_RESULT);
    await AsyncStorage.removeItem(STORAGE_KEYS.DONE_NUMBERS);
  } catch (e) {
    console.error("Errore cancellazione:", e);
  }
}

// ─── Storico estrazioni ────────────────────────

// Ogni voce dello storico ha questa forma:
// { id, date, numeriRichiesti, range, numeri: [...] }

// Carica l'intero storico salvato.
export async function loadHistory() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.HISTORY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error("Errore caricamento storico:", e);
    return [];
  }
}

// Aggiunge una nuova estrazione in cima allo storico.
// Se supera MAX_HISTORY, rimuove la voce più vecchia (ultima dell'array).
export async function addToHistory(numeri, numeriRichiesti, range) {
  try {
    const history = await loadHistory();
    const newEntry = {
      id: Date.now().toString(), // ID univoco basato sul timestamp
      date: new Date().toISOString(),
      numeriRichiesti,
      range,
      numeri,
    };
    // Inserisce in cima e taglia se supera il limite
    const updated = [newEntry, ...history].slice(0, MAX_HISTORY);
    await AsyncStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error("Errore aggiunta storico:", e);
    return [];
  }
}

// Cancella una singola voce dello storico tramite il suo id.
export async function removeFromHistory(id) {
  try {
    const history = await loadHistory();
    const updated = history.filter((entry) => entry.id !== id);
    await AsyncStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error("Errore rimozione storico:", e);
    return [];
  }
}

// Svuota completamente lo storico.
export async function clearHistory() {
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.HISTORY);
  } catch (e) {
    console.error("Errore cancellazione storico:", e);
  }
}
