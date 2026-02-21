// ─────────────────────────────────────────────
// BottomBar.jsx
// Barra sempre visibile con contatori "rimanenti" e "fatti".
//
// Quando un numero cambia, il vecchio scorre verso l'alto o il basso
// mentre il nuovo entra dal lato opposto — come una slot machine.
// La direzione dipende da se il numero è aumentato o diminuito.
// ─────────────────────────────────────────────

import { memo, useEffect, useRef, useState } from "react";
import { Animated, View, Text, StyleSheet } from "react-native";
import { useTheme } from "../ThemeContext";

const DURATION = 130; // ms dell'animazione
const TRAVEL = 10; // pixel di spostamento verticale

// Hook che anima il numero con uno scorrimento direzionale.
// Se il valore aumenta → esce verso l'alto, entra dal basso.
// Se il valore diminuisce → esce verso il basso, entra dall'alto.
function useScrollingValue(value) {
  const opacity = useRef(new Animated.Value(1)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const [displayed, setDisplayed] = useState(value);
  const prevValue = useRef(value);

  useEffect(() => {
    if (value === prevValue.current) return;

    // Se il numero aumenta, il vecchio esce verso l'alto (-TRAVEL)
    // e il nuovo entra dal basso (+TRAVEL). Viceversa se diminuisce.
    const isIncreasing = value > prevValue.current;
    const exitTo = isIncreasing ? -TRAVEL : TRAVEL;
    const enterFrom = isIncreasing ? TRAVEL : -TRAVEL;

    prevValue.current = value;

    // Fase 1: anima il vecchio numero fuori (fade-out + scorrimento)
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 0,
        duration: DURATION,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: exitTo,
        duration: DURATION,
        useNativeDriver: true,
      }),
    ]).start(() => {
      // Aggiorna il valore e riposiziona istantaneamente dall'altro lato
      setDisplayed(value);
      translateY.setValue(enterFrom);

      // Fase 2: anima il nuovo numero dentro (fade-in + scorrimento a 0)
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
  }, [value]);

  return { opacity, translateY, displayed };
}

const BottomBar = memo(({ done, total }) => {
  const { theme } = useTheme();
  const styles = makeStyles(theme);

  const remaining = total - done;
  const remainingAnim = useScrollingValue(remaining);
  const doneAnim = useScrollingValue(done);

  return (
    <View style={styles.wrapper}>
      <View style={styles.container}>
        {/* Stat: numero + label affiancati */}
        <View style={styles.stat}>
          <View style={styles.numberClip}>
            <Animated.Text
              style={[
                styles.value,
                remainingAnim.displayed > 0 && styles.valueRemaining,
                {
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

        <View style={styles.divider} />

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

const makeStyles = (theme) =>
  StyleSheet.create({
    // Wrapper trasparente: centra la pillola, non blocca lo sfondo
    wrapper: {
      position: "absolute",
      bottom: 16,
      left: 0,
      right: 0,
      alignItems: "center",
      pointerEvents: "box-none",
    },
    // La pillola vera e propria: larghezza automatica, bordi arrotondati
    container: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.surface,
      paddingVertical: 12,
      paddingHorizontal: 28,
      borderRadius: 999,
      gap: 20,
      borderWidth: 1,
      borderColor: theme.border,
      shadowColor: theme.shadowColor,
      shadowOpacity: 0.15,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 4 },
      elevation: 10,
    },
    // Stat: numero e label affiancati orizzontalmente
    stat: {
      flexDirection: "row",
      alignItems: "baseline",
      gap: 6,
    },
    // Contenitore con overflow:hidden che "taglia" il numero
    // mentre scorre fuori o entra dentro
    numberClip: {
      height: 28,
      justifyContent: "center",
      overflow: "hidden",
    },
    value: {
      fontSize: 20,
      fontWeight: "700",
      color: theme.blue,
    },
    valueDone: {
      fontSize: 20,
      fontWeight: "700",
      color: theme.green,
    },
    valueRemaining: {
      color: theme.textPrimary,
    },
    label: {
      fontSize: 12,
      fontWeight: "500",
      color: theme.textMuted,
      textTransform: "uppercase",
      letterSpacing: 0.5,
    },
    divider: {
      width: 1,
      height: 26,
      backgroundColor: theme.border,
    },
  });
