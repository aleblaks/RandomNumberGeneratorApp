// ─────────────────────────────────────────────
// NumberItem.jsx
// Singola riga della lista numeri.
// Estratto da ListResult.jsx per renderlo indipendente e leggibile.
//
// Responsabilità di questo componente:
//   → Mostrare un numero estratto con il suo indice
//   → Cambiare aspetto visivo se il numero è "fatto" (spuntato)
//   → Reagire al tap dell'utente
// ─────────────────────────────────────────────

import { memo } from "react";
// memo è un HOC (Higher Order Component): "avvolge" il componente
// e lo re-renderizza SOLO se le sue props cambiano.
// Senza memo, ogni volta che il componente padre si aggiorna, anche
// tutti i NumberItem verrebbero ricreati — anche quelli non cambiati.
// Con una lista lunga, questo risparmia molti render inutili.

import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useTheme } from "../ThemeContext";
// ITEM_HEIGHT: costante condivisa con ListResult per calcolare getItemLayout.
// Deve essere la stessa qui e lì, altrimenti lo scroll della FlatList è sfasato.
import { ITEM_HEIGHT } from "../constants";

// ─── Componente ───────────────────────────────
// Props:
//   item    → oggetto { number, index } — il numero estratto e la sua posizione originale
//   isDone  → booleano — true se l'utente ha già "spuntato" questo numero
//   onPress → callback chiamata col numero quando l'utente tocca la riga

const NumberItem = memo(({ item, isDone, onPress }) => {
  // useTheme restituisce il tema corrente (colori light o dark).
  // Se il tema cambia, questo componente si aggiorna automaticamente.
  const { theme } = useTheme();

  // Gli stili vengono ricalcolati ogni volta che il tema cambia.
  // makeStyles è una funzione (non un oggetto statico) proprio per questo.
  const styles = makeStyles(theme);

  return (
    // TouchableOpacity è il wrapper "toccabile":
    // quando l'utente preme, riduce l'opacità (activeOpacity=0.7) come feedback visivo.
    // onPress chiama la callback passando il numero (non l'intero item).
    <TouchableOpacity
      style={[
        styles.item,
        isDone && styles.itemDone, // se isDone=true, aggiunge/sovrascrive gli stili "done"
      ]}
      onPress={() => onPress(item.number)}
      activeOpacity={0.7}
    >
      {/* Indice originale dell'estrazione (es. "3.")
          Mostra la posizione del numero nel momento in cui è stato estratto,
          indipendentemente dall'ordinamento corrente della lista. */}
      <Text style={[styles.indexText, isDone && styles.indexTextDone]}>
        {item.index}.
      </Text>

      {/* Il numero estratto — elemento principale, occupa tutto lo spazio rimasto (flex:1) */}
      <Text style={[styles.numberText, isDone && styles.numberTextDone]}>
        {item.number}
      </Text>

      {/* Checkmark: visibile SOLO quando isDone è true.
          In React Native non esiste display:none → usiamo il rendering condizionale con &&.
          Se isDone è false, questo JSX non viene proprio renderizzato. */}
      {isDone && <Text style={styles.checkmark}>✔️</Text>}
    </TouchableOpacity>
  );
});

export default NumberItem;


// ─── Stili ────────────────────────────────────
// makeStyles è una funzione che riceve il tema e restituisce un StyleSheet.
// Viene chiamata ad ogni render, ma StyleSheet.create ottimizza internamente
// convertendo gli stili in ID numerici invece di oggetti JS.

const makeStyles = (theme) =>
  StyleSheet.create({
    item: {
      height: ITEM_HEIGHT,       // altezza fissa — necessaria per getItemLayout in FlatList
      flexDirection: "row",      // dispone i figli in orizzontale (indice | numero | checkmark)
      alignItems: "center",      // centra verticalmente tutti gli elementi nella riga
      marginHorizontal: 12,      // margine ai lati della riga
      marginVertical: 6,         // spazio sopra e sotto ogni riga (totale 12px tra righe)
      paddingHorizontal: 16,     // padding interno orizzontale
      borderRadius: 14,          // angoli arrotondati della card
      backgroundColor: theme.surface, // colore di sfondo dal tema

      // Ombra iOS — su iOS si usa shadowColor/Opacity/Radius/Offset
      shadowColor: theme.shadowColor,
      shadowOpacity: 0.06,
      shadowRadius: 8,
      shadowOffset: { width: 0, height: 4 },
      // Ombra Android — su Android si usa solo elevation (valore intero)
      elevation: 3,
    },

    // Stile aggiuntivo per la card quando il numero è "fatto"
    itemDone: {
      backgroundColor: theme.surfaceAlt, // sfondo leggermente diverso per differenziarlo
    },

    // Stile del testo indice (es. "3.")
    indexText: {
      width: 50,           // larghezza fissa per allineare verticalmente tutti gli indici
      fontSize: 13,
      fontWeight: "500",
      color: theme.textMuted, // colore secondario, meno prominente del numero
    },

    // Modifica del testo indice quando "fatto": barrato + colore verde
    indexTextDone: {
      color: theme.greenText,
      textDecorationLine: "line-through", // linea di testo barrata
    },

    // Stile del numero principale
    numberText: {
      flex: 1,              // occupa tutto lo spazio orizzontale rimasto (tra indice e checkmark)
      fontSize: 18,
      fontWeight: "600",
      color: theme.textPrimary,
      letterSpacing: 0.3,   // leggero spaziatura tra le lettere per leggibilità
    },

    // Modifica del numero quando "fatto": solo cambio colore (niente barrato)
    numberTextDone: {
      color: theme.greenText,
    },

    checkmark: {
      fontSize: 14,
    },
  });
