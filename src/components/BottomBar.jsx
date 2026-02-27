// ─────────────────────────────────────────────
// BottomBar.jsx
// Barra "pillola" flottante sempre visibile che mostra:
//   - quanti numeri sono ancora da fare (rimanenti)
//   - quanti numeri sono già stati fatti
//
// Quando un contatore cambia, il vecchio numero scorre fuori
// mentre il nuovo entra — come i display a cifre di un vecchio orologio.
// La direzione dipende dal verso del cambiamento:
//   numero aumenta → il vecchio esce verso l'alto, il nuovo entra dal basso
//   numero diminuisce → il vecchio esce verso il basso, il nuovo entra dall'alto
// ─────────────────────────────────────────────

import { memo, useEffect, useRef, useState } from "react";
// useRef: crea un riferimento che persiste tra i render senza causarne di nuovi.
//         Usato qui per: i valori Animated, e per ricordare il valore precedente.
// useState: stato locale che, quando cambia, causa un re-render.
// useEffect: esegue codice come "effetto collaterale" quando cambiano le dipendenze.

import { Animated, View, Text, StyleSheet } from "react-native";
// Animated: API di React Native per animazioni performanti.
//           Con useNativeDriver:true, le animazioni girano sul thread nativo (più fluido).

import { useTheme } from "../ThemeContext";

const DURATION = 130; // durata di ogni fase dell'animazione in millisecondi
const TRAVEL = 10;    // quanti pixel percorre il numero durante lo scorrimento


// ═══════════════════════════════════════════════
// HOOK: useScrollingValue
// Anima un numero con effetto "slot machine" quando cambia.
// Riceve il nuovo valore e gestisce internamente l'animazione.
// Restituisce: opacity, translateY (valori Animated), e displayed (valore da mostrare).
// ═══════════════════════════════════════════════

function useScrollingValue(value) {
  // opacity: controlla la trasparenza del testo (0 = invisibile, 1 = visibile).
  //          useRef perché il valore Animated non deve causare re-render da solo.
  const opacity = useRef(new Animated.Value(1)).current;

  // translateY: spostamento verticale del testo in pixel.
  //             0 = posizione normale, -10 = spostato di 10px verso l'alto.
  const translateY = useRef(new Animated.Value(0)).current;

  // displayed: il numero visivamente mostrato nel componente.
  //            Viene aggiornato SOLO dopo che il vecchio numero è uscito dallo schermo
  //            (al centro dell'animazione), non immediatamente.
  const [displayed, setDisplayed] = useState(value);

  // prevValue: ricorda il valore precedente per confrontarlo con il nuovo.
  //            useRef perché non vogliamo che il suo aggiornamento causi un re-render.
  const prevValue = useRef(value);

  useEffect(() => {
    // Se il valore non è cambiato, non fare nulla.
    if (value === prevValue.current) return;

    // Determina la direzione dello scorrimento:
    const isIncreasing = value > prevValue.current;

    // exitTo: dove va il vecchio numero (verso l'alto se aumenta, verso il basso se diminuisce)
    const exitTo = isIncreasing ? -TRAVEL : TRAVEL;

    // enterFrom: da dove appare il nuovo numero (dal basso se aumenta, dall'alto se diminuisce)
    const enterFrom = isIncreasing ? TRAVEL : -TRAVEL;

    prevValue.current = value; // aggiorna il riferimento al valore precedente

    // ─── FASE 1: uscita del vecchio numero ────
    // Animated.parallel esegue due animazioni contemporaneamente:
    //   1. Fade out: opacity da 1 → 0
    //   2. Slide out: translateY da 0 → exitTo
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 0,           // valore finale dell'animazione
        duration: DURATION,
        useNativeDriver: true, // gira sul thread nativo → più performante
      }),
      Animated.timing(translateY, {
        toValue: exitTo,
        duration: DURATION,
        useNativeDriver: true,
      }),
    ]).start(() => {
      // Callback eseguita al termine della fase 1 (il vecchio numero è uscito).

      // Aggiorna il testo mostrato con il nuovo valore.
      setDisplayed(value);

      // Sposta istantaneamente (senza animazione) la posizione dall'altro lato,
      // pronto per entrare. .setValue() non anima, cambia il valore direttamente.
      translateY.setValue(enterFrom);

      // ─── FASE 2: entrata del nuovo numero ────
      // Animated.parallel fa entrare il nuovo numero:
      //   1. Fade in: opacity da 0 → 1
      //   2. Slide in: translateY da enterFrom → 0 (posizione normale)
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: DURATION,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 0,
          duration: DURATION,
          useNativeDriver: true,
        }),
      ]).start();
    });
  }, [value]); // l'effetto si attiva ogni volta che "value" cambia

  // Restituiamo i valori Animated e il valore da mostrare.
  // opacity e translateY vengono usati direttamente in Animated.Text come stile.
  return { opacity, translateY, displayed };
}


// ═══════════════════════════════════════════════
// COMPONENTE: BottomBar
// Props:
//   done  → numero di elementi "fatti"
//   total → numero totale di elementi
// ═══════════════════════════════════════════════

const BottomBar = memo(({ done, total }) => {
  const { theme } = useTheme();
  const styles = makeStyles(theme);

  // Calcola i rimanenti e crea le due istanze dell'hook animato.
  // Ogni contatore (rimanenti e fatti) ha la sua animazione indipendente.
  const remaining = total - done;
  const remainingAnim = useScrollingValue(remaining);
  const doneAnim = useScrollingValue(done);

  return (
    // wrapper: contenitore trasparente che posiziona la pillola in basso al centro.
    // pointerEvents:"box-none" fa sì che i tocchi passino attraverso il wrapper
    // ma NON attraverso la pillola (container) → la pillola è toccabile, lo sfondo no.
    <View style={styles.wrapper}>
      <View style={styles.container}>

        {/* Stat "rimanenti" */}
        <View style={styles.stat}>
          {/* numberClip: contenitore con overflow:hidden che "taglia" il numero
              mentre esce o entra, così non si vede oltre i bordi della pillola */}
          <View style={styles.numberClip}>
            <Animated.Text
              style={[
                styles.value,
                // Se ci sono rimanenti, usa il colore primario (non verde)
                remainingAnim.displayed > 0 && styles.valueRemaining,
                {
                  // Applica i valori animati come stile inline
                  opacity: remainingAnim.opacity,
                  transform: [{ translateY: remainingAnim.translateY }],
                },
              ]}
            >
              {remainingAnim.displayed}
            </Animated.Text>
          </View>
          <Text style={styles.label}>rimanenti</Text>
        </View>

        {/* Divisore verticale tra i due contatori */}
        <View style={styles.divider} />

        {/* Stat "fatti" */}
        <View style={styles.stat}>
          <View style={styles.numberClip}>
            <Animated.Text
              style={[
                styles.valueDone,
                {
                  opacity: doneAnim.opacity,
                  transform: [{ translateY: doneAnim.translateY }],
                },
              ]}
            >
              {doneAnim.displayed}
            </Animated.Text>
          </View>
          <Text style={styles.label}>fatti</Text>
        </View>

      </View>
    </View>
  );
});

export default BottomBar;


// ─── Stili ────────────────────────────────────
const makeStyles = (theme) =>
  StyleSheet.create({
    // Wrapper: posizionamento assoluto in basso, a tutta larghezza.
    // Non blocca i tocchi sullo sfondo grazie a pointerEvents:"box-none".
    wrapper: {
      position: "absolute",
      bottom: 16,
      left: 0,
      right: 0,
      alignItems: "center",    // centra orizzontalmente la pillola
      pointerEvents: "box-none",
    },

    // La pillola: larghezza automatica (si adatta al contenuto), bordi molto arrotondati.
    container: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.surface,
      paddingVertical: 12,
      paddingHorizontal: 28,
      borderRadius: 999,       // valore altissimo → forma pillola perfetta
      gap: 20,                 // spazio tra i due stat
      borderWidth: 1,
      borderColor: theme.border,
      shadowColor: theme.shadowColor,
      shadowOpacity: 0.15,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 4 },
      elevation: 10,           // ombra su Android (valore alto = ombra pronunciata)
    },

    // Ogni stat: numero e label affiancati
    stat: {
      flexDirection: "row",
      alignItems: "baseline", // allinea i testi di dimensioni diverse sulla stessa linea base
      gap: 6,
    },

    // Il "clip" che nasconde il numero quando scorre fuori dal bordo
    numberClip: {
      height: 28,
      justifyContent: "center",
      overflow: "hidden",      // nasconde ciò che esce dai bordi di questo View
    },

    // Numero "rimanenti" — di default blu, poi sovrascritta con valueRemaining
    value: {
      fontSize: 20,
      fontWeight: "700",
      color: theme.blue,
    },

    // Numero "fatti" — verde
    valueDone: {
      fontSize: 20,
      fontWeight: "700",
      color: theme.green,
    },

    // Sovrascrive il colore blu con textPrimary quando ci sono rimanenti
    valueRemaining: {
      color: theme.textPrimary,
    },

    label: {
      fontSize: 12,
      fontWeight: "500",
      color: theme.textMuted,
      textTransform: "uppercase", // "rimanenti" → "RIMANENTI"
      letterSpacing: 0.5,
    },

    divider: {
      width: 1,
      height: 26,
      backgroundColor: theme.border,
    },
  });
