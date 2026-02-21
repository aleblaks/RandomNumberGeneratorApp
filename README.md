# Random Number Generator — React Native

## Setup

```bash
npx create-expo-app RandomNumberApp
cd RandomNumberApp
npx expo install @react-native-async-storage/async-storage
```

Poi sostituisci i file con quelli del progetto:

```
App.jsx
src/
  components/
    RandomNumber.jsx
    ListResult.jsx
  utils/
    shuffleArray.js
    storage.js
```

## Avvio

```bash
npx expo start
```

---

## Funzionalità

- Estrazione con campionamento stratificato (uno per fascia)
- Selezione multipla tramite swipe (su/giù)
  - Swipe su non-selezionati → aggiunge
  - Swipe su selezionati → rimuove
  - Tornare indietro col dito funziona correttamente
- Ordina risultati in ordine crescente
- Porta i selezionati in fondo alla lista
- **Persistenza**: l'ultimo risultato viene salvato e ripristinato alla riapertura
- **Cancella**: bottone dedicato con conferma (Alert)
- **Genera**: sovrascrive automaticamente il risultato precedente

## Note

- `AsyncStorage` richiede `@react-native-async-storage/async-storage`
- `scrollEnabled={false}` sulla FlatList è necessario per non interferire col PanResponder dello swipe
- `itemHeight: 52` in ListResult deve corrispondere all'altezza dell'item nello StyleSheet
