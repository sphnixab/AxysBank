import React, { useState } from "react";
import {
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useAuth } from "../../../app/providers/AuthProvider";
import { verifyPin, hasPin } from "../../../lib/pin";
import { getBiometricsEnabledFlag } from "../../../lib/biometrics";
import { useI18n } from "../../../app/providers/I18nProvider";
import { useTheme } from "../../shared/theme/ThemeProvider";

export default function PinUnlockScreen() {
  const navigation = useNavigation<any>();
  const { setLocked, logout } = useAuth();

  const { t } = useI18n();
  const { colors } = useTheme();

  const [pin, setPinState] = useState("");
  const [error, setError] = useState("");

  const onUnlock = async () => {
    try {
      setError("");

      const exists = await hasPin();
      if (!exists) {
        // No PIN set -> unlock directly
        setLocked(false);
        return;
      }

      const ok = await verifyPin(pin);
      if (!ok) {
        setError(t("pinUnlock.errInvalidPin"));
        return;
      }

      // ✅ success
      setLocked(false);

      const biometricsEnabled = await getBiometricsEnabledFlag();
      if (biometricsEnabled) {
        navigation.replace("Dashboard");
      } else {
        navigation.replace("SetupBiometrics");
      }
    } catch (e) {
      console.log("PIN unlock error:", e);
      setError(t("pinUnlock.errGeneric"));
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg ?? "#0B0B0B" }]}>
      <View style={styles.wrap}>
        <Text style={[styles.title, { color: colors.primaryTxt ?? "#fff" }]}>
          {t("pinUnlock.title")}
        </Text>

        <TextInput
          value={pin}
          onChangeText={(text) => setPinState(text.replace(/\D/g, "").slice(0, 4))}
          keyboardType="number-pad"
          secureTextEntry
          style={[
            styles.input,
            {
              color: colors.primaryTxt ?? "#fff",
              borderColor: "rgba(255,255,255,0.15)",
              backgroundColor: "rgba(255,255,255,0.06)",
            },
          ]}
          placeholder={t("pinUnlock.placeholder")}
          placeholderTextColor="rgba(255,255,255,0.35)"
        />

        {!!error && <Text style={styles.err}>{error}</Text>}

        <Pressable
          onPress={onUnlock}
          style={({ pressed }) => [styles.btn, pressed && styles.pressed]}
        >
          <Text style={styles.btnText}>{t("pinUnlock.continue")}</Text>
        </Pressable>

        <Pressable
          onPress={async () => {
            await logout();
            navigation.replace("Login");
          }}
          style={({ pressed }) => [styles.logout, pressed && styles.pressed]}
        >
          <Text style={[styles.logoutText, { color: colors.secondaryTxt ?? "rgba(255,255,255,0.65)" }]}>
            {t("pinUnlock.forgotPin")}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  wrap: { flex: 1, justifyContent: "center", paddingHorizontal: 22 },

  title: { fontSize: 22, fontWeight: "700", marginBottom: 12 },

  input: {
    height: 52,
    borderRadius: 10,
    borderWidth: 1,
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
  logoutText: {},

  pressed: { opacity: 0.85 },
});
