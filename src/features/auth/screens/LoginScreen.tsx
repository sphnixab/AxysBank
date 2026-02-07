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
import { supabase } from "../../../lib/supabase"; // adjust import to your supabase client file
import { useAuth } from "../../../app/providers/AuthProvider"; // adjust path if needed


export default function LoginScreen() {
      const navigation =
        useNavigation<NativeStackNavigationProp<RootStackParamList>>();

const { setLocked, setSessionAndPersist } = useAuth();
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const BackIcon = require("../../../../assets/images/backIcon.png");


  const isEmail = useMemo(() => emailOrPhone.includes("@"), [emailOrPhone]);

  const onLogin = async () => {
    setErr(null);

    const value = emailOrPhone.trim();
    if (!value) return setErr("Please enter email or phone.");
    if (!password) return setErr("Please enter password.");

    try {
      setLoading(true);

      // ✅ Supabase email+password login
      // If you use phone login with password, that’s NOT default in Supabase Auth.
      // So here we support email+password officially; for phone you should use OTP.
      if (!isEmail) {
        setErr("Phone + password is not supported. Use phone OTP instead.");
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
        setErr("Login failed (no session).");
        return;
        }

    await setSessionAndPersist(data.session);


      // At this point session exists.
      // Your flow says: after login -> PIN/biometrics unlock -> dashboard.
      // So we lock immediately and go to PinUnlock (or your AuthEntry).
      setLocked?.(true);
      navigation.replace("SetupBiometrics"); // or "PinUnlock" or "AuthEntry" based on your flow
    } catch (e: any) {
      setErr(e?.message ?? "Login failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#000" }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >

      <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 22 }}>
         <Pressable onPress={() => navigation.goBack()} hitSlop={12} style={styles.backBtn}>
            <Image source={BackIcon} style={styles.backIcon} resizeMode="contain"/>
        </Pressable>
        <Text style={{ color: "#fff", fontSize: 28, fontWeight: "700" }}>
          Sign In
        </Text>
        <Text style={{ color: "rgba(255,255,255,0.7)", marginTop: 8 }}>
          Enter your email and password to continue.
        </Text>

        <View style={{ marginTop: 28, gap: 12 }}>
          <View
            style={{
              borderWidth: 1,
              borderColor: "rgba(255,255,255,0.12)",
              borderRadius: 14,
              paddingHorizontal: 14,
              paddingVertical: 12,
              backgroundColor: "rgba(255,255,255,0.04)",
            }}
          >
            <Text style={{ color: "rgba(255,255,255,0.65)", marginBottom: 6 }}>
              Email / Phone
            </Text>
            <TextInput
              value={emailOrPhone}
              onChangeText={setEmailOrPhone}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholder="name@email.com"
              placeholderTextColor="rgba(255,255,255,0.35)"
              style={{ color: "#fff", fontSize: 16 }}
            />
          </View>

          <View
            style={{
              borderWidth: 1,
              borderColor: "rgba(255,255,255,0.12)",
              borderRadius: 14,
              paddingHorizontal: 14,
              paddingVertical: 12,
              backgroundColor: "rgba(255,255,255,0.04)",
            }}
          >
            <Text style={{ color: "rgba(255,255,255,0.65)", marginBottom: 6 }}>
              Password
            </Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              placeholder="••••••••"
              placeholderTextColor="rgba(255,255,255,0.35)"
              style={{ color: "#fff", fontSize: 16 }}
            />
          </View>

          {!!err && (
            <Text style={{ color: "#ff6b6b", marginTop: 6 }}>{err}</Text>
          )}

          <Pressable
            onPress={onLogin}
            disabled={loading}
            style={{
              marginTop: 14,
              height: 54,
              borderRadius: 14,
              justifyContent: "center",
              alignItems: "center",
              backgroundColor: "#fff",
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? (
              <ActivityIndicator />
            ) : (
              <Text style={{ color: "#000", fontSize: 16, fontWeight: "700" }}>
                Continue
              </Text>
            )}
          </Pressable>

          <View style={{ flexDirection: "row", justifyContent: "center", marginTop: 12 }}>
            <Text style={{ color: "rgba(255,255,255,0.7)" }}>
              New here?{" "}
            </Text>
            <Pressable onPress={() => navigation.replace("SignUp")}>
              <Text style={{ color: "#fff", fontWeight: "700" }}>Create account</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}


const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0B0B0B", paddingBottom: 22 },
  container: { flex: 1 ,},

  backIcon: {width: 24, height: 24,},

  header: { paddingHorizontal: 18, paddingTop: 22},
  backBtn: { width: 40, height: 40, justifyContent: "center" },
  backArrow: { color: "#fff", fontSize: 22, fontWeight: "600" },

  headerTitle: { color: "#F4F4F7", fontSize: 20, fontWeight: "500", marginTop: 10, lineHeight: 24 },
  headerSubtitle: { color: "#A6A6A6", fontSize: 14, lineHeight: 20, marginTop: 8, fontWeight: "200" },

  form: { paddingHorizontal: 18, marginTop: 22 },
  label: { color: "rgba(255,255,255,0.55)", fontSize: 14, marginBottom: 10 },

  inputWrap: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
    backgroundColor: "rgba(255,255,255,0.06)",
    height: 48,
    paddingHorizontal: 14,
    justifyContent: "center",
  },
  input: { color: "#fff", fontSize: 16 },

  suggestionBox: {
    position: "absolute",
    top: 95, // adjust if needed
    left: 18,
    right: 18,

    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    backgroundColor: "rgba(18,18,18,0.98)",

    zIndex: 999,
    elevation: 999, // Android
  },

  suggestionRow: { paddingHorizontal: 14, paddingVertical: 12 },
  suggestionText: { color: "rgba(255,255,255,0.85)", fontSize: 15 },
  suggestionSep: { height: 1, backgroundColor: "rgba(255,255,255,0.06)" },

  bottomBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 16,
    backgroundColor: "rgba(10,10,10,0.92)",
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.06)",
  },

  termsRow: { flexDirection: "row", alignItems: "flex-start", gap: 10, marginBottom: 12 },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
    marginTop: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxOn: { backgroundColor: "#fff", borderColor: "#fff" },
  checkMark: { color: "#000", fontSize: 12, fontWeight: "900" },

  termsText: { flex: 1, color: "rgba(255,255,255,0.6)", fontSize: 13.5, lineHeight: 19 },
  link: { color: "rgba(255,255,255,0.9)", textDecorationLine: "underline" },

  nextBtn: { height: 52, borderRadius: 10, backgroundColor: "rgba(255,255,255,0.25)", alignItems: "center", justifyContent: "center" },
  nextBtnDisabled: { opacity: 0.5 },
  nextBtnText: { color: "rgba(255,255,255,0.6)", fontSize: 16, fontWeight: "700" },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
  },

  termsCard: {
    width: "100%",
    maxWidth: 520,
    height: "82%",
    backgroundColor: "rgba(15,15,15,0.98)",
    borderRadius: 16,
    paddingTop: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
  },
  termsTitle: { color: "#fff", fontSize: 22, fontWeight: "700", paddingHorizontal: 16, paddingBottom: 12 },
  termsDivider: { height: 1, backgroundColor: "rgba(255,255,255,0.08)" },

  termsScroll: { flex: 1 },
  termsScrollContent: { paddingHorizontal: 16, paddingVertical: 14, paddingBottom: 30 },

  termsBody: { color: "rgba(255,255,255,0.65)", fontSize: 14, lineHeight: 20 },
  termsSection: { color: "#fff", fontSize: 20, fontWeight: "700", marginTop: 22, marginBottom: 10 },

  termsBottom: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 16, borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.08)" },

  termsCheckRow: { flexDirection: "row", alignItems: "flex-start", gap: 10, marginBottom: 12 },
  termsCheckbox: {
    width: 18,
    height: 18,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
    backgroundColor: "transparent",
  },
  termsCheckboxOn: { backgroundColor: "#fff", borderColor: "#fff" },
  termsCheckMark: { color: "#000", fontSize: 12, fontWeight: "900" },

  termsCheckText: { flex: 1, color: "rgba(255,255,255,0.65)", fontSize: 14, lineHeight: 20 },
  termsLink: { color: "rgba(255,255,255,0.9)", textDecorationLine: "underline" },

  agreeBtn: { height: 52, borderRadius: 10, backgroundColor: "rgba(255,255,255,0.95)", alignItems: "center", justifyContent: "center" },
  agreeBtnDisabled: { opacity: 0.35 },
  agreeBtnText: { color: "#000", fontSize: 16, fontWeight: "700" },
});
