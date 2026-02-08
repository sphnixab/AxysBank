import React, { useEffect } from "react";
import { View, Image, StyleSheet, ActivityIndicator } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useAuth } from "../../../app/providers/AuthProvider";
import { getBiometricsEnabledFlag, tryBiometricUnlock } from "../../../lib/biometrics";
import { hasPin, setPin } from "../../../lib/pin";

export default function SplashAuthScreen() {
  const navigation = useNavigation<any>();
  const { session, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    boot();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoading, session]);

  const boot = async () => {
    try {
      // small UX delay (optional)
      await new Promise((res) => setTimeout(res, 400));

      // ✅ logged out
      if (!session) {
        navigation.replace("Welcome");
        return;
      }

      // ✅ logged in => unlock flow
      const biometricsEnabled = await getBiometricsEnabledFlag();

      if (biometricsEnabled) {
        const ok = await tryBiometricUnlock();
        if (ok) {
          navigation.replace("Dashboard");
          return;
        }
      }

      // fallback to PIN
      const pinExists = await hasPin();
      console.log("PIN exists?", pinExists);
      if (pinExists) {
        navigation.replace("PinUnlock");
        return;
      }

      // if session exists but no pin set yet
      navigation.replace("RegisterPin"); // or "SetPin" if you have separate screen
    } catch (e) {
      console.log("Splash boot error:", e);
      navigation.replace("Welcome");
    }
  };

  return (
    <View style={styles.container}>
      <Image
        source={require("../../../../assets/images/logo.png")}
        style={styles.logo}
        resizeMode="contain"
      />
      <ActivityIndicator color="#888" style={{ marginTop: 24 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000", alignItems: "center", justifyContent: "center" },
  logo: { width: 160, height: 160 },
});
