// ─────────────────────────────────────────────
// RandomNumber.jsx
// Componente principale dell'app — SOLO UI, zero logica di business.
//
// Questo file è volutamente "stupido":
// non calcola nulla, non gestisce storage, non decide nulla.
// Si occupa solo di:
//   → Richiedere tutti i dati e le funzioni dall'hook useRandomNumberLogic
//   → Assemblare i componenti UI passando loro le props giuste
//
// Questa separazione (logica nell'hook, UI nel componente) è un pattern
// molto comune in React chiamato "Container / Presentational" o "Smart / Dumb".
// Vantaggio: se vuoi cambiare la logica, tocchi solo l'hook.
//            Se vuoi cambiare il layout, tocchi solo questo file.
// ─────────────────────────────────────────────

import { View, StyleSheet } from "react-native";

// StatusBar: controlla l'aspetto della barra di stato del telefono (ore, batteria, ecc.)
import { StatusBar } from "expo-status-bar";

// SafeAreaProvider: contesto necessario per SafeAreaView (gestisce i "notch" e le barre di sistema)
// SafeAreaView: View che rispetta automaticamente le aree sicure del dispositivo
//               (notch iPhone, barra di stato Android, gesture bar in basso)
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

// Hook custom che contiene TUTTA la logica dell'app:
// generazione numeri, persistenza, storico, stati, handlers...
import { useRandomNumberLogic } from "../hooks/useRandomNumberLogic";
import { useTheme } from "../ThemeContext";
import ListResult from "./ListResult";
import Header from "./Header";
import BottomBar from "./BottomBar";
import HistoryModal from "./HistoryModal";

export default function RandomNumber() {
  const { theme, isDark } = useTheme();

  // Destructuring: estraiamo tutti i valori e le funzioni dall'hook.
  // L'hook gestisce internamente: AsyncStorage, stati, calcoli, storico.
  // Qui riceviamo solo il risultato finale, già pronto da passare ai componenti.
  const {
    // ── Stato corrente ──────────────────
    numeriRichiesti, // quanti numeri l'utente vuole estrarre
    range, // range massimo
    numeri, // array dei numeri estratti (oggetti { number, index })
    ordina, // booleano: ordina crescente
    portaInBasso, // booleano: sposta i "fatti" in fondo
    loaded, // booleano: dati caricati da storage (evita flash di UI vuota)
    doneCount, // quanti numeri sono stati spuntati
    gap, // distanza media calcolata (range / numeriRichiesti)

    // ── Storico ────────────────────────
    history, // array delle estrazioni passate
    showHistory, // booleano: il modale storico è aperto?

    // ── Setters ────────────────────────
    // Funzioni che aggiornano lo stato (passate ai componenti come callback)
    setOrdina,
    setPortaInBasso,
    setDoneCount,
    setShowHistory,

    // ── Handlers ───────────────────────
    // Funzioni con logica più complessa (generano, salvano, ecc.)
    handleGenera, // genera nuovi numeri casuali e li salva
    handleCancella, // cancella l'estrazione corrente
    handleChangeNumeri, // aggiorna numeriRichiesti con validazione
    handleChangeRange, // aggiorna range con validazione
    handleRestoreFromHistory, // ripristina un'estrazione passata come corrente
    handleRemoveFromHistory, // rimuove una voce dallo storico
    handleRenameHistoryEntry, // rinomina una voce dello storico
    handleClearHistory, // cancella tutto lo storico
  } = useRandomNumberLogic();

  // Blocca il render finché i dati non sono stati caricati da AsyncStorage.
  // Senza questo, l'app mostrerebbe brevemente valori di default (10, 90)
  // prima di mostrare i valori reali salvati → "flash" fastidioso.
  if (!loaded) return null;

  return (
    // SafeAreaProvider: deve avvolgere tutta l'app (o almeno i componenti che usano SafeAreaView).
    // Fornisce il contesto con le dimensioni delle aree sicure del dispositivo.
    <SafeAreaProvider>
      {/* StatusBar: light = icone bianche, dark = icone nere.
          In dark mode usiamo "light" (icone bianche su sfondo scuro) e viceversa. */}
      <StatusBar style={isDark ? "light" : "dark"} />

      {/* SafeAreaView: il contenuto non finisce sotto il notch o la gesture bar.
          flex:1 → occupa tutto lo schermo disponibile. */}
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
        {/* ListResult: lista scrollabile dei numeri estratti.
            Riceve "header" come prop: Header verrà mostrato sopra la lista
            e scorrerà insieme ad essa (non è fisso in cima). */}
        <ListResult
          numeri={numeri}
          ordina={ordina}
          portaInBasso={portaInBasso}
          onDoneChange={setDoneCount}
          header={
            // Header passato come JSX (non come componente separato):
            // ListResult lo inserirà come ListHeaderComponent della FlatList.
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

        {/* BottomBar: mostrata SOLO se ci sono numeri estratti.
            È in position:absolute (dentro BottomBar), quindi fluttua sopra la lista. */}
        {numeri.length > 0 && (
          <BottomBar done={doneCount} total={numeri.length} />
        )}

        {/* HistoryModal: il modale dello storico.
            visible={showHistory} → il modale si apre/chiude in base allo stato. */}
        <HistoryModal
          visible={showHistory}
          history={history}
          onClose={() => setShowHistory(false)}
          onRestore={handleRestoreFromHistory}
          onRemove={handleRemoveFromHistory}
          onRename={handleRenameHistoryEntry}
          onClearAll={handleClearHistory}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
