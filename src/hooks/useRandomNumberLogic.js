// ─────────────────────────────────────────────
// useRandomNumberLogic.js
// Hook custom con tutta la logica di business di RandomNumber.jsx.
// Separare la logica dalla UI rende entrambe più leggibili e testabili.
//
// Gestisce:
// - stato dei numeri generati, parametri, opzioni di visualizzazione
// - algoritmo di generazione (estrazione a gap)
// - caricamento/salvataggio su storage
// - storico delle estrazioni
// ─────────────────────────────────────────────

import { useState, useEffect, useCallback } from "react";
import { Alert } from "react-native";
import shuffleArray from "../utils/shuffleArray";
import {
  saveResult,
  loadResult,
  clearResult,
  addToHistory,
  loadHistory,
  removeFromHistory,
  clearHistory,
} from "../utils/storage";

export function useRandomNumberLogic() {
  // ─── Parametri di input ──────────────────────
  const [numeriRichiesti, setNumeriRichiesti] = useState(10);
  const [range, setRange] = useState(90);

  // ─── Risultato corrente ──────────────────────
  const [numeri, setNumeri] = useState([]);

  // ─── Opzioni di visualizzazione ─────────────
  const [ordina, setOrdina] = useState(false);
  const [portaInBasso, setPortaInBasso] = useState(false);

  // ─── Stato UI ────────────────────────────────
  const [loaded, setLoaded] = useState(false); // evita render prima che i dati siano pronti
  const [doneCount, setDoneCount] = useState(0); // conteggio "fatti" ricevuto da ListResult

  // ─── Storico ─────────────────────────────────
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  // Distanza tra un numero e l'altro nell'estrazione (calcolata in tempo reale)
  const gap = numeriRichiesti > 0 ? Math.floor(range / numeriRichiesti) : 0;

  // Al primo avvio: carica l'ultima estrazione e lo storico dal dispositivo.
  useEffect(() => {
    (async () => {
      const saved = await loadResult();
      if (saved.numeri.length > 0) {
        setNumeri(saved.numeri);
        setNumeriRichiesti(saved.numeriRichiesti);
        setRange(saved.range);
      }
      const hist = await loadHistory();
      setHistory(hist);
      setLoaded(true);
    })();
  }, []);

  // Genera una nuova estrazione casuale con l'algoritmo a gap:
  // divide il range in fasce uguali ed estrae un numero da ciascuna.
  // Questo garantisce distribuzione omogenea su tutto il range.
  const handleGenera = useCallback(async () => {
    if (numeriRichiesti <= 0 || range <= 0) {
      Alert.alert("Errore", "Inserisci valori validi maggiori di zero.");
      return;
    }
    if (numeriRichiesti > range) {
      Alert.alert(
        "Errore",
        "I numeri richiesti superano il range disponibile.",
      );
      return;
    }

    const tempNumeri = [];
    let min = 1;
    let max = gap;

    for (let i = 0; i < numeriRichiesti; i++) {
      // Nell'ultima fascia usa il range completo come massimo
      const clampedMax = i === numeriRichiesti - 1 ? range : max;
      let randomNumber;
      // Evita duplicati (raro ma possibile nelle fasce strette)
      do {
        randomNumber = Math.floor(Math.random() * (clampedMax - min + 1)) + min;
      } while (tempNumeri.some((n) => n.number === randomNumber));
      tempNumeri.push({ index: i + 1, number: randomNumber });
      min = max;
      max = min + gap;
    }

    const numeriMischiati = shuffleArray(tempNumeri);
    setNumeri(numeriMischiati);
    setDoneCount(0);

    // Salva l'estrazione corrente e aggiorna lo storico
    await saveResult(numeriMischiati, numeriRichiesti, range);
    const updatedHistory = await addToHistory(
      numeriMischiati,
      numeriRichiesti,
      range,
    );
    setHistory(updatedHistory);
  }, [numeriRichiesti, range, gap]);

  // Cancella l'estrazione corrente dopo conferma utente.
  const handleCancella = useCallback(() => {
    Alert.alert(
      "Cancella risultati",
      "Sei sicuro di voler cancellare l'estrazione?",
      [
        { text: "Annulla", style: "cancel" },
        {
          text: "Cancella",
          style: "destructive",
          onPress: async () => {
            setNumeri([]);
            setDoneCount(0);
            await clearResult();
          },
        },
      ],
    );
  }, []);

  // Ricarica un'estrazione dallo storico come estrazione corrente.
  const handleRestoreFromHistory = useCallback(async (entry) => {
    setNumeri(entry.numeri);
    setNumeriRichiesti(entry.numeriRichiesti);
    setRange(entry.range);
    setDoneCount(0);
    setShowHistory(false);
    await saveResult(entry.numeri, entry.numeriRichiesti, entry.range);
  }, []);

  // Rimuove una singola voce dallo storico.
  const handleRemoveFromHistory = useCallback(async (id) => {
    const updated = await removeFromHistory(id);
    setHistory(updated);
  }, []);

  // Svuota l'intero storico dopo conferma utente.
  const handleClearHistory = useCallback(() => {
    Alert.alert(
      "Cancella storico",
      "Sei sicuro di voler cancellare tutto lo storico?",
      [
        { text: "Annulla", style: "cancel" },
        {
          text: "Cancella",
          style: "destructive",
          onPress: async () => {
            await clearHistory();
            setHistory([]);
          },
        },
      ],
    );
  }, []);

  // Handler per i TextInput: converte stringa → numero, gestisce NaN.
  const handleChangeNumeri = useCallback((v) => {
    const parsed = parseInt(v, 10);
    setNumeriRichiesti(isNaN(parsed) ? "" : parsed);
  }, []);

  const handleChangeRange = useCallback((v) => {
    const parsed = parseInt(v, 10);
    setRange(isNaN(parsed) ? "" : parsed);
  }, []);

  return {
    // Stato
    numeriRichiesti,
    range,
    numeri,
    ordina,
    portaInBasso,
    loaded,
    doneCount,
    gap,
    history,
    showHistory,
    // Setter
    setOrdina,
    setPortaInBasso,
    setDoneCount,
    setShowHistory,
    // Azioni
    handleGenera,
    handleCancella,
    handleChangeNumeri,
    handleChangeRange,
    handleRestoreFromHistory,
    handleRemoveFromHistory,
    handleClearHistory,
  };
}
