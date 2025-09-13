import React from "react";
import { View, StyleSheet } from "react-native";
import { Image } from "expo-image";
import { StatusBar } from "expo-status-bar";
import { Images } from "../constants/Images";

export default function SplashScreen() {
  return (
    <View style={styles.container}>
      <StatusBar hidden={true} />

      <View style={styles.centeredContent}>
        {/* Logo Container */}
        <View style={styles.logoContainer}>
          <Image
            source={Images.appLogo}
            style={styles.logo}
            contentFit="contain"
            priority="high"
            cachePolicy="memory-disk"
            transition={0}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#5e17eb",
  },
  centeredContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  logoContainer: {
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 0,
  },
  logo: {
    width: 300,
    height: 300,
  },
});
