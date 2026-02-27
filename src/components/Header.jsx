// ─────────────────────────────────────────────
// Header.jsx
// Intestazione dell'app con:
//   - Input per impostare quanti numeri estrarre e il range massimo
//   - Indicatore "gap" (calcolato automaticamente, solo informativo)
//   - Bottoni Genera / Cancella
//   - Toggle dark mode e pulsante storico (con badge)
//   - Opzioni di visualizzazione (ordina, porta in basso)
//
// Usa memo() per evitare re-render se le props non cambiano.
// ─────────────────────────────────────────────

import { memo } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Switch,
  StyleSheet,
} from "react-native";
// Switch: componente nativo toggle on/off (come l'interruttore del telefono).
import { useTheme } from "../ThemeContext";

// ─── Componente ───────────────────────────────
// Props:
//   numeriRichiesti    → valore corrente dell'input "quanti numeri"
//   range              → valore corrente dell'input "range massimo"
//   gap                → distanza media tra numeri (calcolata dall'hook, solo display)
//   ordina             → stato del toggle "ordina crescente"
//   portaInBasso       → stato del toggle "porta selezionati in basso"
//   hasNumeri          → booleano — se true mostra il bottone Cancella e le opzioni
//   historyCount       → numero di estrazioni nello storico (per il badge)
//   onChangeNumeri     → callback per l'input numeri
//   onChangeRange      → callback per l'input range
//   onGenera           → callback per il bottone Genera
//   onCancella         → callback per il bottone Cancella
//   onOrdinaChange     → callback per il toggle ordina
//   onPortaInBassoChange → callback per il toggle portaInBasso
//   onOpenHistory      → callback per aprire il modale storico

const Header = memo(
  ({
    numeriRichiesti,
    range,
    gap,
    ordina,
    portaInBasso,
    hasNumeri,
    historyCount,
    onChangeNumeri,
    onChangeRange,
    onGenera,
    onCancella,
    onOrdinaChange,
    onPortaInBassoChange,
    onOpenHistory,
  }) => {
    // useTheme restituisce: theme (colori), isDark (booleano), toggleTheme (funzione)
    const { theme, isDark, toggleTheme } = useTheme();
    const styles = makeStyles(theme);

    return (
      <View style={styles.header}>

        {/* ── Riga superiore: titolo + azioni ──────── */}
        <View style={styles.topRow}>
          <Text style={styles.title}>Random Number Generator</Text>

          <View style={styles.topActions}>
            {/* Bottone storico: apre il modale con le estrazioni passate */}
            <TouchableOpacity style={styles.iconBtn} onPress={onOpenHistory}>
              <Text style={styles.iconBtnText}>🕐</Text>

              {/* Badge numerico: appare solo se c'è almeno una voce nello storico.
                  Mostra il numero di voci, con "9+" se superano 9 (per non sforare il badge). */}
              {historyCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>
                    {historyCount > 9 ? "9+" : historyCount}
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            {/* Bottone dark/light mode: mostra ☀️ se siamo in dark mode, 🌙 se in light.
                Logica intuitiva: mostra l'icona verso cui stai per passare. */}
            <TouchableOpacity style={styles.iconBtn} onPress={toggleTheme}>
              <Text style={styles.iconBtnText}>{isDark ? "☀️" : "🌙"}</Text>
            </TouchableOpacity>
          </View>
        </View>


        {/* ── Input: numeri e range ─────────────────── */}
        <View style={styles.inputRow}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Numeri da estrarre</Text>
            {/* keyboardType="numeric": apre la tastiera numerica sul mobile */}
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              // TextInput vuole sempre una stringa come value → convertiamo con String()
              value={String(numeriRichiesti)}
              onChangeText={onChangeNumeri} // chiamata ad ogni carattere digitato
              placeholderTextColor={theme.textMuted}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Range massimo</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={String(range)}
              onChangeText={onChangeRange}
              placeholderTextColor={theme.textMuted}
            />
          </View>
        </View>


        {/* ── Gap calcolato ─────────────────────────── */}
        {/* Informazione derivata (range / numeriRichiesti), non modificabile dall'utente.
            Serve per avere un'idea di quanto siano "distanziati" i numeri nell'estrazione. */}
        <Text style={styles.gapText}>
          Uno ogni: <Text style={styles.gapBold}>{gap}</Text>
        </Text>


        {/* ── Bottoni Genera / Cancella ─────────────── */}
        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.btnPrimary} onPress={onGenera}>
            <Text style={styles.btnPrimaryText}>Genera</Text>
          </TouchableOpacity>

          {/* Cancella: mostrato SOLO se ci sono numeri estratti (hasNumeri).
              Non ha senso mostrare "Cancella" se non c'è nulla da cancellare. */}
          {hasNumeri && (
            <TouchableOpacity style={styles.btnDanger} onPress={onCancella}>
              <Text style={styles.btnDangerText}>Cancella</Text>
            </TouchableOpacity>
          )}
        </View>


        {/* ── Opzioni di visualizzazione ────────────── */}
        {/* Visibili SOLO se ci sono numeri: non ha senso configurare
            l'ordinamento di una lista vuota. */}
        {hasNumeri && (
          <View style={styles.optionBox}>
            <Text style={styles.optionTitle}>Opzioni di visualizzazione</Text>

            {/* Toggle: ordina i numeri in ordine crescente */}
            <View style={styles.optionRow}>
              <Text style={styles.optionLabel}>Ordina crescente</Text>
              {/* Switch: value = stato corrente, onValueChange = callback al cambio */}
              <Switch value={ordina} onValueChange={onOrdinaChange} />
            </View>

            {/* Toggle: sposta i numeri "fatti" in fondo alla lista */}
            <View style={styles.optionRow}>
              <Text style={styles.optionLabel}>Porta selezionati in basso</Text>
              <Switch
                value={portaInBasso}
                onValueChange={onPortaInBassoChange}
              />
            </View>
          </View>
        )}

      </View>
    );
  },
);

export default Header;


// ─── Stili ────────────────────────────────────
const makeStyles = (theme) =>
  StyleSheet.create({
    header: {
      padding: 20,
      alignItems: "center", // centra orizzontalmente tutti gli elementi
    },

    // Riga superiore: titolo a sinistra, azioni a destra
    topRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between", // spinge titolo a sx, azioni a dx
      width: "100%",
      marginBottom: 20,
    },
    title: {
      fontSize: 20,
      fontWeight: "700",
      color: theme.textPrimary,
      flex: 1, // occupa tutto lo spazio rimasto, lasciando posto alle icone
    },
    topActions: {
      flexDirection: "row",
      gap: 8,
    },

    // Bottone icona (cerchio con emoji)
    iconBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,          // width/2 = cerchio perfetto
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      alignItems: "center",
      justifyContent: "center",
      position: "relative",      // necessario per posizionare il badge in modo assoluto rispetto a questo elemento
    },
    iconBtnText: {
      fontSize: 18,
    },

    // Badge: piccolo pallino in alto a destra del bottone storico
    badge: {
      position: "absolute", // posizionato relativamente all'iconBtn (che ha position:"relative")
      top: -4,              // fuoriesce un po' oltre il bordo superiore
      right: -4,            // fuoriesce un po' oltre il bordo destro
      backgroundColor: theme.blue,
      borderRadius: 8,
      minWidth: 16,
      height: 16,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 3, // padding extra per "9+" che è più largo di un singolo numero
    },
    badgeText: {
      color: "#fff",
      fontSize: 9,
      fontWeight: "700",
    },

    // Riga degli input (numeri e range affiancati)
    inputRow: {
      flexDirection: "row",
      gap: 20,
      marginBottom: 8,
    },
    inputGroup: {
      alignItems: "center", // centra label e input verticalmente
    },
    label: {
      fontSize: 13,
      color: theme.textSecondary,
      marginBottom: 4,
    },
    input: {
      backgroundColor: theme.surface,
      borderRadius: 50,    // forma pillola
      width: 80,
      height: 40,
      textAlign: "center",
      fontSize: 16,
      fontWeight: "600",
      borderWidth: 1,
      borderColor: theme.borderInput,
      color: theme.textPrimary,
    },

    gapText: {
      fontSize: 14,
      color: theme.textSecondary,
      marginBottom: 16,
    },
    gapBold: {
      fontWeight: "700",
      color: theme.textPrimary,
    },

    buttonRow: {
      flexDirection: "row",
      gap: 12,
      marginBottom: 16,
    },
    btnPrimary: {
      backgroundColor: theme.blueDark,
      borderRadius: 10,
      paddingVertical: 10,
      paddingHorizontal: 28,
    },
    btnPrimaryText: {
      color: "#fff",
      fontWeight: "700",
      fontSize: 15,
    },
    btnDanger: {
      backgroundColor: theme.red,
      borderRadius: 10,
      paddingVertical: 10,
      paddingHorizontal: 28,
    },
    btnDangerText: {
      color: "#fff",
      fontWeight: "700",
      fontSize: 15,
    },

    // Riquadro opzioni di visualizzazione
    optionBox: {
      width: "100%",
      backgroundColor: theme.surface,
      borderRadius: 12,
      padding: 14,
      marginBottom: 10,
      borderWidth: 1,
      borderColor: theme.border,
    },
    optionTitle: {
      fontWeight: "700",
      marginBottom: 10,
      color: theme.textPrimary,
    },
    // Ogni riga opzione: label a sinistra, switch a destra
    optionRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingVertical: 6,
    },
    optionLabel: {
      fontSize: 14,
      color: theme.textSecondary,
    },
  });
