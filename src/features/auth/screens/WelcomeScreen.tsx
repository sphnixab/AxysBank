import React, { useMemo, useState } from "react";
import {
  FlatList,
  Image,
  ImageBackground,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../../../app/navigation/RootNavigator";
import { useI18n } from "../../../app/providers/I18nProvider";
import { useTheme } from "../../shared/theme/ThemeProvider";

const AxysLogo = require("../../../../assets/images/logo.png");
const LanguageIcon = require("../../../../assets/images/language.png");
const bgImage = require("../../../../assets/images/bg_image.png");

type Language = { code: "en" | "ja"; label: string; nativeLabel: string };

const LANGUAGES: Language[] = [
  { code: "en", label: "English", nativeLabel: "English" },
  { code: "ja", label: "Japanese", nativeLabel: "日本語" },
];

export default function WelcomeScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const { t, language, setLanguage } = useI18n();
  const { colors } = useTheme();

  const [langModalVisible, setLangModalVisible] = useState(false);
  const [query, setQuery] = useState("");

  const selectedLang = useMemo<Language>(() => {
    return LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0];
  }, [language]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return LANGUAGES;
    return LANGUAGES.filter(
      (l) =>
        l.label.toLowerCase().includes(q) ||
        l.nativeLabel.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <ImageBackground source={bgImage} style={styles.bg} resizeMode="cover">
      <SafeAreaView style={styles.safe}>
        {/* Top bar */}
        <View style={styles.topRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Axys logo"
            onPress={() => {}}
            hitSlop={10}
          >
            <Image
              source={AxysLogo}
              style={{ width: 70, height: 32 }}
              resizeMode="contain"
            />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("welcome.language")}
            onPress={() => setLangModalVisible(true)}
            hitSlop={12}
            style={styles.langButton}
          >
            <Image
              source={LanguageIcon}
              style={{ width: 22, height: 22 }}
              resizeMode="contain"
            />
          </Pressable>
        </View>

        {/* Bottom content */}
        <View style={styles.bottomContent}>
        <Text style={[styles.title, { color: colors.primaryTxt }]}>
            {t("welcome.titleLine1")}
            {"\n"}
            {t("welcome.titleLine2")}
          </Text>

          <View style={styles.buttons}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("welcome.getStarted")}
              onPress={() => navigation.navigate("SignUp")}
              style={({ pressed }) => [
                styles.primaryBtn,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.primaryBtnText}>{t("welcome.getStarted")}</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("welcome.login")}
              onPress={() => {
                // TODO: navigate to login screen when you have it
              }}
              style={({ pressed }) => [
                styles.secondaryBtn,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.secondaryBtnText}>{t("welcome.login")}</Text>
            </Pressable>
          </View>
        </View>

        {/* Language Modal */}
        <Modal
          visible={langModalVisible}
          animationType="slide"
          transparent
          onRequestClose={() => setLangModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <KeyboardAvoidingView
              behavior={Platform.OS === "ios" ? "padding" : undefined}
              style={styles.modalSheetWrap}
            >
              <View style={styles.modalSheet}>
                <View style={styles.sheetHandle} />
                <Text style={styles.sheetTitle}>{t("welcome.languages")}</Text>

                <View style={styles.searchWrap}>
                  <TextInput
                    value={query}
                    onChangeText={setQuery}
                    placeholder={t("common.search")}
                    placeholderTextColor="rgba(255,255,255,0.5)"
                    style={styles.searchInput}
                  />
                </View>

                <FlatList
                  data={filtered}
                  keyExtractor={(item) => item.code}
                  ItemSeparatorComponent={() => <View style={styles.sep} />}
                  renderItem={({ item }) => {
                    const selected = item.code === selectedLang.code;
                    return (
                      <Pressable
                        onPress={() => {
                          setLanguage(item.code);
                          setLangModalVisible(false);
                        }}
                        style={styles.langRow}
                      >
                        <Text
                          style={[
                            styles.langText,
                            selected && styles.langTextSelected,
                          ]}
                        >
                          {item.nativeLabel}
                        </Text>
                        {selected ? (
                          <Text style={styles.check}>✓</Text>
                        ) : (
                          <View style={styles.checkSpace} />
                        )}
                      </Pressable>
                    );
                  }}
                  contentContainerStyle={styles.langList}
                />

                <Pressable
                  onPress={() => setLangModalVisible(false)}
                  style={({ pressed }) => [
                    styles.sheetCloseBtn,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.sheetCloseText}>{t("common.done")}</Text>
                </Pressable>
              </View>
            </KeyboardAvoidingView>
          </View>
        </Modal>
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  safe: { flex: 1, paddingTop: 44, paddingBottom: 22 },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingTop: 6,
  },
  langButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  bottomContent: {
    flex: 1,
    justifyContent: "flex-end",
    paddingHorizontal: 18,
    paddingBottom: 34,
    gap: 18,
  },
  title: {
    fontSize: 34,
    lineHeight: 40,
    fontWeight: "500",
  },
  buttons: { gap: 12 },

  primaryBtn: {
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 10,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryBtnText: {
    color: "#0B0B0B",
    fontSize: 16,
    fontWeight: "400",
    lineHeight: 20,
  },

  secondaryBtn: {
    backgroundColor: "rgba(30,30,30,0.75)",
    borderRadius: 10,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  secondaryBtnText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "400",
    lineHeight: 20,
  },

  pressed: { opacity: 0.9 },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "flex-end",
  },
  modalSheetWrap: { width: "100%" },
  modalSheet: {
    backgroundColor: "rgba(18,18,18,0.98)",
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 16,
    minHeight: 420,
  },
  sheetHandle: {
    alignSelf: "center",
    width: 46,
    height: 5,
    borderRadius: 3,
    backgroundColor: "rgba(255,255,255,0.18)",
    marginBottom: 10,
  },
  sheetTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 12,
  },
  searchWrap: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 44,
    justifyContent: "center",
    marginBottom: 12,
  },
  searchInput: {
    color: "#FFFFFF",
    fontSize: 15,
  },
  langList: { paddingBottom: 12 },
  langRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
  },
  langText: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 16,
  },
  langTextSelected: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  check: { color: "#FFFFFF", fontSize: 18, fontWeight: "700" },
  checkSpace: { width: 18, height: 18 },
  sep: { height: 1, backgroundColor: "rgba(255,255,255,0.06)" },

  sheetCloseBtn: {
    height: 46,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.10)",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
  },
  sheetCloseText: { color: "#FFFFFF", fontSize: 16, fontWeight: "600" },
});
