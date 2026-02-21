// ─────────────────────────────────────────────
// FrequencyChart.jsx
// Grafico a barre orizzontali che mostra i numeri estratti
// più frequentemente su tutto lo storico.
//
// Come funziona:
// - Prende tutto lo storico, appiattisce tutti i numeri estratti
// - Conta quante volte ogni numero è apparso
// - Mostra i top N in ordine decrescente
// ─────────────────────────────────────────────

import { memo, useMemo } from "react";
import { View, Text, StyleSheet } from "react-native";
import { useTheme } from "../ThemeContext";

const TOP_COUNT = 8; // quanti numeri mostrare nel grafico

// Calcola la frequenza di ogni numero su tutto lo storico.
// Restituisce un array ordinato per frequenza decrescente.
function computeFrequencies(history) {
  const freq = {};
  for (const entry of history) {
    for (const item of entry.numeri) {
      freq[item.number] = (freq[item.number] || 0) + 1;
    }
  }
  return Object.entries(freq)
    .map(([number, count]) => ({ number: Number(number), count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, TOP_COUNT);
}

const FrequencyChart = memo(({ history }) => {
  const { theme } = useTheme();
  const styles = makeStyles(theme);

  const data = useMemo(() => computeFrequencies(history), [history]);

  // Non mostrare nulla se c'è meno di 2 estrazioni (non abbastanza dati)
  if (history.length < 2 || data.length === 0) return null;

  const maxCount = data[0].count; // il valore più alto — serve per scalare le barre

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Numeri più frequenti</Text>
      <Text style={styles.subtitle}>su {history.length} estrazioni</Text>

      <View style={styles.chart}>
        {data.map((item, index) => {
          // Larghezza della barra in percentuale rispetto al massimo
          const barPercent = (item.count / maxCount) * 95;
          // La prima barra è al 100% — le altre scalano proporzionalmente
          const isTop = index === 0;

          return (
            <View key={item.number} style={styles.row}>
              {/* Etichetta numero */}
              <Text style={styles.numberLabel}>{item.number}</Text>

              {/* Barra + contatore */}
              <View style={styles.barContainer}>
                <View
                  style={[
                    styles.bar,
                    {
                      width: `${barPercent}%`,
                      backgroundColor: isTop ? theme.blue : theme.blueDark,
                      opacity: isTop ? 1 : 0.55 + (0.45 * barPercent) / 100,
                    },
                  ]}
                />
                <Text style={styles.countLabel}>×{item.count}</Text>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
});

export default FrequencyChart;

const makeStyles = (theme) =>
  StyleSheet.create({
    container: {
      marginHorizontal: 12,
      marginBottom: 16,
      backgroundColor: theme.surface,
      borderRadius: 14,
      padding: 16,
      borderWidth: 1,
      borderColor: theme.border,
    },
    title: {
      fontSize: 15,
      fontWeight: "700",
      color: theme.textPrimary,
      marginBottom: 2,
    },
    subtitle: {
      fontSize: 12,
      color: theme.textMuted,
      marginBottom: 14,
    },
    chart: {
      gap: 8,
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },
    numberLabel: {
      width: 34,
      fontSize: 13,
      fontWeight: "700",
      color: theme.textPrimary,
      textAlign: "right",
    },
    barContainer: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    bar: {
      height: 20,
      borderRadius: 6,
      minWidth: 8,
    },
    countLabel: {
      fontSize: 11,
      fontWeight: "600",
      color: theme.textMuted,
    },
  });

