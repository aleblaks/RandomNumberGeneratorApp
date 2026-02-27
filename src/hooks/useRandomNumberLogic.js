// ─────────────────────────────────────────────
// useRandomNumberLogic.js
// Hook custom con tutta la logica di business di RandomNumber.jsx.
// Separare la logica dalla UI rende entrambe più leggibili e testabili.
//
// Gestisce:
// - stato dei numeri generati, parametri, opzioni di visualizzazione
// - algoritmo di generazione (estrazione a gap)
// - caricamento/salvataggio su storage
// - storico delle estrazioni (inclusa rinomina)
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
  renameHistoryEntry,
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
  const [loaded, setLoaded] = useState(false);
  const [doneCount, setDoneCount] = useState(0);

  // ─── Storico ─────────────────────────────────
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  const gap = numeriRichiesti > 0 ? Math.floor(range / numeriRichiesti) : 0;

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

  const handleGenera = useCallback(async () => {
    if (numeriRichiesti <= 0 || range <= 0) {
      Alert.alert("Errore", "Inserisci valori validi maggiori di zero.");
      return;
    }
    if (numeriRichiesti > range) {
      Alert.alert("Errore", "I numeri richiesti superano il range disponibile.");
      return;
    }

    const tempNumeri = [];
    let min = 1;
    let max = gap;

    for (let i = 0; i < numeriRichiesti; i++) {
      const clampedMax = i === numeriRichiesti - 1 ? range : max;
      let randomNumber;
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

    await saveResult(numeriMischiati, numeriRichiesti, range);
    const updatedHistory = await addToHistory(numeriMischiati, numeriRichiesti, range);
    setHistory(updatedHistory);
  }, [numeriRichiesti, range, gap]);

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
        ]
    );
  }, []);

  const handleRestoreFromHistory = useCallback(async (entry) => {
    setNumeri(entry.numeri);
    setNumeriRichiesti(entry.numeriRichiesti);
    setRange(entry.range);
    setDoneCount(0);
    setShowHistory(false);
    await saveResult(entry.numeri, entry.numeriRichiesti, entry.range);
  }, []);

  const handleRemoveFromHistory = useCallback(async (id) => {
    const updated = await removeFromHistory(id);
    setHistory(updated);
  }, []);

  // Rinomina una voce dello storico — il nome è opzionale, stringa vuota = nessun nome
  const handleRenameHistoryEntry = useCallback(async (id, name) => {
    const updated = await renameHistoryEntry(id, name);
    setHistory(updated);
  }, []);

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
        ]
    );
  }, []);

  const handleChangeNumeri = useCallback((v) => {
    const parsed = parseInt(v, 10);
    setNumeriRichiesti(isNaN(parsed) ? "" : parsed);
  }, []);

  const handleChangeRange = useCallback((v) => {
    const parsed = parseInt(v, 10);
    setRange(isNaN(parsed) ? "" : parsed);
  }, []);

  return {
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
    setOrdina,
    setPortaInBasso,
    setDoneCount,
    setShowHistory,
    handleGenera,
    handleCancella,
    handleChangeNumeri,
    handleChangeRange,
    handleRestoreFromHistory,
    handleRemoveFromHistory,
    handleRenameHistoryEntry,
    handleClearHistory,
  };
}