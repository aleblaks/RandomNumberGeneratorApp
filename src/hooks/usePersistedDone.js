// ─────────────────────────────────────────────
// usePersistedDone.js
// Hook custom che gestisce i numeri marcati come "fatti".
// Estratto da ListResult.jsx per tenere separata la logica dallo UI.
//
// Si occupa di:
// - caricare i "fatti" da AsyncStorage quando arrivano nuovi numeri
// - salvarli ogni volta che cambiano
// - gestire i timer per il delay di "porta in basso"
// - notificare il componente padre del conteggio aggiornato
// ─────────────────────────────────────────────

import { useState, useEffect, useRef } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { LayoutAnimation } from "react-native";
import { STORAGE_KEYS, SETTLE_DELAY } from "../constants";

export function usePersistedDone({ numeri, portaInBasso, onDoneChange }) {
  // Numeri selezionati come "fatti" (aggiornati subito al tap)
  const [selectedNumbers, setSelectedNumbers] = useState([]);

  // "Copia congelata" usata per il sort "porta in basso".
  // Si aggiorna con un delay (SETTLE_DELAY) per dare l'animazione morbida.
  const [frozenSelected, setFrozenSelected] = useState([]);

  // Ref per i timer del delay — useRef perché non devono causare re-render.
  const timers = useRef({});

  // Ogni volta che arrivano nuovi numeri (nuova estrazione o cancella):
  // - pulisce i timer pendenti
  // - carica i "fatti" da AsyncStorage
  // - filtra solo quelli che esistono ancora nell'estrazione corrente
  useEffect(() => {
    Object.values(timers.current).forEach(clearTimeout);
    timers.current = {};

    if (numeri.length === 0) {
      setSelectedNumbers([]);
      setFrozenSelected([]);
      return;
    }

    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEYS.DONE_NUMBERS);
        const saved = raw ? JSON.parse(raw) : [];
        // Mantieni solo i numeri che esistono ancora nella lista corrente
        const valid = saved.filter((n) =>
          numeri.some((item) => item.number === n),
        );
        setSelectedNumbers(valid);
        setFrozenSelected(valid);
      } catch (e) {
        console.error("Errore caricamento fatti:", e);
      }
    })();
  }, [numeri]);

  // Notifica il genitore ogni volta che cambia il conteggio.
  useEffect(() => {
    onDoneChange?.(selectedNumbers.length);
  }, [selectedNumbers]);

  // Salva la lista aggiornata dei "fatti" su AsyncStorage.
  const persistDone = async (numbers) => {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEYS.DONE_NUMBERS,
        JSON.stringify(numbers),
      );
    } catch (e) {
      console.error("Errore salvataggio fatti:", e);
    }
  };

  // Gestisce il tap su un numero:
  // - se era "fatto" → lo rimuove subito (con animazione)
  // - se non era "fatto" → lo segna, e dopo SETTLE_DELAY lo "congela" in basso
  const handleTap = (number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const isCurrentlyDone = selectedNumbers.includes(number);

    if (isCurrentlyDone) {
      // Cancella eventuale timer pendente per questo numero
      if (timers.current[number]) {
        clearTimeout(timers.current[number]);
        delete timers.current[number];
      }
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      const updated = selectedNumbers.filter((n) => n !== number);
      setSelectedNumbers(updated);
      setFrozenSelected(updated);
      persistDone(updated);
    } else {
      const updated = [...selectedNumbers, number];
      setSelectedNumbers(updated);
      persistDone(updated);

      // Se "porta in basso" è attivo, aspetta SETTLE_DELAY prima di spostarlo
      if (portaInBasso) {
        timers.current[number] = setTimeout(() => {
          LayoutAnimation.configureNext({
            duration: 400,
            create: { type: "easeInEaseOut", property: "opacity" },
            update: { type: "spring", springDamping: 0.8 },
            delete: { type: "easeInEaseOut", property: "opacity" },
          });
          setFrozenSelected((prev) => [...prev, number]);
          delete timers.current[number];
        }, SETTLE_DELAY);
      }
    }
  };

  return { selectedNumbers, frozenSelected, handleTap };
}
