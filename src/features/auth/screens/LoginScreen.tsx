import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Image,
  StyleSheet,
  Pressable,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../../../app/navigation/RootNavigator";
import { supabase } from "../../../lib/supabase";
import { useAuth } from "../../../app/providers/AuthProvider";
import { useI18n } from "../../../app/providers/I18nProvider";
import { useTheme } from "../../shared/theme/ThemeProvider";
import { getBiometricsEnabledFlag, tryBiometricUnlock } from "../../../lib/biometrics";
import { hasPin, setPin } from "../../../lib/pin";
import CommonButton from "../../shared/components/AppButton";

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
      if (pinExists) {
        navigation.replace("PinUnlock");
        return;
      }

      // if session exists but no pin set yet
      navigation.replace("RegisterPin"); 

      setLocked(true);
    } catch (e: any) {
      setErr(e?.message ?? t("login.errGeneric"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: colors.bg ?? "#0B0B0B" }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.container}>
        <Pressable
          onPress={() => navigation.goBack()}
          hitSlop={12}
          style={styles.backBtn}
        >
          <Image
            source={BackIcon}
            style={[styles.backIcon, { tintColor: colors.primaryTxt ?? "#fff" }]}
            resizeMode="contain"
          />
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
          <Text style={[styles.label, { color: colors.secondaryTxt ?? "rgba(255,255,255,0.55)" }]}>
            {t("login.emailOrPhoneLabel")}
          </Text>

          <View
            style={[
              styles.inputWrap,
              { borderColor: colors.border ?? "rgba(255,255,255,0.12)", backgroundColor: colors.card ?? "rgba(255,255,255,0.06)" },
            ]}
          >
            <TextInput
              value={emailOrPhone}
              onChangeText={setEmailOrPhone}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholder={t("login.emailPlaceholder")}
              placeholderTextColor={colors.textMuted ?? "rgba(255,255,255,0.35)"}
              style={[styles.input, { color: colors.primaryTxt ?? "#fff" }]}
            />
          </View>

          <Text
            style={[
              styles.label,
              {
                color: colors.secondaryTxt ?? "rgba(255,255,255,0.55)",
                marginTop: 10,
              },
            ]}
          >
            {t("login.passwordLabel")}
          </Text>

          <View
            style={[
              styles.inputWrap,
              { borderColor: colors.border ?? "rgba(255,255,255,0.12)", backgroundColor: colors.card ?? "rgba(255,255,255,0.06)" },
            ]}
          >
            <TextInput
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              placeholder={t("login.passwordPlaceholder")}
              placeholderTextColor={colors.textMuted ?? "rgba(255,255,255,0.35)"}
              style={[styles.input, { color: colors.primaryTxt ?? "#fff" }]}
            />
          </View>

          {!!err && (
            <Text style={[styles.error, { color: colors.danger ?? "#FF4D4D" }]}>
              {err}
            </Text>
          )}

          <View style={{ marginTop: 14 }}>
            <CommonButton
              title={t("login.continue")}
              onPress={onLogin}
              variant="primary"
              disabled={loading}
              style={{ height: 54, borderRadius: 14 }}
              textStyle={{ fontWeight: "700" }}
            />

            {loading ? (
              <View style={styles.loadingOverlay} pointerEvents="none">
                <ActivityIndicator />
              </View>
            ) : null}
          </View>

          <View style={styles.bottomRow}>
            <Text style={[styles.bottomText, { color: colors.textMuted ?? "rgba(255,255,255,0.7)" }]}>
              {t("login.newHere")}{" "}
            </Text>
            <Pressable onPress={() => navigation.replace("SignUp")}>
              <Text style={[styles.bottomLink, { color: colors.primaryTxt ?? "#fff" }]}>
                {t("login.createAccount")}
              </Text>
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

  form: { marginTop: 28 },

  label: { fontSize: 14, marginBottom: 10 },

  inputWrap: {
    borderRadius: 10,
    borderWidth: 1,
    height: 48,
    paddingHorizontal: 14,
    justifyContent: "center",
  },
  input: { fontSize: 16 },

  error: { marginTop: 10 },

  bottomRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 12,
  },
  bottomText: { fontSize: 14 },
  bottomLink: { fontWeight: "700", fontSize: 14 },

  loadingOverlay: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    height: 54,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
});
