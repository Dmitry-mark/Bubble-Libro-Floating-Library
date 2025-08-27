// StartScreen.jsx
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  SafeAreaView,
  BackHandler,
  Platform,
  StatusBar,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useGameStore } from "../components/gameStore";

// фон-полоски
const stripesTop = require("../assets/fon1.png");
const stripesBottom = require("../assets/fon2.png");

// иконки
const coinIcon = require("../assets/coin.png");
const bookIcon = require("../assets/book.png");
const logo = require("../assets/logo.png");

export default function StartScreen({ navigation }) {
  // читаем из стора
  const store = useGameStore();
  const coins = store?.coins ?? 0;
  // приоритет: rareBooks -> redBooks -> books
  const books =
    (store?.rareBooks ?? store?.redBooks ?? store?.books) ?? 0;

  const goPlay = () => navigation.navigate("BalloonGame");
  const exitApp = () => {
    if (Platform.OS === "android") BackHandler.exitApp();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />

      {/* Полоски */}
      <Image source={stripesTop} style={styles.stripesTop} resizeMode="cover" pointerEvents="none" />
      <Image source={stripesBottom} style={styles.stripesBottom} resizeMode="cover" pointerEvents="none" />

      {/* Логотип */}
      <Image source={logo} style={styles.logo} resizeMode="contain" />

      {/* HUD (баланс из стора) */}
      <View style={styles.statusPill}>
        <View style={styles.statItem}>
          <Image source={coinIcon} style={styles.iconCoin} />
          <Text style={styles.statText}>{coins}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.statItem}>
          <Image source={bookIcon} style={styles.iconBook} />
          <Text style={styles.statText}>{books}</Text>
        </View>
      </View>

      {/* Кнопки */}
      <View style={styles.buttons}>
        <TouchableOpacity activeOpacity={0.9} onPress={goPlay}>
          <LinearGradient
            colors={["#4fc3ff", "#1591ff"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.btn, styles.btnPrimaryShadow]}
          >
            <Text style={styles.btnPrimaryText}>PLAY</Text>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity activeOpacity={0.9} onPress={exitApp}>
          <LinearGradient
            colors={["#148a53", "#0f6d42"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.btn, styles.btnSecondaryShadow, { marginTop: 20 }]}
          >
            <Text style={styles.btnSecondaryText}>EXIT</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#005032",
    alignItems: "center",
  },
  stripesTop: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "34%",
  },
  stripesBottom: {
    position: "absolute",
    top: "17%",
    right: 0,
    width: "100%",
    height: "40%",
  },
  logo: {
    marginTop: 50,
    width: "78%",
    height: 96,
  },
  statusPill: {
    marginTop: 30,
    width: "90%",
    borderRadius: 16,
    paddingVertical: 4,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#07A262",
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  statText: {
    color: "#ffffff",
    fontSize: 20,
    fontWeight: "700",
  },
  iconCoin: {
    width: 60,
    height: 60,
    resizeMode: "contain",
    marginRight: 10,
  },
  iconBook: {
    width: 60,
    height: 60,
    resizeMode: "contain",
    marginRight: 10,
  },
  divider: {
    width: 1,
    height: 28,
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  buttons: {
    position: "absolute",
    top: "60%",
    left: 0,
    right: 0,
    alignItems: "center",
    transform: [{ translateY: -60 }],
  },
  btn: {
    minWidth: 220,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  btnPrimaryText: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "900",
    letterSpacing: 1,
  },
  btnSecondaryText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: 1,
  },
  btnPrimaryShadow: {
    shadowColor: "#1591ff",
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  btnSecondaryShadow: {
    shadowColor: "#0f6d42",
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
  },
  footer: {
    position: "absolute",
    bottom: 16,
    color: "rgba(255,255,255,0.75)",
    fontWeight: "700",
    letterSpacing: 0.5,
  },
});
