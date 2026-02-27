// ─────────────────────────────────────────────
// HistoryModal.jsx
// Modale che mostra lo storico delle estrazioni passate.
//
// Ogni voce mostra: nome (opzionale), data, parametri, anteprima numeri.
// L'utente può: rinominare, ripristinare, eliminare ogni voce,
// oppure cancellare tutto lo storico in una volta.
//
// In cima alla lista compare il FrequencyChart (se ci sono almeno 2 estrazioni).
// ─────────────────────────────────────────────

import { memo, useState } from "react";
import {
  Modal,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../ThemeContext";
import FrequencyChart from "./FrequencyChart";


// ─── Funzione di utilità: formatSize ──────────
/**
 * Calcola il peso in memoria dello storico serializzato come JSON.
 * Utile per dare all'utente un'idea di quanto spazio occupa sullo storage.
 *
 * Come funziona:
 *   JSON.stringify(history) → converte l'array in stringa
 *   new TextEncoder().encode(...) → converte la stringa in bytes (Uint8Array)
 *   .length → conta i byte
 *
 * Nota: per testo ASCII (che è il nostro caso, numeri e date) ogni carattere = 1 byte.
 */
function formatSize(history) {
  const bytes = new TextEncoder().encode(JSON.stringify(history)).length;
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// ─── Funzione di utilità: formatDate ──────────
/**
 * Converte una data ISO (es. "2024-03-15T10:30:00.000Z")
 * in formato leggibile (es. "15 mar 2024, 10:30").
 *
 * toLocaleString con le opzioni specificate formatta la data
 * secondo la locale italiana ("it-IT").
 */
function formatDate(isoString) {
  const date = new Date(isoString);
  return date.toLocaleString("it-IT", {
    day: "2-digit",
    month: "short",  // "short" = abbreviazione del mese ("mar", "apr"...)
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}


// ─── Componente ───────────────────────────────
// Props:
//   visible   → booleano — controlla se il modale è aperto o chiuso
//   history   → array delle estrazioni passate
//   onClose   → callback per chiudere il modale
//   onRestore → callback per ripristinare un'estrazione (riceve l'intero item)
//   onRemove  → callback per eliminare una voce (riceve l'id)
//   onRename  → callback per rinominare una voce (riceve id e nuovo nome)
//   onClearAll → callback per cancellare tutto lo storico

const HistoryModal = memo(({
  visible,
  history,
  onClose,
  onRestore,
  onRemove,
  onClearAll,
  onRename,
}) => {
  const { theme } = useTheme();
  const styles = makeStyles(theme);

  // editingId: tiene traccia di quale voce è in modalità "modifica nome".
  // null = nessuna voce in modifica.
  // Quando l'utente tocca il nome di una voce, editingId viene impostato all'id di quella voce,
  // e il testo statico viene sostituito da un TextInput.
  const [editingId, setEditingId] = useState(null);

  // editingName: il testo corrente nell'input durante la modifica.
  // Separato da editingId perché il nome può essere modificato carattere per carattere
  // senza dover re-impostare editingId.
  const [editingName, setEditingName] = useState("");

  /**
   * Conferma la rinomina: chiama onRename con id e nome trimm-ato (senza spazi iniziali/finali),
   * poi esce dalla modalità edit resettando editingId.
   */
  const confirmRename = (id) => {
    onRename(id, editingName.trim()); // .trim() rimuove spazi in eccesso
    setEditingId(null);               // chiude la modalità edit
  };


  // ─── renderEntry: render di ogni voce dello storico ───
  // Funzione chiamata da FlatList per ogni elemento dell'array history.
  const renderEntry = ({ item }) => {
    const isEditing = editingId === item.id; // questa voce è in modalità edit?

    return (
      <View style={styles.entry}>

        {/* ── Nome della voce ──
            Se isEditing: mostra un TextInput per modificare il nome.
            Altrimenti: mostra il nome come testo toccabile. */}
        {isEditing ? (
          <View style={styles.nameEditRow}>
            <TextInput
              style={styles.nameInput}
              value={editingName}
              onChangeText={setEditingName}
              placeholder="Nome estrazione..."
              placeholderTextColor={theme.textMuted}
              autoFocus        // apre automaticamente la tastiera quando compare
              returnKeyType="done"    // il tasto invio si chiama "Fine" sulla tastiera
              onSubmitEditing={() => confirmRename(item.id)} // conferma premendo invio
            />
            <TouchableOpacity
              style={styles.nameConfirmBtn}
              onPress={() => confirmRename(item.id)}
            >
              <Text style={styles.nameConfirmText}>OK</Text>
            </TouchableOpacity>
          </View>
        ) : (
          // Toccare il nome apre la modalità edit:
          // imposta editingId all'id di questa voce e pre-popola editingName
          // col nome corrente (o stringa vuota se non ha nome).
          <TouchableOpacity
            onPress={() => {
              setEditingId(item.id);
              setEditingName(item.name || ""); // || "" evita undefined nell'input
            }}
          >
            {/* Stile diverso se il nome è presente o è solo il placeholder */}
            <Text style={item.name ? styles.entryName : styles.entryNamePlaceholder}>
              {item.name || "Tocca per aggiungere un nome…"}
            </Text>
          </TouchableOpacity>
        )}

        {/* ── Intestazione: data e parametri ── */}
        <View style={styles.entryHeader}>
          <Text style={styles.entryDate}>{formatDate(item.date)}</Text>
          <Text style={styles.entryParams}>
            {item.numeriRichiesti} numeri · range {item.range}
          </Text>
        </View>

        {/* ── Anteprima numeri ──
            Mostra al massimo 10 numeri per non occupare troppo spazio.
            Se ce ne sono più di 10, aggiunge "…" alla fine. */}
        <Text style={styles.entryNumbers} numberOfLines={2}>
          {item.numeri
            .map((n) => n.number)  // estrae solo il numero da ogni oggetto { number, index }
            .slice(0, 10)          // prende i primi 10
            .join(", ")}           // li unisce con virgola: "3, 7, 12, ..."
          {item.numeri.length > 10 ? "…" : ""}
        </Text>

        {/* ── Azioni sulla voce ── */}
        <View style={styles.entryActions}>
          {/* Ripristina: ricarica questa estrazione come estrazione corrente */}
          <TouchableOpacity
            style={[styles.btn, styles.btnRestore]}
            onPress={() => onRestore(item)} // passa l'intero item (serve i numeri, range, ecc.)
          >
            <Text style={styles.btnRestoreText}>Ripristina</Text>
          </TouchableOpacity>

          {/* Elimina: rimuove questa voce dallo storico */}
          <TouchableOpacity
            style={[styles.btn, styles.btnRemove]}
            onPress={() => onRemove(item.id)} // basta l'id per identificarla
          >
            <Text style={styles.btnRemoveText}>Elimina</Text>
          </TouchableOpacity>
        </View>

      </View>
    );
  };


  return (
    // Modal: componente React Native che mostra una vista sopra tutto il resto.
    // animationType="slide" → il modale sale dal basso (stile pannello nativo iOS/Android).
    // presentationStyle="pageSheet" → su iOS usa lo stile "foglio" con bordi arrotondati.
    // onRequestClose → chiamata quando l'utente preme "indietro" su Android.
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.container}>

        {/* ── Intestazione del modale ── */}
        <View style={styles.modalHeader}>
          <View style={styles.titleRow}>
            <Text style={styles.modalTitle}>Storico estrazioni</Text>
            {/* Dimensione in memoria: visibile solo se c'è almeno una voce */}
            {history.length > 0 && (
              <Text style={styles.memorySize}>({formatSize(history)})</Text>
            )}
          </View>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeBtnText}>Chiudi</Text>
          </TouchableOpacity>
        </View>

        {/* ── Bottone "Cancella tutto" ──
            Visibile solo se c'è almeno una voce.
            alignSelf:"flex-end" lo spinge a destra. */}
        {history.length > 0 && (
          <TouchableOpacity style={styles.clearAllBtn} onPress={onClearAll}>
            <Text style={styles.clearAllText}>Cancella tutto lo storico</Text>
          </TouchableOpacity>
        )}

        {/* ── Lista o messaggio vuoto ── */}
        {history.length === 0 ? (
          // Se non ci sono voci, mostra un messaggio al centro della schermata
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Nessuna estrazione nello storico.</Text>
            <Text style={styles.emptySubText}>
              Le prossime estrazioni appariranno qui.
            </Text>
          </View>
        ) : (
          // FlatList: renderizza solo le voci visibili sullo schermo (virtualizzazione).
          // Molto più efficiente di una ScrollView per liste lunghe.
          <FlatList
            data={history}
            keyExtractor={(item) => item.id} // id univoco di ogni voce (timestamp)
            renderItem={renderEntry}
            // ListHeaderComponent: renderizzato SOPRA tutti gli elementi della lista,
            // ma DENTRO la ScrollView (scorre insieme alla lista).
            // Qui mostriamo il FrequencyChart prima delle voci dello storico.
            ListHeaderComponent={<FrequencyChart history={history} />}
            contentContainerStyle={styles.list} // padding attorno alla lista
          />
        )}

      </SafeAreaView>
    </Modal>
  );
});

export default HistoryModal;


// ─── Stili ────────────────────────────────────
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
      alignItems: "baseline", // allinea testi di dimensioni diverse sulla stessa linea base
      gap: 6,
    },
    modalTitle: {
      fontSize: 20,
      fontWeight: "700",
      color: theme.textPrimary,
    },
    memorySize: {
      fontSize: 12,
      color: theme.textMuted,
    },
    closeBtn: {
      padding: 8, // area toccabile più grande del solo testo
    },
    closeBtnText: {
      fontSize: 16,
      color: theme.blue,
      fontWeight: "600",
    },
    clearAllBtn: {
      alignSelf: "flex-end", // si posiziona a destra nel suo contenitore
      margin: 12,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 8,
      backgroundColor: theme.surface,
      borderWidth: 1,
      borderColor: theme.red, // bordo rosso per indicare azione distruttiva
    },
    clearAllText: {
      color: theme.red,
      fontWeight: "600",
      fontSize: 13,
    },
    list: {
      padding: 12,
    },

    // Card di ogni voce storico
    entry: {
      backgroundColor: theme.surface,
      borderRadius: 14,
      padding: 14,
      marginBottom: 10,
      borderWidth: 1,
      borderColor: theme.border,
    },

    // Riga input per la modifica del nome
    nameEditRow: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 8,
      gap: 8,
    },
    nameInput: {
      flex: 1,
      fontSize: 14,
      fontWeight: "600",
      color: theme.textPrimary,
      borderBottomWidth: 1,     // solo il bordo inferiore — stile "underline input"
      borderBottomColor: theme.blue,
      paddingVertical: 4,
    },
    nameConfirmBtn: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      backgroundColor: theme.blue,
      borderRadius: 8,
    },
    nameConfirmText: {
      color: "#fff",
      fontWeight: "700",
      fontSize: 13,
    },

    entryName: {
      fontSize: 14,
      fontWeight: "700",
      color: theme.blue, // nome in blu quando presente
      marginBottom: 6,
    },
    entryNamePlaceholder: {
      fontSize: 13,
      color: theme.textMuted,
      fontStyle: "italic", // corsivo per il placeholder
      marginBottom: 6,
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

    // Riga azioni (Ripristina | Elimina)
    entryActions: {
      flexDirection: "row",
      gap: 10,
    },
    btn: {
      flex: 1,            // i due bottoni si dividono equamente lo spazio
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
      borderColor: theme.red, // bordo rosso, sfondo neutro — meno "aggressivo" di un pieno rosso
    },
    btnRemoveText: {
      color: theme.red,
      fontWeight: "600",
      fontSize: 13,
    },

    // Stato vuoto (nessuna voce nello storico)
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
