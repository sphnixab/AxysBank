import React, { useEffect } from "react";
import { View, Image, StyleSheet, ActivityIndicator } from "react-native";
import { useNavigation } from "@react-navigation/native";

// 👉 Your helpers
import { getBiometricsEnabledFlag, tryBiometricUnlock } from "../../../lib/biometrics";
import { hasPinHash } from "../../../lib/pin";

export default function SplashAuthScreen() {
  const navigation = useNavigation<any>();

  useEffect(() => {
    boot();
  }, []);

  const boot = async () => {
    try {
      // Small delay for nice UX (optional)
      await new Promise(res => setTimeout(res, 800));

      // 1️⃣ Biometrics First (Best UX)
      const biometricsEnabled = await getBiometricsEnabledFlag();

      if (biometricsEnabled) {
        const ok = await tryBiometricUnlock();

        if (ok) {
          navigation.replace("SetupBiometrics");
          return;
        }
      }

      // 2️⃣ Check PIN
      const hasPin = await hasPinHash();

      if (hasPin) {
        navigation.replace("PinUnlock");
        return;
      }

      // 3️⃣ Otherwise Login
      navigation.replace("Login");

    } catch (e) {
      console.log("Splash boot error:", e);
      navigation.replace("Welcome"); // fallback to somewhere
    }
  };

  return (
    <View style={styles.container}>
      <Image
        source={require("../../../../assets/images/logo.png")}
        style={styles.logo}
        resizeMode="contain"
      />

      {/* Optional loader */}
      <ActivityIndicator color="#888" style={{ marginTop: 30 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    alignItems: "center",
    justifyContent: "center",
  },
  logo: {
    width: 160,
    height: 160,
  },
});
