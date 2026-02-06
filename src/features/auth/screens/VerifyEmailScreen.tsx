// src/features/auth/screens/VerifyEmailScreen.tsx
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
  const { setSessionAndPersist } = useAuth(); // ✅ inside component

  const email = params?.email || "";

  const [otp, setOtp] = useState<string[]>(Array(OTP_LEN).fill(""));
  const [status, setStatus] = useState<"idle" | "verifying" | "success" | "error">(
    "idle"
  );
  const [secondsLeft, setSecondsLeft] = useState<number>(RESEND_SECONDS);

  const inputsRef = useRef<Array<TextInput | null>>([]);

  const code = useMemo(() => otp.join(""), [otp]);
  const isComplete = useMemo(
    () => code.length === OTP_LEN,
    [code]
  );

  // countdown
  useEffect(() => {
    if (secondsLeft <= 0) return;
    const tmr = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(tmr);
  }, [secondsLeft]);

  // verify only when complete
  useEffect(() => {
    console.log("OTP complete:", isComplete, code);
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

    // const { data, error } = await supabase.auth.verifyOtp({
    //   email,
    //   token: entered,
    //   type: "email",
    // });

    // if (error || !data.session) {
    //   setStatus("error");
    //   return;
    // }

    // await setSessionAndPersist(data.session);

    setStatus("success");

    setTimeout(() => {
      navigation.replace("SignUpSteps"); // ✅ your next screen
    }, 600);
  };

  const onResend = async () => {
    if (secondsLeft > 0 || !email) return;

    // ✅ resend OTP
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

  // ✅ Bottom label like screenshots
  const bottomLabel = useMemo(() => {
    if (status === "verifying") return t("verify.verifying"); // "Verifying code..."
    if (status === "success") return t("verify.success"); // "Code verified successfully!"
    if (status === "error") return t("verify.invalid"); // dynamic invalid text
    if (secondsLeft > 0)
      return `${t("verify.resendIn")} 00:${String(secondsLeft).padStart(2, "0")}`;
    return t("verify.resend"); // "Resend code"
  }, [status, secondsLeft, t]);

  const bottomDisabled = status === "verifying" || status === "success" || secondsLeft > 0;

  return (
    <SafeAreaView style={styles.safe}>
      {/* Top back */}
      <View style={styles.topRow}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={12}>
          <Image source={BackIcon} style={styles.backIcon} resizeMode="contain" />
        </Pressable>
      </View>

      <View style={styles.center}>
        <Image source={VaultImage} style={styles.vault} resizeMode="contain" />

        <Text style={styles.title}>{t("verify.title")}</Text>

        <Text style={styles.subtitle}>
          {t("verify.subtitleStart")}{" "}
          <Text style={styles.subtitleStrong}>{email || "your@email.com"}</Text>.{" "}
          {t("verify.subtitleEnd")}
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
                status === "error" && styles.otpBoxError,
                status === "success" && styles.otpBoxSuccess,
              ]}
              selectionColor="#FFFFFF"
            />
          ))}
        </View>

        {/* Middle message (only show when error) */}
        {status === "error" ? (
          <Text style={styles.errorText}>{t("verify.invalid")}</Text>
        ) : null}

        {/* Bottom action label like screenshots */}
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
  safe: { flex: 1, backgroundColor: "#0B0B0B", paddingTop: 44, paddingBottom: 22 },
  topRow: { paddingHorizontal: 18 },
  backIcon: { width: 24, height: 24 },

  center: { flex: 1, alignItems: "center", paddingHorizontal: 22, paddingTop: 36 },
  vault: { width: 120, height: 120, marginBottom: 18 },

  title: { color: "#FFFFFF", fontSize: 24, fontWeight: "600", marginTop: 8 },
  subtitle: {
    marginTop: 10,
    color: "rgba(255,255,255,0.65)",
    fontSize: 13.5,
    lineHeight: 18,
    textAlign: "center",
    maxWidth: 320,
  },
  subtitleStrong: { color: "rgba(255,255,255,0.85)" },

  otpRow: { flexDirection: "row", gap: 10, marginTop: 28 },
  otpBox: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "600",
    textAlign: "center",
  },
  otpBoxError: { borderColor: "rgba(255,80,80,0.7)" },
  otpBoxSuccess: { borderColor: "rgba(255,255,255,0.35)" },

  errorText: { marginTop: 14, color: "#FF4D4D", fontSize: 13, textAlign: "center" },

  bottomWrap: { marginTop: 18 },
  bottomRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  bottomText: { color: "rgba(255,255,255,0.65)", fontSize: 13 },
  bottomDisabled: { color: "rgba(255,255,255,0.45)" },
});
