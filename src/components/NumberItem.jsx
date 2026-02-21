// ─────────────────────────────────────────────
// NumberItem.jsx
// Singola riga della lista numeri.
// Estratto da ListResult.jsx per renderlo indipendente e leggibile.
// Usa memo() per evitare re-render se le sue props non cambiano.
// ─────────────────────────────────────────────

import { memo } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useTheme } from "../ThemeContext";
import { ITEM_HEIGHT } from "../constants";

const NumberItem = memo(({ item, isDone, onPress }) => {
  const { theme } = useTheme();
  const styles = makeStyles(theme);

  return (
    <TouchableOpacity
      style={[styles.item, isDone && styles.itemDone]}
      onPress={() => onPress(item.number)}
      activeOpacity={0.7}
    >
      {/* Indice originale dell'estrazione (es. "3.") */}
      <Text style={[styles.indexText, isDone && styles.indexTextDone]}>
        {item.index}.
      </Text>

      {/* Il numero estratto */}
      <Text style={[styles.numberText, isDone && styles.numberTextDone]}>
        {item.number}
      </Text>

      {/* Checkmark visibile solo quando il numero è "fatto" */}
      {isDone && <Text style={styles.checkmark}>✔️</Text>}
    </TouchableOpacity>
  );
});

export default NumberItem;

// Stili calcolati dinamicamente in base al tema corrente.
// Funzione invece di oggetto statico perché i colori cambiano con dark/light mode.
const makeStyles = (theme) =>
  StyleSheet.create({
    item: {
      height: ITEM_HEIGHT,
      flexDirection: "row",
      alignItems: "center",
      marginHorizontal: 12,
      marginVertical: 6,
      paddingHorizontal: 16,
      borderRadius: 14,
      backgroundColor: theme.surface,

      // Ombra iOS
      shadowColor: theme.shadowColor,
      shadowOpacity: 0.06,
      shadowRadius: 8,
      shadowOffset: { width: 0, height: 4 },
      // Ombra Android
      elevation: 3,
    },
    itemDone: {
      backgroundColor: theme.surfaceAlt,
    },
    indexText: {
      width: 50,
      fontSize: 13,
      fontWeight: "500",
      color: theme.textMuted,
    },
    indexTextDone: {
      color: theme.greenText,
      textDecorationLine: "line-through",
    },
    numberText: {
      flex: 1,
      fontSize: 18,
      fontWeight: "600",
      color: theme.textPrimary,
      letterSpacing: 0.3,
    },
    numberTextDone: {
      color: theme.greenText,
    },
    checkmark: {
      fontSize: 14,
    },
  });
