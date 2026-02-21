// ─────────────────────────────────────────────
// Header.jsx
// Intestazione dell'app con inputs, bottoni azione e opzioni.
// Aggiunto: bottone storico, toggle dark mode.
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
import { useTheme } from "../ThemeContext";

const Header = memo(
  ({
    numeriRichiesti,
    range,
    gap,
    ordina,
    portaInBasso,
    hasNumeri,
    historyCount, // quante voci ci sono nello storico (per mostrare il badge)
    onChangeNumeri,
    onChangeRange,
    onGenera,
    onCancella,
    onOrdinaChange,
    onPortaInBassoChange,
    onOpenHistory, // callback per aprire il modale storico
  }) => {
    const { theme, isDark, toggleTheme } = useTheme();
    const styles = makeStyles(theme);

    return (
      <View style={styles.header}>
        {/* Riga superiore: titolo + pulsanti storico e dark mode */}
        <View style={styles.topRow}>
          <Text style={styles.title}>Random Number Generator</Text>
          <View style={styles.topActions}>
            {/* Bottone storico con badge numerico */}
            <TouchableOpacity style={styles.iconBtn} onPress={onOpenHistory}>
              <Text style={styles.iconBtnText}>🕐</Text>
              {historyCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>
                    {historyCount > 9 ? "9+" : historyCount}
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            {/* Toggle dark mode */}
            <TouchableOpacity style={styles.iconBtn} onPress={toggleTheme}>
              <Text style={styles.iconBtnText}>{isDark ? "☀️" : "🌙"}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Input: numero di numeri da estrarre e range massimo */}
        <View style={styles.inputRow}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Numeri da estrarre</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={String(numeriRichiesti)}
              onChangeText={onChangeNumeri}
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

        {/* Gap calcolato automaticamente (informativo) */}
        <Text style={styles.gapText}>
          Uno ogni: <Text style={styles.gapBold}>{gap}</Text>
        </Text>

        {/* Bottoni Genera / Cancella */}
        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.btnPrimary} onPress={onGenera}>
            <Text style={styles.btnPrimaryText}>Genera</Text>
          </TouchableOpacity>
          {hasNumeri && (
            <TouchableOpacity style={styles.btnDanger} onPress={onCancella}>
              <Text style={styles.btnDangerText}>Cancella</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Opzioni di visualizzazione (visibili solo se ci sono numeri) */}
        {hasNumeri && (
          <View style={styles.optionBox}>
            <Text style={styles.optionTitle}>Opzioni di visualizzazione</Text>
            <View style={styles.optionRow}>
              <Text style={styles.optionLabel}>Ordina crescente</Text>
              <Switch value={ordina} onValueChange={onOrdinaChange} />
            </View>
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

const makeStyles = (theme) =>
  StyleSheet.create({
    header: {
      padding: 20,
      alignItems: "center",
    },
    topRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      width: "100%",
      marginBottom: 20,
    },
    title: {
      fontSize: 20,
      fontWeight: "700",
      color: theme.textPrimary,
      flex: 1,
    },
    topActions: {
      flexDirection: "row",
      gap: 8,
    },
    iconBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.border,
      alignItems: "center",
      justifyContent: "center",
      position: "relative", // serve per il badge
    },
    iconBtnText: {
      fontSize: 18,
    },
    // Badge con il numero di voci nello storico
    badge: {
      position: "absolute",
      top: -4,
      right: -4,
      backgroundColor: theme.blue,
      borderRadius: 8,
      minWidth: 16,
      height: 16,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 3,
    },
    badgeText: {
      color: "#fff",
      fontSize: 9,
      fontWeight: "700",
    },
    inputRow: {
      flexDirection: "row",
      gap: 20,
      marginBottom: 8,
    },
    inputGroup: {
      alignItems: "center",
    },
    label: {
      fontSize: 13,
      color: theme.textSecondary,
      marginBottom: 4,
    },
    input: {
      backgroundColor: theme.surface,
      borderRadius: 50,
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
