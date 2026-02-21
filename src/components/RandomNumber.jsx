// ─────────────────────────────────────────────
// RandomNumber.jsx
// Componente principale dell'app — solo UI, zero logica di business.
// Tutta la logica è in useRandomNumberLogic (hook custom).
// Questo file assembla i componenti e li connette all'hook.
// ─────────────────────────────────────────────

import { View, StyleSheet } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { useRandomNumberLogic } from "../hooks/useRandomNumberLogic";
import { useTheme } from "../ThemeContext";
import ListResult from "./ListResult";
import Header from "./Header";
import BottomBar from "./BottomBar";
import HistoryModal from "./HistoryModal";

export default function RandomNumber() {
  const { theme, isDark } = useTheme();

  // Tutta la logica viene dall'hook — questo componente non gestisce stato direttamente
  const {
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
    handleClearHistory,
  } = useRandomNumberLogic();

  // Non renderizza nulla finché i dati salvati non sono stati caricati.
  // Evita il flash di contenuto vuoto all'avvio.
  if (!loaded) return null;

  return (
    <SafeAreaProvider>
      {/* light = testo scuro, dark = testo chiaro (orario, icone batteria, ecc.) */}
      <StatusBar style={isDark ? "light" : "dark"} />
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
        {/* Lista principale con l'Header incorporato come ListHeaderComponent */}
        <ListResult
          numeri={numeri}
          ordina={ordina}
          portaInBasso={portaInBasso}
          onDoneChange={setDoneCount}
          header={
            <Header
              numeriRichiesti={numeriRichiesti}
              range={range}
              gap={gap}
              ordina={ordina}
              portaInBasso={portaInBasso}
              hasNumeri={numeri.length > 0}
              historyCount={history.length}
              onChangeNumeri={handleChangeNumeri}
              onChangeRange={handleChangeRange}
              onGenera={handleGenera}
              onCancella={handleCancella}
              onOrdinaChange={setOrdina}
              onPortaInBassoChange={setPortaInBasso}
              onOpenHistory={() => setShowHistory(true)}
            />
          }
        />

        {/* BottomBar con contatori: visibile solo se ci sono numeri */}
        {numeri.length > 0 && (
          <BottomBar done={doneCount} total={numeri.length} />
        )}

        {/* Modale storico */}
        <HistoryModal
          visible={showHistory}
          history={history}
          onClose={() => setShowHistory(false)}
          onRestore={handleRestoreFromHistory}
          onRemove={handleRemoveFromHistory}
          onClearAll={handleClearHistory}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
