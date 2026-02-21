// ─────────────────────────────────────────────
// HistoryModal.jsx
// Modale che mostra lo storico delle estrazioni passate.
// Ogni voce mostra: data, parametri usati, e i numeri estratti.
// L'utente può ripristinare un'estrazione passata o eliminarla.
// ─────────────────────────────────────────────

import { memo } from "react";
import {
  Modal,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../ThemeContext";
import FrequencyChart from "./FrequencyChart";

// Calcola il peso in memoria dello storico serializzato in JSON.
// JSON.stringify converte l'array in stringa → ogni carattere = 1 byte (UTF-8 ASCII).
// Mostra "x B", "x KB" o "x MB" a seconda della dimensione.
function formatSize(history) {
  const bytes = new TextEncoder().encode(JSON.stringify(history)).length;
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// Formatta una data ISO (es. "2024-03-15T10:30:00.000Z") in formato leggibile.
// es. → "15 mar 2024, 10:30"
function formatDate(isoString) {
  const date = new Date(isoString);
  return date.toLocaleString("it-IT", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const HistoryModal = memo(
  ({ visible, history, onClose, onRestore, onRemove, onClearAll }) => {
    const { theme } = useTheme();
    const styles = makeStyles(theme);

    // Render di ogni voce dello storico
    const renderEntry = ({ item }) => (
      <View style={styles.entry}>
        {/* Intestazione: data e parametri */}
        <View style={styles.entryHeader}>
          <Text style={styles.entryDate}>{formatDate(item.date)}</Text>
          <Text style={styles.entryParams}>
            {item.numeriRichiesti} numeri · range {item.range}
          </Text>
        </View>

        {/* Anteprima dei numeri estratti (mostra max 10, poi "...") */}
        <Text style={styles.entryNumbers} numberOfLines={2}>
          {item.numeri
            .map((n) => n.number)
            .slice(0, 10)
            .join(", ")}
          {item.numeri.length > 10 ? "…" : ""}
        </Text>

        {/* Azioni sulla voce */}
        <View style={styles.entryActions}>
          <TouchableOpacity
            style={[styles.btn, styles.btnRestore]}
            onPress={() => onRestore(item)}
          >
            <Text style={styles.btnRestoreText}>Ripristina</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.btn, styles.btnRemove]}
            onPress={() => onRemove(item.id)}
          >
            <Text style={styles.btnRemoveText}>Elimina</Text>
          </TouchableOpacity>
        </View>
      </View>
    );

    return (
      <Modal
        visible={visible}
        animationType="slide" // scivola dal basso come un pannello nativo
        presentationStyle="pageSheet"
        onRequestClose={onClose}
      >
        <SafeAreaView style={styles.container}>
          {/* Intestazione modale */}
          <View style={styles.modalHeader}>
            <View style={styles.titleRow}>
              <Text style={styles.modalTitle}>Storico estrazioni</Text>
              {/* Peso in memoria dello storico — visibile solo se c'è almeno una voce */}
              {history.length > 0 && (
                <Text style={styles.memorySize}>({formatSize(history)})</Text>
              )}
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeBtnText}>Chiudi</Text>
            </TouchableOpacity>
          </View>

          {/* Bottone cancella tutto (visibile solo se c'è almeno una voce) */}
          {history.length > 0 && (
            <TouchableOpacity style={styles.clearAllBtn} onPress={onClearAll}>
              <Text style={styles.clearAllText}>Cancella tutto lo storico</Text>
            </TouchableOpacity>
          )}

          {/* Lista delle estrazioni o messaggio vuoto */}
          {history.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                Nessuna estrazione nello storico.
              </Text>
              <Text style={styles.emptySubText}>
                Le prossime estrazioni appariranno qui.
              </Text>
            </View>
          ) : (
            <FlatList
              data={history}
              keyExtractor={(item) => item.id}
              renderItem={renderEntry}
              // Il grafico frequenze appare in cima alla lista, prima delle voci
              ListHeaderComponent={<FrequencyChart history={history} />}
              contentContainerStyle={styles.list}
            />
          )}
        </SafeAreaView>
      </Modal>
    );
  },
);

export default HistoryModal;

const makeStyles = (theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    modalHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      padding: 20,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    titleRow: {
      flexDirection: "row",
      alignItems: "baseline", // allinea testo di dimensioni diverse sulla stessa linea base
      gap: 6,
    },
    modalTitle: {
      fontSize: 20,
      fontWeight: "700",
      color: theme.textPrimary,
    },
    memorySize: {
      fontSize: 12,
      color: theme.textMuted, // stesso colore dell'index nella lista (textMuted)
    },
    closeBtn: {
      padding: 8,
    },
    closeBtnText: {
      fontSize: 16,
      color: theme.blue,
      fontWeight: "600",
    },
    clearAllBtn: {
      alignSelf: "flex-end",
      margin: 12,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 8,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.red,
    },
    clearAllText: {
      color: theme.red,
      fontWeight: "600",
      fontSize: 13,
    },
    list: {
      padding: 12,
    },
    entry: {
      backgroundColor: theme.surface,
      borderRadius: 14,
      padding: 14,
      marginBottom: 10,
      borderWidth: 1,
      borderColor: theme.border,
    },
    entryHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 6,
    },
    entryDate: {
      fontSize: 13,
      fontWeight: "600",
      color: theme.textPrimary,
    },
    entryParams: {
      fontSize: 12,
      color: theme.textMuted,
    },
    entryNumbers: {
      fontSize: 13,
      color: theme.textSecondary,
      marginBottom: 10,
      lineHeight: 20,
    },
    entryActions: {
      flexDirection: "row",
      gap: 10,
    },
    btn: {
      flex: 1,
      paddingVertical: 8,
      borderRadius: 8,
      alignItems: "center",
    },
    btnRestore: {
      backgroundColor: theme.blueDark,
    },
    btnRestoreText: {
      color: "#fff",
      fontWeight: "700",
      fontSize: 13,
    },
    btnRemove: {
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.red,
    },
    btnRemoveText: {
      color: theme.red,
      fontWeight: "600",
      fontSize: 13,
    },
    emptyContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      padding: 40,
    },
    emptyText: {
      fontSize: 16,
      fontWeight: "600",
      color: theme.textPrimary,
      marginBottom: 8,
      textAlign: "center",
    },
    emptySubText: {
      fontSize: 13,
      color: theme.textMuted,
      textAlign: "center",
    },
  });
