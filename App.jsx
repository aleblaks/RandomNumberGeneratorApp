// ─────────────────────────────────────────────
// App.jsx
// Entry point dell'app.
// ThemeProvider va qui, al livello più alto, così tutti i componenti
// figli possono accedere al tema con useTheme() senza passare props.
// ─────────────────────────────────────────────

import { ThemeProvider } from "./src/ThemeContext";
import RandomNumber from "./src/components/RandomNumber";

export default function App() {
  return (
    <ThemeProvider>
      <RandomNumber />
    </ThemeProvider>
  );
}
