import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../../../app/navigation/RootNavigator";
import { useI18n } from "../../../app/providers/I18nProvider";
import { supabase } from "../../../lib/supabase";
import { useAuth } from "../../../app/providers/AuthProvider";
import { useTheme } from "../../shared/theme/ThemeProvider";
import CommonButton from "../../shared/components/AppButton";

const BackIcon = require("../../../../assets/images/backIcon.png");
const VaultImage = require("../../../../assets/images/vault.png");

type RouteParams = { email?: string };

const OTP_LEN = 6;
const RESEND_SECONDS = 60;

export default function VerifyEmailScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute();
  const params = (route as any)?.params as RouteParams | undefined;

  const { t } = useI18n();
  const { colors } = useTheme();
  const { setSessionAndPersist } = useAuth();

  const email = params?.email || "";

  const [otp, setOtp] = useState<string[]>(Array(OTP_LEN).fill(""));
  const [status, setStatus] = useState<"idle" | "verifying" | "success" | "error">(
    "idle"
  );
  const [secondsLeft, setSecondsLeft] = useState<number>(RESEND_SECONDS);

  const inputsRef = useRef<Array<TextInput | null>>([]);

  const code = useMemo(() => otp.join(""), [otp]);
  const isComplete = useMemo(() => code.length === OTP_LEN, [code]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const tmr = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(tmr);
  }, [secondsLeft]);

  useEffect(() => {
    if (!isComplete) {
      if (status !== "idle") setStatus("idle");
      return;
    }
    verifyCode(code);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isComplete]);

  const focusIndex = (i: number) => inputsRef.current[i]?.focus?.();

  const setDigit = (i: number, v: string) => {
    const digit = v.replace(/\D/g, "").slice(-1);
    setOtp((prev) => {
      const next = [...prev];
      next[i] = digit;
      return next;
    });
    if (digit && i < OTP_LEN - 1) focusIndex(i + 1);
  };

  const handleKeyPress = (i: number, key: string) => {
    if (key !== "Backspace") return;

    setOtp((prev) => {
      const next = [...prev];
      if (next[i]) {
        next[i] = "";
      } else if (i > 0) {
        next[i - 1] = "";
        setTimeout(() => focusIndex(i - 1), 0);
      }
      return next;
    });
  };

  const handlePaste = (text: string) => {
    const digits = text.replace(/\D/g, "").slice(0, OTP_LEN);
    if (!digits) return;

    const arr = digits.split("");
    setOtp(() => {
      const next = Array(OTP_LEN).fill("");
      for (let i = 0; i < arr.length; i++) next[i] = arr[i];
      return next;
    });

    if (arr.length < OTP_LEN) focusIndex(arr.length);
  };

  const verifyCode = async (entered: string) => {
    if (!email) return;

    setStatus("verifying");

    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token: entered,
      type: "email",
    });

    if (error || !data.session) {
      setStatus("error");
      return;
    }

    await setSessionAndPersist(data.session);

    setStatus("success");

    setTimeout(() => {
      navigation.replace("SignUpSteps");
    }, 600);
  };

  const onResend = async () => {
    if (secondsLeft > 0 || !email) return;

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: true },
    });

    if (error) {
      setStatus("error");
      return;
    }

    setSecondsLeft(RESEND_SECONDS);
    setStatus("idle");
    setOtp(Array(OTP_LEN).fill(""));
    setTimeout(() => focusIndex(0), 0);
  };

  const bottomLabel = useMemo(() => {
    if (status === "verifying") return t("verify.verifying");
    if (status === "success") return t("verify.success");
    if (status === "error") return t("verify.invalid");
    if (secondsLeft > 0)
      return `${t("verify.resendIn")} 00:${String(secondsLeft).padStart(2, "0")}`;
    return t("verify.resend");
  }, [status, secondsLeft, t]);

  const bottomDisabled = status === "verifying" || status === "success" || secondsLeft > 0;
  const buttonVariant = bottomDisabled ? "secondary" : "primary";

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]}>
      <View style={styles.topRow}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12}>
          <Image source={BackIcon} style={styles.backIcon} resizeMode="contain" />
        </Pressable>
      </View>

      <View style={styles.center}>
        <Image source={VaultImage} style={styles.vault} resizeMode="contain" />

        <Text style={[styles.title, { color: colors.text }]}>{t("verify.title")}</Text>

        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          {t("verify.subtitleStart")}{" "}
          <Text style={[styles.subtitleStrong, { color: colors.primaryTxt }]}>
            {email || "your@email.com"}
          </Text>
          . {t("verify.subtitleEnd")}
        </Text>

        <View style={styles.otpRow}>
          {otp.map((d, i) => (
            <TextInput
              key={i}
              ref={(r) => (inputsRef.current[i] = r)}
              value={d}
              onChangeText={(txt) => {
                if (txt.length > 1) handlePaste(txt);
                else setDigit(i, txt);
              }}
              onKeyPress={({ nativeEvent }) => handleKeyPress(i, nativeEvent.key)}
              keyboardType="number-pad"
              maxLength={1}
              style={[
                styles.otpBox,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  color: colors.text,
                },
                status === "error" && { borderColor: colors.danger },
                status === "success" && { borderColor: colors.primaryTxt },
              ]}
              selectionColor={colors.text}
            />
          ))}
        </View>

        {status === "error" ? (
          <Text style={[styles.errorText, { color: colors.danger }]}>{t("verify.invalid")}</Text>
        ) : null}

        {/* Bottom */}
        <Pressable onPress={onResend} disabled={bottomDisabled} style={styles.bottomWrap}>
          <View style={styles.bottomRow}>
            {status === "verifying" ? <ActivityIndicator /> : null}
            <Text style={[styles.bottomText, bottomDisabled && styles.bottomDisabled]}>
              {bottomLabel}
            </Text>
        </View>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, paddingTop: 22, paddingBottom: 22 },
  topRow: { paddingHorizontal: 18 },
  backIcon: { width: 24, height: 24 },

  center: { flex: 1, alignItems: "center", paddingHorizontal: 22, paddingTop: 36 },
  vault: { width: 120, height: 120, marginBottom: 18 },

  title: { fontSize: 24, fontWeight: "600", marginTop: 8 },
  subtitle: {
    marginTop: 10,
    fontSize: 13.5,
    lineHeight: 18,
    textAlign: "center",
    maxWidth: 320,
  },
  subtitleStrong: {},

  otpRow: { flexDirection: "row", gap: 10, marginTop: 28 },
  otpBox: {
    width: 48,
    height: 48,
    borderRadius: 8,
    borderWidth: 1,
    fontSize: 20,
    fontWeight: "600",
    textAlign: "center",
  },

  loadingOverlay: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    height: 48,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },

  otpBoxError: { borderColor: "rgba(255,80,80,0.7)" },
  otpBoxSuccess: { borderColor: "rgba(255,255,255,0.35)" },

  errorText: { marginTop: 14, color: "#FF4D4D", fontSize: 13, textAlign: "center" },

  bottomWrap: { marginTop: 18 },
  bottomRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  bottomText: { color: "rgba(255,255,255,0.65)", fontSize: 13 },
  bottomDisabled: { color: "rgba(255,255,255,0.45)" },
});
