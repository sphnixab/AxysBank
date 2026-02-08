import React, { useMemo, useRef, useState } from "react";
import {
  FlatList,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../../../app/navigation/RootNavigator";
import { useI18n } from "../../../app/providers/I18nProvider";
import { useTheme } from "../../shared/theme/ThemeProvider";
import { supabase } from "../../../lib/supabase";

const BackIcon = require("../../../../assets/images/backIcon.png");

const EMAIL_DOMAINS = ["gmail.com", "outlook.com", "icloud.com", "yahoo.com", "hotmail.com"];

export default function SignUpEmailScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const { t } = useI18n();
  const { colors } = useTheme();

  const [email, setEmail] = useState("");
  const [showEmailSuggestions, setShowEmailSuggestions] = useState(false);

  const [termsAccepted, setTermsAccepted] = useState(false);
  const [termsVisible, setTermsVisible] = useState(false);
  const [canAgree, setCanAgree] = useState(false);
  const [loading, setLoading] = useState(false);

  const emailInputRef = useRef<TextInput>(null);


  const emailSuggestions = useMemo(() => {
    const v = email.trim();
    if (!v) return [];

    if (v.includes("@") && v.split("@")[1]?.includes(".")) return [];

    const [localPart, domainPartRaw] = v.split("@");
    if (!localPart) return [];


    const domainPart = (domainPartRaw ?? "").toLowerCase();
    const filtered = EMAIL_DOMAINS.filter((d) => d.startsWith(domainPart));
    return filtered.map((d) => `${localPart}@${d}`);
  }, [email]);

  
  const isEmailValid = useMemo(() => {
    const v = email.trim();
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  }, [email]);

  const isNextEnabled = isEmailValid && termsAccepted;
  const disabled = !isNextEnabled || loading;

  const openTermsModal = () => {
    setTermsVisible(true);
    setCanAgree(false);
  };

  const sendOtpAndGo = async () => {
    if (loading) return;

    try {
      setLoading(true);

      if (!isNextEnabled) return;

      const cleanEmail = email.trim().toLowerCase();

      const { error } = await supabase.auth.signInWithOtp({
        email: cleanEmail,
        options: { shouldCreateUser: true },
      });

      if (error) {
        console.log("OTP Error:", error.message);
        Alert.alert(t("signup.nextError"));
        return;
      }

      navigation.navigate("VerifyEmail", { email: cleanEmail });
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg ?? "#0B0B0B" }]}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable
            onPress={() => navigation.goBack()}
            hitSlop={12}
            style={styles.backBtn}
          >
            <Image source={BackIcon} style={styles.backIcon} resizeMode="contain" />
          </Pressable>

          <Text style={[styles.headerTitle, { color: colors.primaryTxt ?? "#F4F4F7" }]}>
            {t("signup.title")}
          </Text>
          <Text style={[styles.headerSubtitle, { color: colors.secondaryTxt ?? "#A6A6A6" }]}>
            {t("signup.subtitle")}
          </Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          <Text style={[styles.label, { color: colors.secondaryTxt ?? "rgba(255,255,255,0.55)" }]}>
            {t("signup.emailLabel")}
          </Text>

          <View style={styles.inputWrap}>
            <TextInput
              ref={emailInputRef}
              value={email}
              onChangeText={(txt) => {
                setEmail(txt);
                setShowEmailSuggestions(true);
              }}
              autoCapitalize="none"
              keyboardType="email-address"
              style={[styles.input, { color: colors.primaryTxt ?? "#fff" }]}
              placeholder={t("signup.emailPlaceholder")}
              placeholderTextColor="rgba(255,255,255,0.35)"
              onFocus={() => setShowEmailSuggestions(true)}
            />
          </View>

          {/* Email suggestions dropdown */}
          {showEmailSuggestions && emailSuggestions.length > 0 && (
            <View style={styles.suggestionBox}>
              <FlatList
                data={emailSuggestions}
                keyExtractor={(item) => item}
                keyboardShouldPersistTaps="always"
                keyboardDismissMode="none"
                renderItem={({ item }) => (
                  <Pressable
                    onPress={() => {
                      setEmail(item);
                      setShowEmailSuggestions(false);
                      emailInputRef.current?.blur();
                    }}
                    style={styles.suggestionRow}
                  >
                    <Text style={[styles.suggestionText, { color: colors.primaryTxt ?? "rgba(255,255,255,0.85)" }]}>
                      {item}
                    </Text>
                  </Pressable>
                )}
                ItemSeparatorComponent={() => <View style={styles.suggestionSep} />}
              />
            </View>
          )}
        </View>

        {/* Bottom fixed bar */}
        <View style={styles.bottomBar}>
          <Pressable onPress={openTermsModal} style={styles.termsRow} hitSlop={6}>
            <View style={[styles.checkbox, termsAccepted && styles.checkboxOn]}>
              {termsAccepted ? <Text style={styles.checkMark}>✓</Text> : null}
            </View>

            <Text style={styles.termsText}>
              {t("signup.termsLine1")}{" "}
              <Text style={styles.link}>{t("signup.terms")}</Text>{" "}
              {t("signup.and")}{" "}
              <Text style={styles.link}>{t("signup.privacy")}</Text>
              {t("signup.termsDot")}
            </Text>
          </Pressable>

          <Pressable
            disabled={disabled}
            onPress={sendOtpAndGo}
            style={({ pressed }) => [
              styles.nextBtn,
              disabled && styles.nextBtnDisabled,
              pressed && !disabled && styles.pressed,
            ]}
          >
            {loading ? (
              <ActivityIndicator />
            ) : (
              <Text style={styles.nextBtnText}>{t("common.next")}</Text>
            )}
          </Pressable>
        </View>

        {/* Terms Modal */}
        <Modal
          visible={termsVisible}
          animationType="fade"
          transparent
          onRequestClose={() => setTermsVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.termsCard}>
              <Text style={[styles.termsTitle, { color: colors.primaryTxt ?? "#fff" }]}>
                {t("terms.title")}
              </Text>
              <View style={styles.termsDivider} />

              <ScrollView
                keyboardShouldPersistTaps="handled"
                style={styles.termsScroll}
                contentContainerStyle={styles.termsScrollContent}
                showsVerticalScrollIndicator
                scrollEventThrottle={16}
                onScroll={({ nativeEvent }) => {
                  const { layoutMeasurement, contentOffset, contentSize } = nativeEvent;
                  const isCloseToBottom =
                    layoutMeasurement.height + contentOffset.y >= contentSize.height - 40;
                  if (isCloseToBottom) setCanAgree(true);
                }}
              >
                <Text style={styles.termsBody}>{t("terms.body")}</Text>
                <Text style={[styles.termsSection, { color: colors.primaryTxt ?? "#fff" }]}>
                  {t("privacy.title")}
                </Text>
                <Text style={styles.termsBody}>{t("privacy.body")}</Text>
              </ScrollView>

              <View style={styles.termsBottom}>
                <View style={styles.termsCheckRow}>
                  <View style={[styles.termsCheckbox, termsAccepted && styles.termsCheckboxOn]}>
                    {termsAccepted ? <Text style={styles.termsCheckMark}>✓</Text> : null}
                  </View>

                  <Text style={styles.termsCheckText}>
                    {t("signup.termsLine1")}{" "}
                    <Text style={styles.termsLink}>{t("signup.terms")}</Text>{" "}
                    {t("signup.and")}{" "}
                    <Text style={styles.termsLink}>{t("signup.privacy")}</Text>
                    {t("signup.termsDot")}
                  </Text>
                </View>

                <Pressable
                  disabled={!canAgree}
                  onPress={() => {
                    setTermsAccepted(true);
                    setTermsVisible(false);
                  }}
                  style={({ pressed }) => [
                    styles.agreeBtn,
                    !canAgree && styles.agreeBtnDisabled,
                    pressed && canAgree && styles.pressed,
                  ]}
                >
                  <Text style={styles.agreeBtnText}>{t("terms.agree")}</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, paddingBottom: 22 },
  container: { flex: 1 },

  backIcon: { width: 24, height: 24 },

  header: { paddingHorizontal: 18, paddingTop: 22 },
  backBtn: { width: 40, height: 40, justifyContent: "center" },

  headerTitle: { fontSize: 20, fontWeight: "500", marginTop: 10, lineHeight: 24 },
  headerSubtitle: { fontSize: 14, lineHeight: 20, marginTop: 8, fontWeight: "200" },

  form: { paddingHorizontal: 18, marginTop: 22 },
  label: { fontSize: 14, marginBottom: 10 },

  inputWrap: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
    backgroundColor: "rgba(255,255,255,0.06)",
    height: 48,
    paddingHorizontal: 14,
    justifyContent: "center",
  },
  input: { fontSize: 16 },

  suggestionBox: {
    position: "absolute",
    top: 95,
    left: 18,
    right: 18,
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    backgroundColor: "rgba(18,18,18,0.98)",
    zIndex: 999,
    elevation: 999,
  },

  suggestionRow: { paddingHorizontal: 14, paddingVertical: 12 },
  suggestionText: { fontSize: 15 },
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

  nextBtn: {
    height: 52,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.95)",
    alignItems: "center",
    justifyContent: "center",
  },
  nextBtnDisabled: { opacity: 0.5 },
  nextBtnText: { color: "#0B0B0B", fontSize: 16, fontWeight: "700" },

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
  termsTitle: { fontSize: 22, fontWeight: "700", paddingHorizontal: 16, paddingBottom: 12 },
  termsDivider: { height: 1, backgroundColor: "rgba(255,255,255,0.08)" },

  termsScroll: { flex: 1 },
  termsScrollContent: { paddingHorizontal: 16, paddingVertical: 14, paddingBottom: 30 },

  termsBody: { color: "rgba(255,255,255,0.65)", fontSize: 14, lineHeight: 20 },
  termsSection: { fontSize: 20, fontWeight: "700", marginTop: 22, marginBottom: 10 },

  termsBottom: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.08)",
  },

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

  agreeBtn: {
    height: 52,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.95)",
    alignItems: "center",
    justifyContent: "center",
  },
  agreeBtnDisabled: { opacity: 0.35 },
  agreeBtnText: { color: "#000", fontSize: 16, fontWeight: "700" },

  pressed: { opacity: 0.9 },
});
