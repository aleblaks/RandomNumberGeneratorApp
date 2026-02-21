// ─────────────────────────────────────────────
// ListResult.jsx
// Lista scrollabile dei numeri estratti.
// La logica dei "fatti" è delegata al hook usePersistedDone.
// Il rendering del singolo item è delegato a NumberItem.
// Questo file si occupa solo di: ordinamento, layout, FlatList.
// ─────────────────────────────────────────────

import { useMemo } from "react";
import { View, FlatList, Platform, UIManager, StyleSheet } from "react-native";
import { usePersistedDone } from "../hooks/usePersistedDone";
import NumberItem from "./NumberItem";
import { useTheme } from "../ThemeContext";
import { ITEM_HEIGHT } from "../constants";

// Abilita le LayoutAnimation su Android (su iOS funzionano già di default).
if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function ListResult({
  numeri,
  ordina,
  portaInBasso,
  header,
  onDoneChange,
}) {
  const { theme } = useTheme();
  const styles = makeStyles(theme);

  // Logica "fatti": caricamento, persistenza, tap, timer
  const { selectedNumbers, frozenSelected, handleTap } = usePersistedDone({
    numeri,
    portaInBasso,
    onDoneChange,
  });

  // Calcola la lista da mostrare in base alle opzioni attive.
  // useMemo evita di ricalcolare ad ogni render se le dipendenze non cambiano.
  const displayNumbers = useMemo(() => {
    let list = [...numeri];

    // Ordina numericamente se l'opzione è attiva
    if (ordina) list.sort((a, b) => a.number - b.number);

    // Sposta i "fatti" in fondo (usa frozenSelected per il delay animato)
    if (portaInBasso) {
      list.sort((a, b) => {
        const aSel = frozenSelected.includes(a.number);
        const bSel = frozenSelected.includes(b.number);
        if (aSel === bSel) return 0;
        return aSel ? 1 : -1;
      });
    }

    return list;
  }, [numeri, ordina, portaInBasso, frozenSelected]);

  // Render di ogni riga — delega a NumberItem
  const renderItem = ({ item }) => (
    <NumberItem
      item={item}
      isDone={selectedNumbers.includes(item.number)}
      onPress={handleTap}
    />
  );

  return (
    <View style={styles.wrapper}>
      <FlatList
        data={displayNumbers}
        keyExtractor={(item) => item.number.toString()}
        renderItem={renderItem}
        ListHeaderComponent={header}
        // getItemLayout ottimizza lo scroll: React Native non deve misurare ogni item
        // perché conosciamo l'altezza fissa (ITEM_HEIGHT + marginVertical 6+6=12)
        getItemLayout={(_, index) => ({
          length: ITEM_HEIGHT + 12,
          offset: (ITEM_HEIGHT + 12) * index,
          index,
        })}
      />
    </View>
  );
}

const makeStyles = (theme) =>
  StyleSheet.create({
    wrapper: {
      flex: 1,
      width: "100%",
      backgroundColor: theme.background,
      paddingTop: 8,
    },
  });
