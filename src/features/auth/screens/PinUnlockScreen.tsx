import React, { useState } from "react";
import { Pressable, SafeAreaView, StyleSheet, Text, TextInput, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useAuth } from "../../../app/providers/AuthProvider";
import { verifyPin, hasPin } from "../../../lib/pin";
import { getBiometricsEnabledFlag } from "../../../lib/biometrics";

export default function PinUnlockScreen() {
  const navigation = useNavigation<any>();
  const { setLocked, logout } = useAuth();

  const [pin, setPinState] = useState("");
  const [error, setError] = useState("");

  const onUnlock = async () => {
    try {
      setError("");

      const exists = await hasPin();
      console.log("PIN exists?", exists);
      if (!exists) {
        // If PIN is not set, you can redirect to SetPin screen if you have it.
        // For now we just unlock.
        setLocked(false);
        return;
      }

      const ok = await verifyPin(pin);

      if (!ok) {
        setError("Invalid PIN");
        return;
      }

      // ✅ success
      setLocked(false);

      // If biometrics enabled -> go dashboard
      const biometricsEnabled = await getBiometricsEnabledFlag();

      if (biometricsEnabled) {
        navigation.replace("Dashboard");
      } else {
        navigation.replace("SetupBiometrics"); // optional screen; user can skip to dashboard
      }
    } catch (e) {
      console.log("PIN unlock error:", e);
      setError("Something went wrong. Try again.");
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.wrap}>
        <Text style={styles.title}>Enter PIN</Text>

        <TextInput
          value={pin}
          onChangeText={(t) => setPinState(t.replace(/\D/g, "").slice(0, 4))}
          keyboardType="number-pad"
          secureTextEntry
          style={styles.input}
          placeholder="••••"
          placeholderTextColor="rgba(255,255,255,0.35)"
        />

        {!!error && <Text style={styles.err}>{error}</Text>}

        <Pressable onPress={onUnlock} style={styles.btn}>
          <Text style={styles.btnText}>Continue</Text>
        </Pressable>

        <Pressable
          onPress={async () => {
            // for banking app, "forgot PIN" usually forces logout
            await logout();
            navigation.replace("Login");
          }}
          style={styles.logout}
        >
          <Text style={styles.logoutText}>Forgot PIN?</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0B0B0B" },
  wrap: { flex: 1, justifyContent: "center", paddingHorizontal: 22 },
  title: { color: "#fff", fontSize: 22, fontWeight: "700", marginBottom: 12 },
  input: {
    height: 52,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
    backgroundColor: "rgba(255,255,255,0.06)",
    color: "#fff",
    fontSize: 18,
    textAlign: "center",
    letterSpacing: 8,
  },
  err: { color: "#FF4D4D", marginTop: 10 },
  btn: {
    marginTop: 14,
    height: 52,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.95)",
    alignItems: "center",
    justifyContent: "center",
  },
  btnText: { color: "#000", fontSize: 16, fontWeight: "700" },
  logout: { marginTop: 14, alignItems: "center" },
  logoutText: { color: "rgba(255,255,255,0.65)" },
});
