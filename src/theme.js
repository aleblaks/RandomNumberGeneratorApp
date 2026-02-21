// ─────────────────────────────────────────────
// theme.js
// Palette centralizzata dell'app.
// Aggiungere colori QUI e non hardcodarli nei componenti,
// così basta toccare questo file per cambiare l'intera UI.
// ─────────────────────────────────────────────

export const lightTheme = {
  // Sfondi
  background: "#f5f6f8", // sfondo principale dell'app
  surface: "#ffffff", // card, input, box
  surfaceAlt: "#eef6f1", // card "fatto" (verde chiarissimo)

  // Testo
  textPrimary: "#1c1c1e", // testo principale
  textSecondary: "#555555", // label, descrizioni
  textMuted: "#9aa0a6", // testo grigio chiaro (es. "rimanenti")

  // Accenti
  blue: "#0082ff", // colore contatore rimanenti / bottone genera
  blueDark: "#1a6bbf", // bottone "Genera"
  green: "#3eca21", // contatore "fatti"
  greenText: "#6aa67c", // testo numero fatto
  greenDark: "#2e7d4f", // checkmark
  red: "#e53935", // bottone "Cancella"

  // Bordi / divisori
  border: "#e8e8e8",
  borderInput: "#cccccc",

  // Ombra (iOS)
  shadowColor: "#000000",
};

export const darkTheme = {
  background: "#0f0f12",
  surface: "#1c1c22",
  surfaceAlt: "#1a2e22",

  textPrimary: "#f0f0f3",
  textSecondary: "#a0a0aa",
  textMuted: "#6b6b75",

  blue: "#3d9eff",
  blueDark: "#2979cc",
  green: "#4cd964",
  greenText: "#5db87a",
  greenDark: "#3a9e60",
  red: "#ff453a",

  border: "#2c2c35",
  borderInput: "#3a3a45",

  shadowColor: "#000000",
};
