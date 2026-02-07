// src/features/auth/screens/SetupBiometricsScreen.tsx
import React, { useState } from "react";
import {
  Modal,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
  Image,
  Alert,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../../../app/navigation/RootNavigator";
import {
  enableBiometricsAndStoreToken,
  setBiometricsEnabledFlag,
  getBiometricKind,
} from "../../../lib/biometrics";
import { supabase } from "../../../lib/supabase";
import { useI18n } from "../../../app/providers/I18nProvider";
import { useTheme } from "../../shared/theme/ThemeProvider";

const FaceIcon = require("../../../../assets/images/face.png");
const FingerIcon = require("../../../../assets/images/fingerprint.png");

type Tab = "fingerprint" | "face";

export default function SetupBiometricsScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const { t } = useI18n();
  const { colors } = useTheme();

  const [modalVisible, setModalVisible] = useState(false);
  const [tab, setTab] = useState<Tab>("fingerprint");
  const [loading, setLoading] = useState(false);

  const close = () => {
    if (loading) return;
    setModalVisible(false);
  };

  const goNext = () => {
    navigation.replace("Dashboard");
  };

  const onSetupPress = async () => {
    try {
      setLoading(true);

      const kind = await getBiometricKind();
      if (kind === "none") {
        Alert.alert(
          t("biometrics.alertNotAvailableTitle"),
          t("biometrics.alertNotAvailableMsg")
        );
        return;
      }

      // Open modal
      setModalVisible(true);

      // Preselect tab based on device
      setTab(kind === "face" ? "face" : "fingerprint");
    } catch (e: any) {
      Alert.alert(
        t("biometrics.alertErrorTitle"),
        e?.message ?? t("biometrics.alertCheckFailed")
      );
    } finally {
      setLoading(false);
    }
  };

  const onConfirmEnable = async () => {
    try {
      setLoading(true);

      const session = (await supabase.auth.getSession()).data.session;
      const refreshToken = session?.refresh_token;

      if (!refreshToken) {
        Alert.alert(
          t("biometrics.alertSessionMissingTitle"),
          t("biometrics.alertSessionMissingMsg")
        );
        return;
      }

      await enableBiometricsAndStoreToken(refreshToken);
      await setBiometricsEnabledFlag(true);

      setModalVisible(false);
      goNext();
    } catch (e: any) {
      Alert.alert(
        t("biometrics.alertSetupFailedTitle"),
        e?.message ?? t("biometrics.alertSetupFailedMsg")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg ?? "#0B0B0B" }]}>
      <View style={styles.topRow}>
        <Pressable onPress={goNext} hitSlop={12} style={styles.closeBtn}>
          <Text style={[styles.closeTxt, { color: colors.secondaryTxt ?? "rgba(255,255,255,0.75)" }]}>
            ×
          </Text>
        </Pressable>
      </View>

      <View style={styles.center}>
        <View style={styles.iconsRow}>
          <Image source={FaceIcon} style={styles.icon} />
          <View style={styles.divider} />
          <Image source={FingerIcon} style={styles.icon} />
        </View>

        <Text style={[styles.title, { color: colors.primaryTxt ?? "#fff" }]}>
          {t("biometrics.title")}
        </Text>
        <Text style={[styles.subtitle, { color: colors.secondaryTxt ?? "rgba(255,255,255,0.6)" }]}>
          {t("biometrics.subtitle")}
        </Text>
      </View>

      <View style={styles.bottom}>
        <Pressable
          onPress={onSetupPress}
          disabled={loading}
          style={({ pressed }) => [
            styles.primaryBtn,
            (pressed || loading) && styles.pressed,
          ]}
        >
          <Text style={styles.primaryTxt}>{t("biometrics.setupBtn")}</Text>
        </Pressable>

        <Pressable
          onPress={goNext}
          disabled={loading}
          style={({ pressed }) => [
            styles.secondaryBtn,
            pressed && styles.pressed,
            loading && { opacity: 0.6 },
          ]}
        >
          <Text style={[styles.secondaryTxt, { color: colors.secondaryTxt ?? "rgba(255,255,255,0.75)" }]}>
            {t("biometrics.skipBtn")}
          </Text>
        </Pressable>
      </View>

      {/* Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={close}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.segment}>
              <Pressable
                onPress={() => setTab("fingerprint")}
                disabled={loading}
                style={[
                  styles.segmentItem,
                  tab === "fingerprint" && styles.segmentItemOn,
                ]}
              >
                <Text
                  style={[
                    styles.segmentTxt,
                    tab === "fingerprint" && styles.segmentTxtOn,
                  ]}
                >
                  {t("biometrics.tabFingerprint")}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => setTab("face")}
                disabled={loading}
                style={[
                  styles.segmentItem,
                  tab === "face" && styles.segmentItemOn,
                ]}
              >
                <Text
                  style={[
                    styles.segmentTxt,
                    tab === "face" && styles.segmentTxtOn,
                  ]}
                >
                  {t("biometrics.tabFace")}
                </Text>
              </Pressable>
            </View>

            <Text style={[styles.modalTitle, { color: colors.primaryTxt ?? "#fff" }]}>
              {t("biometrics.modalTitle")}
            </Text>

            <Text style={[styles.modalSub, { color: colors.secondaryTxt ?? "rgba(255,255,255,0.65)" }]}>
              {tab === "face"
                ? t("biometrics.modalSubFace")
                : t("biometrics.modalSubFingerprint")}
            </Text>

            {/* Cancel */}
            <Pressable
              onPress={close}
              disabled={loading}
              style={({ pressed }) => [
                styles.cancelBtn,
                pressed && styles.pressed,
                loading && { opacity: 0.6 },
              ]}
            >
              <Text style={[styles.cancelTxt, { color: colors.primaryTxt ?? "rgba(255,255,255,0.85)" }]}>
                {t("common.cancel")}
              </Text>
            </Pressable>

            {/* Confirm */}
            <Pressable
              onPress={onConfirmEnable}
              disabled={loading}
              style={({ pressed }) => [
                styles.confirmBtn,
                (pressed || loading) && styles.pressed,
              ]}
            >
              <Text style={styles.confirmTxt}>{t("biometrics.setupBtn")}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },

  topRow: { paddingHorizontal: 18, paddingTop: 10 },
  closeBtn: { width: 44, height: 44, justifyContent: "center" },
  closeTxt: { fontSize: 28, lineHeight: 28 },

  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  iconsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 18,
    marginBottom: 18,
  },
  icon: { width: 44, height: 44, tintColor: "rgba(255,255,255,0.7)" },
  divider: { width: 1, height: 26, backgroundColor: "rgba(255,255,255,0.18)" },

  title: { fontSize: 24, fontWeight: "600", marginTop: 10 },
  subtitle: { marginTop: 10, fontSize: 13.5, textAlign: "center" },

  bottom: { paddingHorizontal: 18, paddingBottom: 18, gap: 10 },

  primaryBtn: {
    height: 54,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.95)",
    alignItems: "center",
    justifyContent: "center",
  },
  primaryTxt: { color: "#000", fontSize: 16, fontWeight: "700" },

  secondaryBtn: {
    height: 54,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.10)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryTxt: { fontSize: 16, fontWeight: "600" },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    alignItems: "center",
    justifyContent: "center",
  },
  modalCard: {
    width: "86%",
    maxWidth: 420,
    borderRadius: 16,
    backgroundColor: "rgba(15,15,15,0.98)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    padding: 16,
    alignItems: "center",
  },

  segment: {
    flexDirection: "row",
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 10,
    padding: 4,
    width: "100%",
    marginBottom: 14,
  },
  segmentItem: {
    flex: 1,
    height: 34,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  segmentItemOn: { backgroundColor: "rgba(255,255,255,0.10)" },
  segmentTxt: { color: "rgba(255,255,255,0.65)", fontWeight: "600" },
  segmentTxtOn: { color: "rgba(255,255,255,0.92)" },

  modalTitle: { fontSize: 18, fontWeight: "700", marginTop: 2 },
  modalSub: { marginTop: 8, marginBottom: 14 },

  cancelBtn: {
    height: 40,
    borderRadius: 10,
    paddingHorizontal: 18,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
    width: "80%",
    marginBottom: 10,
  },
  cancelTxt: { fontWeight: "700" },

  confirmBtn: {
    height: 44,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.95)",
    alignItems: "center",
    justifyContent: "center",
    width: "80%",
  },
  confirmTxt: { color: "#000", fontWeight: "800" },

  pressed: { opacity: 0.85 },
});
