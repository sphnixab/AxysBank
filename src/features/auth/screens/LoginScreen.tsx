import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Image,
  StyleSheet,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../../../app/navigation/RootNavigator";
import { supabase } from "../../../lib/supabase";
import { useAuth } from "../../../app/providers/AuthProvider";
import { useI18n } from "../../../app/providers/I18nProvider";
import { useTheme } from "../../shared/theme/ThemeProvider";

const BackIcon = require("../../../../assets/images/backIcon.png");

export default function LoginScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const { t } = useI18n();
  const { colors } = useTheme();

  const { setLocked, setSessionAndPersist } = useAuth();

  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const isEmail = useMemo(() => emailOrPhone.includes("@"), [emailOrPhone]);

  const onLogin = async () => {
    setErr(null);

    const value = emailOrPhone.trim();
    if (!value) return setErr(t("login.errEnterEmailOrPhone"));
    if (!password) return setErr(t("login.errEnterPassword"));

    try {
      setLoading(true);

      if (!isEmail) {
        setErr(t("login.errPhoneNotSupported"));
        return;
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: value,
        password,
      });

      if (error) {
        setErr(error.message);
        return;
      }
      if (!data.session) {
        setErr(t("login.errNoSession"));
        return;
      }

      await setSessionAndPersist(data.session);

      setLocked(true);
      navigation.replace("SetupBiometrics"); // change if your flow differs
    } catch (e: any) {
      setErr(e?.message ?? t("login.errGeneric"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: colors.bg ?? "#000" }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.container}>
        <Pressable
          onPress={() => navigation.goBack()}
          hitSlop={12}
          style={styles.backBtn}
        >
          <Image source={BackIcon} style={styles.backIcon} resizeMode="contain" />
        </Pressable>

        <Text style={[styles.title, { color: colors.primaryTxt ?? "#fff" }]}>
          {t("login.title")}
        </Text>

        <Text
          style={[
            styles.subtitle,
            { color: colors.secondaryTxt ?? "rgba(255,255,255,0.7)" },
          ]}
        >
          {t("login.subtitle")}
        </Text>

        <View style={styles.form}>
          <View style={styles.inputCard}>
            <Text style={styles.label}>{t("login.emailOrPhoneLabel")}</Text>
            <TextInput
              value={emailOrPhone}
              onChangeText={setEmailOrPhone}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholder={t("login.emailPlaceholder")}
              placeholderTextColor="rgba(255,255,255,0.35)"
              style={styles.input}
            />
          </View>

          <View style={styles.inputCard}>
            <Text style={styles.label}>{t("login.passwordLabel")}</Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              placeholder={t("login.passwordPlaceholder")}
              placeholderTextColor="rgba(255,255,255,0.35)"
              style={styles.input}
            />
          </View>

          {!!err && <Text style={styles.error}>{err}</Text>}

          <Pressable
            onPress={onLogin}
            disabled={loading}
            style={({ pressed }) => [
              styles.primaryBtn,
              (pressed || loading) && styles.pressed,
            ]}
          >
            {loading ? (
              <ActivityIndicator />
            ) : (
              <Text style={styles.primaryBtnText}>{t("login.continue")}</Text>
            )}
          </Pressable>

          <View style={styles.bottomRow}>
            <Text style={styles.bottomText}>{t("login.newHere")} </Text>
            <Pressable onPress={() => navigation.replace("SignUp")}>
              <Text style={styles.bottomLink}>{t("login.createAccount")}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },

  container: { flex: 1, paddingHorizontal: 20, paddingTop: 22 },

  backBtn: { width: 40, height: 40, justifyContent: "center" },
  backIcon: { width: 24, height: 24 },

  title: { fontSize: 28, fontWeight: "700", marginTop: 6 },
  subtitle: { marginTop: 8 },

  form: { marginTop: 28, gap: 12 },

  inputCard: {
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: "rgba(255,255,255,0.04)",
  },
  label: { color: "rgba(255,255,255,0.65)", marginBottom: 6 },
  input: { color: "#fff", fontSize: 16 },

  error: { color: "#ff6b6b", marginTop: 6 },

  primaryBtn: {
    marginTop: 14,
    height: 54,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  primaryBtnText: { color: "#000", fontSize: 16, fontWeight: "700" },

  pressed: { opacity: 0.85 },

  bottomRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 12,
  },
  bottomText: { color: "rgba(255,255,255,0.7)" },
  bottomLink: { color: "#fff", fontWeight: "700" },
});
