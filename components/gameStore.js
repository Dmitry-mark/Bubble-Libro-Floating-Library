// components/gameStore.js
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = "@bubblelibro/game-store/v2"; // повысил версию ключа, чтобы безопасно мигрировать

const GameStoreContext = createContext(null);

export function GameStoreProvider({ children }) {
  const [loaded, setLoaded] = useState(false);

  // денежка, редкие, общий счётчик (опционально), коллекция
  const [coins, setCoins] = useState(0);
  const [books, setBooks] = useState(0);          // если нужен общий счётчик
  const [rareBooks, setRareBooks] = useState(0);  // Bubble World
  const [collection, setCollection] = useState([]); // массив строк (названия книг)

  // загрузка
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(KEY);
        if (raw) {
          const data = JSON.parse(raw);
          if (typeof data.coins === "number") setCoins(data.coins);
          if (typeof data.books === "number") setBooks(data.books);
          if (typeof data.rareBooks === "number") setRareBooks(data.rareBooks);
          if (Array.isArray(data.collection)) setCollection(data.collection);
        }
      } catch (e) {
        console.warn("Store load error:", e);
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  // сохранение
  useEffect(() => {
    if (!loaded) return;
    const save = async () => {
      try {
        const data = JSON.stringify({ coins, books, rareBooks, collection });
        await AsyncStorage.setItem(KEY, data);
      } catch (e) {
        console.warn("Store save error:", e);
      }
    };
    save();
  }, [loaded, coins, books, rareBooks, collection]);

  // API
  const api = useMemo(
    () => ({
      loaded,
      // state
      coins,
      books,
      rareBooks,
      collection, // массив названий

      // money
      addCoins: (n = 1) => setCoins((v) => v + n),

      // counters
      addBook: (n = 1) => setBooks((v) => v + n),
      addRareBook: (n = 1) => setRareBooks((v) => v + n),

      // collection ops
      addToCollection: (name) =>
        setCollection((arr) => [...arr, String(name)]),
      removeFromCollection: (index) =>
        setCollection((arr) => arr.filter((_, i) => i !== index)),
      clearCollection: () => setCollection([]),

      // full reset
      resetAll: async () => {
        setCoins(0);
        setBooks(0);
        setRareBooks(0);
        setCollection([]);
        try {
          await AsyncStorage.removeItem(KEY);
        } catch {}
      },
    }),
    [loaded, coins, books, rareBooks, collection]
  );

  return (
    <GameStoreContext.Provider value={api}>
      {children}
    </GameStoreContext.Provider>
  );
}

export function useGameStore() {
  const ctx = useContext(GameStoreContext);
  if (!ctx) throw new Error("useGameStore must be used within GameStoreProvider");
  return ctx;
}
