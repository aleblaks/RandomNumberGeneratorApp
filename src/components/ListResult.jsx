// ─────────────────────────────────────────────
// ListResult.jsx
// Lista scrollabile dei numeri estratti.
//
// Responsabilità di questo componente:
//   → Ordinare i numeri in base alle opzioni attive
//   → Renderizzare la FlatList ottimizzata
//   → Delegare la logica "fatti" al hook usePersistedDone
//   → Delegare il rendering di ogni riga a NumberItem
//
// Questo file NON gestisce: logica tap, persistenza, animazioni.
// Ogni responsabilità è separata nel proprio modulo.
// ─────────────────────────────────────────────

import { useMemo } from "react";
// useMemo memoizza (ricorda) il risultato di un calcolo costoso.
// Ricalcola SOLO quando cambiano le dipendenze specificate.
// Senza useMemo, ogni render ricalcolerebbe l'ordinamento da zero.

import { View, FlatList, Platform, UIManager, StyleSheet } from "react-native";
// Platform: permette di eseguire codice diverso su iOS e Android.
// UIManager: API Android per abilitare le animazioni di layout.
import { usePersistedDone } from "../hooks/usePersistedDone";
// Hook custom che gestisce: quali numeri sono "fatti", persistenza su disco,
// il tap, e il ritardo animato per "portaInBasso".
import NumberItem from "./NumberItem";
import { useTheme } from "../ThemeContext";
import { ITEM_HEIGHT } from "../constants";

// ─── Setup Android ────────────────────────────
// Le LayoutAnimation (animazioni automatiche al cambio di layout)
// funzionano su iOS di default. Su Android vanno abilitate esplicitamente.
// Questo blocco viene eseguito una volta sola al caricamento del modulo.
if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// ─── Componente ───────────────────────────────
// Props:
//   numeri       → array dei numeri estratti (oggetti { number, index })
//   ordina       → booleano — se true, mostra i numeri in ordine crescente
//   portaInBasso → booleano — se true, sposta i "fatti" in fondo alla lista
//   header       → JSX — componente Header da mostrare sopra la lista
//   onDoneChange → callback chiamata quando cambia il numero di "fatti"

export default function ListResult({
  numeri,
  ordina,
  portaInBasso,
  header,
  onDoneChange,
}) {
  const { theme } = useTheme();
  const styles = makeStyles(theme);

  // usePersistedDone gestisce tutta la logica dei numeri "fatti":
  //   selectedNumbers  → array dei numeri attualmente spuntati
  //   frozenSelected   → versione "ritardata" di selectedNumbers (per l'animazione portaInBasso)
  //   handleTap        → funzione da chiamare quando l'utente tocca un numero
  //
  // Il motivo di frozenSelected:
  // quando l'utente spunta un numero, non vogliamo che salti subito in fondo.
  // frozenSelected si aggiorna con un piccolo ritardo, dando tempo all'animazione di partire.
  const { selectedNumbers, frozenSelected, handleTap } = usePersistedDone({
    numeri,
    portaInBasso,
    onDoneChange,
  });

  // ─── Calcolo lista da mostrare ────────────────
  // useMemo ricalcola displayNumbers SOLO se cambiano: numeri, ordina, portaInBasso, frozenSelected.
  // Il risultato è memoizzato (salvato in memoria) tra i render.
  const displayNumbers = useMemo(() => {
    let list = [...numeri]; // copia dell'array originale — non modifichiamo mai l'originale (immutabilità)

    // Step 1: ordina numericamente se l'opzione è attiva
    if (ordina) list.sort((a, b) => a.number - b.number);
    // sort con (a, b) => a - b ordina in modo crescente.
    // Es: [7, 2, 15] → [2, 7, 15]

    // Step 2: sposta i "fatti" in fondo
    // Usiamo frozenSelected (versione ritardata) invece di selectedNumbers
    // perché così l'elemento si sposta DOPO che l'animazione è completata.
    if (portaInBasso) {
      list.sort((a, b) => {
        const aSel = frozenSelected.includes(a.number); // true se "a" è fatto
        const bSel = frozenSelected.includes(b.number); // true se "b" è fatto

        if (aSel === bSel) return 0; // stessa categoria → mantieni ordine relativo
        return aSel ? 1 : -1;
        // se a è fatto (aSel=true) e b non lo è → a va dopo b → restituisce 1 (positivo)
        // se a non è fatto e b lo è → a va prima di b → restituisce -1 (negativo)
      });
    }

    return list;
  }, [numeri, ordina, portaInBasso, frozenSelected]);

  // ─── Render di ogni riga ──────────────────────
  // Questa funzione viene chiamata da FlatList per ogni elemento della lista.
  // "item" è un elemento di displayNumbers (oggetto { number, index }).
  const renderItem = ({ item }) => (
    <NumberItem
      item={item}
      // isDone: controlla se questo numero è nell'array selectedNumbers
      // (usiamo selectedNumbers qui, non frozenSelected, per aggiornare il visuale subito)
      isDone={selectedNumbers.includes(item.number)}
      onPress={handleTap}
    />
  );

  return (
    <View style={styles.wrapper}>
      <FlatList
        data={displayNumbers} // array di dati da renderizzare
        keyExtractor={(item) => item.number.toString()} // chiave unica per ogni elemento (obbligatoria in React)
        renderItem={renderItem} // funzione che renderizza ogni elemento
        ListHeaderComponent={header} // Header mostrato SOPRA la lista, scorre con essa
        // getItemLayout è un'ottimizzazione fondamentale per FlatList con altezze fisse.
        // Normalmente FlatList deve "misurare" ogni elemento prima di sapere dove si trova.
        // Con getItemLayout, glielo diciamo noi a priori:
        //   length → altezza dell'elemento (ITEM_HEIGHT + margini verticali 6+6=12)
        //   offset → distanza dall'inizio della lista fino a quell'elemento
        //   index  → posizione nell'array
        // Questo rende lo scroll rapido e preciso anche con liste molto lunghe.
        getItemLayout={(_, index) => ({
          length: ITEM_HEIGHT + 12,
          offset: (ITEM_HEIGHT + 12) * index,
          index,
        })}
      />
    </View>
  );
}

// ─── Stili ────────────────────────────────────
const makeStyles = (theme) =>
  StyleSheet.create({
    wrapper: {
      flex: 1, // occupa tutto lo spazio verticale disponibile
      width: "100%",
      backgroundColor: theme.background,
      paddingTop: 8, // piccolo spazio sopra la lista
    },
  });
