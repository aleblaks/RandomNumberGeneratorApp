// ─────────────────────────────────────────────
// FrequencyChart.jsx
// Grafico a barre orizzontali che mostra i numeri estratti
// più frequentemente su tutto lo storico.
//
// Come funziona:
//   1. Prende l'intero storico (array di estrazioni passate)
//   2. Appiattisce tutti i numeri estratti in un unico conteggio
//   3. Ordina per frequenza decrescente e mostra i top N
//   4. La prima barra è sempre al 100%, le altre scalano proporzionalmente
// ─────────────────────────────────────────────

import { memo, useMemo } from "react";
import { View, Text, StyleSheet } from "react-native";
import { useTheme } from "../ThemeContext";

// Quanti numeri mostrare nel grafico (i più frequenti).
const TOP_COUNT = 8;


// ─── Funzione di calcolo frequenze ───────────
/**
 * Analizza l'intero storico e conta quante volte ogni numero è apparso.
 * @param {Array} history - Array di estrazioni salvate
 * @returns {Array} - Array di { number, count } ordinato per count decrescente
 *
 * Esempio:
 *   history = [{ numeri: [{number:3},{number:7}] }, { numeri: [{number:3}] }]
 *   → freq = { 3: 2, 7: 1 }
 *   → [{ number: 3, count: 2 }, { number: 7, count: 1 }]
 */
function computeFrequencies(history) {
  const freq = {}; // dizionario: { numero: conteggio }

  for (const entry of history) {
    for (const item of entry.numeri) {
      // Se il numero non è ancora nel dizionario, inizializza a 0, poi aggiungi 1.
      // (freq[item.number] || 0) è un modo compatto per "se undefined usa 0".
      freq[item.number] = (freq[item.number] || 0) + 1;
    }
  }

  return Object.entries(freq)
    // Object.entries converte { 3: 2, 7: 1 } in [["3", 2], ["7", 1]]
    .map(([number, count]) => ({ number: Number(number), count }))
    // Number() converte la chiave stringa "3" → numero 3
    .sort((a, b) => b.count - a.count) // ordina per conteggio decrescente
    .slice(0, TOP_COUNT);              // prende solo i primi TOP_COUNT elementi
}


// ─── Componente ───────────────────────────────
// Props:
//   history → array completo dello storico delle estrazioni

const FrequencyChart = memo(({ history }) => {
  const { theme } = useTheme();
  const styles = makeStyles(theme);

  // useMemo evita di ricalcolare le frequenze a ogni render.
  // Il calcolo viene rifatto SOLO quando "history" cambia.
  // Su storico grande questo risparmia tempo di CPU.
  const data = useMemo(() => computeFrequencies(history), [history]);

  // Non mostrare il grafico se ci sono meno di 2 estrazioni:
  // con una sola estrazione tutti i numeri hanno frequenza 1,
  // il grafico non darebbe informazioni utili.
  if (history.length < 2 || data.length === 0) return null;

  // Il primo elemento di data è quello con count più alto (per via dell'ordinamento).
  // Viene usato come riferimento per scalare proporzionalmente tutte le barre.
  const maxCount = data[0].count;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Numeri più frequenti</Text>
      <Text style={styles.subtitle}>su {history.length} estrazioni</Text>

      <View style={styles.chart}>
        {data.map((item, index) => {
          // Calcola la larghezza della barra come percentuale rispetto al massimo.
          // Esempio: maxCount=5, item.count=3 → barPercent = (3/5)*95 = 57%
          // Il *95 (invece di *100) lascia un piccolo spazio per il testo "×N" a destra.
          const barPercent = (item.count / maxCount) * 95;

          // Il numero più frequente ha la barra più in evidenza (colore pieno).
          const isTop = index === 0;

          return (
            <View key={item.number} style={styles.row}>

              {/* Etichetta con il numero (es. "23") — larghezza fissa per allineare le barre */}
              <Text style={styles.numberLabel}>{item.number}</Text>

              <View style={styles.barContainer}>
                {/* La barra orizzontale — la larghezza è dinamica (valore percentuale) */}
                <View
                  style={[
                    styles.bar,
                    {
                      width: `${barPercent}%`,
                      // Il numero più frequente usa blu pieno, gli altri blu scuro più trasparente.
                      backgroundColor: isTop ? theme.blue : theme.blueDark,
                      // opacity varia tra 0.55 (barre più corte) e 1 (barre più lunghe),
                      // creando un effetto visivo che rinforza la differenza di frequenza.
                      opacity: isTop ? 1 : 0.55 + (0.45 * barPercent) / 100,
                    },
                  ]}
                />
                {/* Contatore testuale a fianco della barra (es. "×4") */}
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


// ─── Stili ────────────────────────────────────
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
      gap: 8, // spazio verticale tra le righe del grafico
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },
    // Etichetta numero: larghezza fissa per allineare tutte le barre allo stesso punto
    numberLabel: {
      width: 34,
      fontSize: 13,
      fontWeight: "700",
      color: theme.textPrimary,
      textAlign: "right", // il numero è allineato a destra dentro i 34px
    },
    // Contenitore barra + testo contatore: occupa tutto lo spazio rimanente
    barContainer: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    bar: {
      height: 20,
      borderRadius: 6,
      minWidth: 8, // larghezza minima anche per frequenze molto basse (evita barre invisibili)
    },
    countLabel: {
      fontSize: 11,
      fontWeight: "600",
      color: theme.textMuted,
    },
  });
