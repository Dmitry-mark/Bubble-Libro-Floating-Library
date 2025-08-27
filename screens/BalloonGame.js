// GameScreen.jsx
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  View, Text, StyleSheet, Image, TouchableOpacity, SafeAreaView, StatusBar,
  Dimensions, Animated, Modal, Pressable, Easing, FlatList,
} from "react-native";
import { useGameStore } from "../components/gameStore";

// фон-полоски
const stripesTop = require("../assets/fon1.png");
const stripesBottom = require("../assets/fon2.png");
// логотип и HUD
const logo = require("../assets/logo.png");
const coinIcon = require("../assets/coin.png");
const bubbleWorldIcon = require("../assets/Group 85.png");

// пузырьки (спрайты)
const bubbleRed = require("../assets/Group 74.png");
const bubbleBlue = require("../assets/Group 75.png");
const bubbleYellow = require("../assets/Group 80.png");
const bubbleWorld = require("../assets/Group 85.png"); // редкий пузырь

const { width: W } = Dimensions.get("window");
const PAD = 8;

/** ===== Цены, размеры, имена ===== */
const PRICES = {
  RARE: 100,
  RED: Math.round(100 * 0.6),
  YELLOW: 20,
  BLUE: 10,
};

// Статические require для обложек
const COVER_BY_NAME = {
  Astronomy: require("../assets/astronomy.png"),
  "The fisherman and the fish": require("../assets/The fisherman and the fish.png"),
  Hypnosis: require("../assets/hypnosis.png"),
  "Bubble World": require("../assets/book.png"),
};

const BUBBLE_TYPES = {
  blue:   { name: "Astronomy",                  sprite: bubbleBlue,   size: 118, price: PRICES.BLUE,   rare: false, weight: 6 },
  yellow: { name: "The fisherman and the fish", sprite: bubbleYellow, size: 86,  price: PRICES.YELLOW, rare: false, weight: 3 },
  red:    { name: "Hypnosis",                   sprite: bubbleRed,    size: 56,  price: PRICES.RED,    rare: false, weight: 2 },
  rare:   { name: "Bubble World",               sprite: bubbleWorld,  size: 72,  price: PRICES.RARE,   rare: true,  weight: 1 },
};

function weightedPick() {
  const pool = Object.values(BUBBLE_TYPES);
  const total = pool.reduce((s, t) => s + t.weight, 0);
  let r = Math.random() * total;
  for (const t of pool) { r -= t.weight; if (r <= 0) return t; }
  return pool[0];
}

/* ===== Один пузырь ===== */
function Bubble({ id, config, area, onPress }) {
  const size = config.size;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const randWithin = (max) => Math.random() * max;

  const startX = useMemo(() => (!area.w ? 0 : clamp(randWithin(area.w - size), PAD, area.w - size - PAD)), [area.w, size]);
  const startY = useMemo(() => (!area.h ? 0 : clamp(randWithin(area.h - size), PAD, area.h - size - PAD)), [area.h, size]);

  const animX = useRef(new Animated.Value(startX)).current;
  const animY = useRef(new Animated.Value(startY)).current;

  useEffect(() => {
    if (!area.w || !area.h) return;
    let isMounted = true;

    const hop = () => {
      if (!isMounted) return;
      const nx = clamp(randWithin(area.w - size) + (Math.random() - 0.5) * 30, PAD, area.w - size - PAD);
      const ny = clamp(randWithin(area.h - size) + (Math.random() - 0.5) * 30, PAD, area.h - size - PAD);
      const duration = 2200 + Math.random() * 2600;

      Animated.parallel([
        Animated.timing(animX, { toValue: nx, duration, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(animY, { toValue: ny, duration, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ]).start(({ finished }) => finished && hop());
    };

    animX.setValue(startX);
    animY.setValue(startY);
    hop();

    return () => { isMounted = false; animX.stopAnimation(); animY.stopAnimation(); };
  }, [area.w, area.h, size, startX, startY, animX, animY]);

  const onTap = useCallback(() => onPress?.(id), [id, onPress]);

  return (
    <Animated.View
      style={[styles.bubble, { width: size, height: size, transform: [{ translateX: animX }, { translateY: animY }] }]}
    >
      <Pressable onPress={onTap} style={{ flex: 1 }}>
        <Image source={config.sprite} style={{ width: "100%", height: "100%" }} resizeMode="contain" />
      </Pressable>
    </Animated.View>
  );
}

/* ===== Экран игры ===== */
export default function GameScreen({ navigation }) {
  // === Хранилище ===
  const {
    coins, rareBooks, addCoins, addRareBook, addBook,
    collection, addToCollection,
  } = useGameStore();

  // Локальные состояния
  const [arena, setArena] = useState({ x: 0, y: 0, w: 0, h: 0 });
  const [bubbles, setBubbles] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [choiceOpen, setChoiceOpen] = useState(false);
  const [collectionOpen, setCollectionOpen] = useState(false);

  // Спавн пузырей
  useEffect(() => {
    const arr = Array.from({ length: 19 }).map((_, i) => ({ id: String(i + 1), config: weightedPick() }));
    arr.push({ id: "rare-1", config: BUBBLE_TYPES.rare });
    setBubbles(arr.sort(() => Math.random() - 0.5));
  }, []);

  const handleArenaLayout = (e) => {
    const { width, height } = e.nativeEvent.layout;
    setArena({ x: 0, y: 0, w: width, h: height });
  };

  const onBubblePress = useCallback((id) => { setActiveId(id); setChoiceOpen(true); }, []);
  const removeBubble = useCallback((id) => setBubbles((p) => p.filter((b) => b.id !== id)), []);
  const getActive = useCallback(() => bubbles.find((b) => b.id === activeId)?.config, [bubbles, activeId]);
  const activeCfg = getActive();

  // В коллекцию (персистентно)
  const onAddToCollection = useCallback(() => {
    const cfg = getActive();
    if (!cfg) return;

    if (cfg.rare) addRareBook?.(1);
    addBook?.(1); // общий счётчик, если используешь

    // сохраняем имя книги; обложку подставим по мапе при рендере
    addToCollection(cfg.name);

    removeBubble(activeId);
    setChoiceOpen(false);
    setActiveId(null);
  }, [activeId, getActive, addRareBook, addBook, addToCollection, removeBubble]);

  // Продать
  const onSell = useCallback(() => {
    const cfg = getActive();
    if (!cfg) return;
    addCoins(cfg.price);
    removeBubble(activeId);
    setChoiceOpen(false);
    setActiveId(null);
  }, [activeId, getActive, addCoins, removeBubble]);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />

      {/* Полоски-фон */}
      <Image source={stripesTop} style={styles.stripesTop} resizeMode="cover" pointerEvents="none" />
      <Image source={stripesBottom} style={styles.stripesBottom} resizeMode="cover" pointerEvents="none" />

      {/* Логотип */}
      <Image source={logo} style={styles.logo} resizeMode="contain" />

      {/* HUD: монеты + редкие Bubble World */}
      <View style={styles.hud}>
        <View style={styles.statItem}>
          <Image source={coinIcon} style={styles.hudIcon} />
          <Text style={styles.hudText}>{coins ?? 0}</Text>
        </View>
        <View style={styles.hudDivider} />
        <View style={styles.statItem}>
          <Image source={bubbleWorldIcon} style={[styles.hudIcon, { width: 40, height: 40 }]} />
          <Text style={styles.hudText}>{rareBooks ?? 0}</Text>
        </View>
      </View>

      {/* АРЕНА */}
      <View style={styles.arenaWrapper}>
        <View style={styles.arenaShadow} pointerEvents="none" />
        <View style={styles.arena} onLayout={handleArenaLayout}>
          {arena.w > 0 &&
            bubbles.map((b) => (
              <Bubble key={b.id} id={b.id} config={b.config} area={arena} onPress={onBubblePress} />
            ))}
        </View>
      </View>

      {/* НИЗ */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          activeOpacity={0.9}
          style={[styles.bottomBtn, styles.btnPrimaryShadow]}
          onPress={() => setCollectionOpen(true)}
        >
          <Text style={styles.bottomBtnText}>My Collection</Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.9}
          style={[styles.bottomBtnAlt, styles.btnSecondaryShadow]}
          onPress={() => navigation?.replace("StartScreen")}
        >
          <Text style={styles.bottomBtnText}>EXIT</Text>
        </TouchableOpacity>
      </View>

      {/* МОДАЛКА ПРОДАЖИ / КОЛЛЕКЦИИ ДЛЯ ОДНОЙ КНИГИ */}
      <Modal visible={choiceOpen} transparent animationType="fade" onRequestClose={() => setChoiceOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{activeCfg?.name ?? "Book"}</Text>
            <Text style={styles.modalSubtitle}>
              {activeCfg?.rare ? "You caught a rare book" : "You caught a default book"}
            </Text>

            <View style={styles.modalButtonsRow}>
              <TouchableOpacity style={[styles.modalBtn, styles.sell]} onPress={onSell}>
                <Text style={styles.modalBtnText}>SELL ({activeCfg?.price ?? 0}$)</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, styles.keep]} onPress={onAddToCollection}>
                <Text style={styles.modalBtnText}>Add to collection</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, styles.close]} onPress={() => setChoiceOpen(false)}>
                <Text style={styles.modalBtnText}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* МОДАЛКА КОЛЛЕКЦИИ (персистентная) */}
      <Modal visible={collectionOpen} transparent animationType="fade" onRequestClose={() => setCollectionOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.collectionCard}>
            <Text style={styles.collectionTitle}>My Book{"\n"}Collection</Text>
            <Text style={styles.collectionSubtitle}>
              This is where all your collected books are kept.
            </Text>

            <View style={styles.shelf}>
              <FlatList
                horizontal
                data={collection}
                keyExtractor={(name, idx) => `${name}-${idx}`}
                contentContainerStyle={{ paddingHorizontal: 14, paddingVertical: 10 }}
                ItemSeparatorComponent={() => <View style={{ width: 12 }} />}
                renderItem={({ item: name }) => {
                  const cover = COVER_BY_NAME[name] ?? COVER_BY_NAME["Astronomy"];
                  return (
                    <View style={styles.bookTile}>
                      <Image source={cover} style={styles.bookCover} />
                      <Text numberOfLines={1} style={styles.bookTitle}>{name}</Text>
                    </View>
                  );
                }}
                ListEmptyComponent={
                  <Text style={{ color: "#0d3f31", fontWeight: "700" }}>
                    No books yet — catch some!
                  </Text>
                }
              />
            </View>

            <TouchableOpacity style={[styles.collectionClose]} onPress={() => setCollectionOpen(false)}>
              <Text style={styles.collectionCloseText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#005032", alignItems: "center" },
  stripesTop: { position: "absolute", top: 0, left: 0, width: "100%", height: "34%" },
  stripesBottom: { position: "absolute", top: "17%", right: 0, width: "100%", height: "40%" },
  logo: { marginTop: 18, width: "84%", height: 92 },
  hud: {
    marginTop: 8, width: "90%", borderRadius: 16, paddingVertical: 10, paddingHorizontal: 16,
    backgroundColor: "#07A262", flexDirection: "row", alignItems: "center", justifyContent: "space-between",
  },
  statItem: { flexDirection: "row", alignItems: "center" },
  hudIcon: { width: 36, height: 36, marginRight: 8, resizeMode: "contain" },
  hudText: { color: "#fff", fontSize: 20, fontWeight: "800" },
  hudDivider: { width: 1, height: 28, backgroundColor: "rgba(255,255,255,0.25)" },
  arenaWrapper: { width: "90%", flex: 1, marginTop: 10, marginBottom: 76 },
  arenaShadow: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, borderRadius: 18, backgroundColor: "rgba(0,0,0,0.28)" },
  arena: { flex: 1, borderRadius: 18, backgroundColor: "#0a5a3b", overflow: "hidden", paddingHorizontal: PAD },
  bubble: { position: "absolute" },
  bottomBar: { position: "absolute", bottom: 16, width: "92%", flexDirection: "row", gap: 12 },
  bottomBtn: { flex: 1, backgroundColor: "#27B6FF", borderRadius: 12, paddingVertical: 14, alignItems: "center", justifyContent: "center" },
  bottomBtnAlt: { flex: 1, backgroundColor: "#0b7a4c", borderRadius: 12, paddingVertical: 14, alignItems: "center", justifyContent: "center" },
  bottomBtnText: { color: "#fff", fontSize: 16, fontWeight: "800" },

  // модалки
  modalBackdrop: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "center", alignItems: "center" },

  modalCard: { width: W * 0.86, backgroundColor: "#ecf7f2", borderRadius: 18, padding: 18 },
  modalTitle: { color: "#0d3f31", fontWeight: "900", fontSize: 28, textAlign: "center" },
  modalSubtitle: { color: "#0d3f31", fontWeight: "800", fontSize: 18, textAlign: "center", marginTop: 14 },
  modalButtonsRow: { flexDirection: "row", gap: 12, marginTop: 18, justifyContent: "space-between" },
  modalBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  sell: { backgroundColor: "#273d36" },
  keep: { backgroundColor: "#1aa85f" },
  close: { backgroundColor: "#f26767" },
  modalBtnText: { color: "#fff", fontWeight: "900", textAlign: "center" },

  collectionCard: { width: W * 0.9, backgroundColor: "#ecf7f2", borderRadius: 18, paddingVertical: 22, paddingHorizontal: 16 },
  collectionTitle: { color: "#0d3f31", fontWeight: "900", fontSize: 36, textAlign: "center", lineHeight: 42 },
  collectionSubtitle: { color: "#0d3f31", fontWeight: "800", fontSize: 16, textAlign: "center", marginTop: 14 },

  shelf: { marginTop: 18, borderRadius: 16, backgroundColor: "#fff", shadowColor: "#000", shadowOpacity: 0.12, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 4 },
  bookTile: { width: 92, alignItems: "center" },
  bookCover: { width: 92, height: 120, borderRadius: 8, resizeMode: "contain" },
  bookTitle: { marginTop: 6, color: "#0d3f31", fontWeight: "700", fontSize: 12, textAlign: "center" },

  collectionClose: { alignSelf: "center", marginTop: 18, backgroundColor: "#f26767", borderRadius: 16, paddingVertical: 14, paddingHorizontal: 28 },
  collectionCloseText: { color: "#fff", fontWeight: "900", fontSize: 18 },
});
