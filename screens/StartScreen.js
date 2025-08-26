// StartScreen.jsx
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";

// фон-полоски (добавь в проект в ../assets/)
const stripesTop = require("../assets/fon1.png"); // верхний блок полос
const stripesBottom = require("../assets/fon2.png"); // диагональный низ

// иконки
const coinIcon = require("../assets/coin.png");
const bookIcon = require("../assets/book.png");
const logo = require("../assets/logo.png");

export default function StartScreen({ coins = 0, books = 0, onPlay, onExit }) {
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />

      {/* ДВЕ КАРТИНКИ С ПОЛОСКАМИ */}
      <Image
        source={stripesTop}
        style={styles.stripesTop}
        resizeMode="cover"
        pointerEvents="none"
      />
      <Image
        source={stripesBottom}
        style={styles.stripesBottom}
        resizeMode="cover"
        pointerEvents="none"
      />

      {/* Логотип */}
      <Image source={logo} style={styles.logo} resizeMode="contain" />

      {/* Статусы */}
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
        <TouchableOpacity activeOpacity={0.9} onPress={onPlay}>
          <LinearGradient
            colors={["#4fc3ff", "#1591ff"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.btn, styles.btnPrimaryShadow]}
          >
            <Text style={styles.btnPrimaryText}>PLAY</Text>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity activeOpacity={0.9} onPress={onExit}>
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

      <Text style={styles.footer}>Getsbet</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#005032", // зелёный фон (как просили — однородный)
    alignItems: "center",
  },

  /* --- ПОЛОСКИ-КАРТИНКИ --- */
  stripesTop: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "34%", // верхняя треть экрана
  },
  stripesBottom: {
    position: "absolute",
    top: "17%",   // подвинь при необходимости
    right: 0,
    width: "100%",
    height: "40%", // нижняя диагональная кромка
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
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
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
