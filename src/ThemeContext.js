// ─────────────────────────────────────────────
// ThemeContext.js
// Gestisce il tema (light / dark) a livello globale.
// Qualunque componente può leggere il tema corrente
// con: const { theme, isDark, toggleTheme } = useTheme()
// senza passare props manualmente attraverso ogni livello.
// ─────────────────────────────────────────────

import { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { lightTheme, darkTheme } from "./theme";
import { STORAGE_KEYS } from "./constants";

// Creo il context — è come una "variabile globale" accessibile
// da qualsiasi componente dentro il provider.
const ThemeContext = createContext(null);

// ThemeProvider va messo in cima all'albero dei componenti (App.jsx).
// Tutti i componenti figli potranno leggere il tema.
export function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(false);

  // Al primo avvio carica la preferenza salvata dall'utente.
  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEYS.DARK_MODE);
        if (saved !== null) setIsDark(JSON.parse(saved));
      } catch (e) {
        console.error("Errore caricamento tema:", e);
      }
    })();
  }, []);

  // Alterna tra light e dark e salva la preferenza.
  const toggleTheme = async () => {
    const next = !isDark;
    setIsDark(next);
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.DARK_MODE, JSON.stringify(next));
    } catch (e) {
      console.error("Errore salvataggio tema:", e);
    }
  };

  // Il valore esposto a tutti i componenti figli.
  const value = {
    isDark,
    toggleTheme,
    theme: isDark ? darkTheme : lightTheme,
  };

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

// Hook comodo per leggere il tema: const { theme, isDark, toggleTheme } = useTheme()
export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme deve essere usato dentro ThemeProvider");
  return ctx;
}
