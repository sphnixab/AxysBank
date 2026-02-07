// src/features/auth/screens/SetupBiometricsScreen.tsx
import React, { useMemo, useState } from "react";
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
import { enableBiometricsAndStoreToken, setBiometricsEnabledFlag, getBiometricKind } from "../../../lib/biometrics";
import { supabase } from "../../../lib/supabase";

const FaceIcon = require("../../../../assets/images/face.png"); // use your icons
const FingerIcon = require("../../../../assets/images/fingerprint.png");

type Tab = "fingerprint" | "face";

export default function SetupBiometricsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [modalVisible, setModalVisible] = useState(false);
  const [tab, setTab] = useState<Tab>("fingerprint");
  const [loading, setLoading] = useState(false);

  const title = "Setup Biometrics";
  const subtitle = "Use biometrics to quickly and securely log in";

  const close = () => {
    if (loading) return;
    setModalVisible(false);
  };

  const goNext = () => {
    // next after biometrics setup in your flow
    navigation.replace("Dashboard");
  };

  const onSetupPress = async () => {
    try {
      setLoading(true);

      const kind = await getBiometricKind();
      if (kind === "none") {
        Alert.alert(
          "Biometrics not available",
          "Your device does not support Face ID / Fingerprint or no biometrics are enrolled."
        );
        setLoading(false);
        return;
      }

      // Open your UI modal (with tabs)
      setModalVisible(true);

      // Preselect best tab
      if (kind === "face") setTab("face");
      else setTab("fingerprint");

      setLoading(false);
    } catch (e: any) {
      setLoading(false);
      Alert.alert("Error", e?.message ?? "Failed to check biometrics");
    }
  };

  const onConfirmEnable = async () => {
    try {
      setLoading(true);

      // ✅ Store a secure token for future unlock
      // Use refresh_token (recommended) so you can refresh session later.
      const session = (await supabase.auth.getSession()).data.session;
      const refreshToken = session?.refresh_token;

      if (!refreshToken) {
        setLoading(false);
        Alert.alert("Session missing", "Please complete email verification first.");
        return;
      }

      await enableBiometricsAndStoreToken(refreshToken);
      await setBiometricsEnabledFlag(true);


      setLoading(false);
      setModalVisible(false);
      goNext();
    } catch (e: any) {
      setLoading(false);
      Alert.alert("Biometrics setup failed", e?.message ?? "Please try again");
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topRow}>
        <Pressable onPress={goNext} hitSlop={12} style={styles.closeBtn}>
          <Text style={styles.closeTxt}>×</Text>
        </Pressable>
      </View>

      <View style={styles.center}>
        <View style={styles.iconsRow}>
          <Image source={FaceIcon} style={styles.icon} />
          <View style={styles.divider} />
          <Image source={FingerIcon} style={styles.icon} />
        </View>

        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>

      <View style={styles.bottom}>
        <Pressable
          onPress={onSetupPress}
          disabled={loading}
          style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.9 }, loading && { opacity: 0.6 }]}
        >
          <Text style={styles.primaryTxt}>Setup Biometrics</Text>
        </Pressable>

        <Pressable onPress={goNext} style={({ pressed }) => [styles.secondaryBtn, pressed && { opacity: 0.9 }]}>
          <Text style={styles.secondaryTxt}>Skip for Now</Text>
        </Pressable>
      </View>

      {/* Modal that matches your second/third screenshots */}
      <Modal visible={modalVisible} transparent animationType="fade" onRequestClose={close}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.segment}>
              <Pressable
                onPress={() => setTab("fingerprint")}
                style={[styles.segmentItem, tab === "fingerprint" && styles.segmentItemOn]}
              >
                <Text style={[styles.segmentTxt, tab === "fingerprint" && styles.segmentTxtOn]}>Fingerprint</Text>
              </Pressable>
              <Pressable
                onPress={() => setTab("face")}
                style={[styles.segmentItem, tab === "face" && styles.segmentItemOn]}
              >
                <Text style={[styles.segmentTxt, tab === "face" && styles.segmentTxtOn]}>Face</Text>
              </Pressable>
            </View>

            <Text style={styles.modalTitle}>Biometrics Setup</Text>
            <Text style={styles.modalSub}>
              {tab === "face" ? "Scan your face" : "Scan your fingerprint"}
            </Text>

            <Pressable onPress={close} disabled={loading} style={styles.cancelBtn}>
              <Text style={styles.cancelTxt}>Cancel</Text>
            </Pressable>

            <Pressable
              onPress={onConfirmEnable}
              disabled={loading}
              style={({ pressed }) => [styles.hiddenConfirm, pressed && { opacity: 0.9 }]}
            >
              {/* Hidden confirm tap area if you want; otherwise remove */}
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0B0B0B" },

  topRow: { paddingHorizontal: 18, paddingTop: 10 },
  closeBtn: { width: 44, height: 44, justifyContent: "center" },
  closeTxt: { color: "rgba(255,255,255,0.75)", fontSize: 28, lineHeight: 28 },

  center: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 24 },
  iconsRow: { flexDirection: "row", alignItems: "center", gap: 18, marginBottom: 18 },
  icon: { width: 44, height: 44, tintColor: "rgba(255,255,255,0.7)" },
  divider: { width: 1, height: 26, backgroundColor: "rgba(255,255,255,0.18)" },

  title: { color: "#fff", fontSize: 24, fontWeight: "600", marginTop: 10 },
  subtitle: { marginTop: 10, color: "rgba(255,255,255,0.6)", fontSize: 13.5, textAlign: "center" },

  bottom: {
    paddingHorizontal: 18,
    paddingBottom: 18,
    gap: 10,
  },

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
  secondaryTxt: { color: "rgba(255,255,255,0.75)", fontSize: 16, fontWeight: "600" },

  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.55)", alignItems: "center", justifyContent: "center" },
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
  segmentItem: { flex: 1, height: 34, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  segmentItemOn: { backgroundColor: "rgba(255,255,255,0.10)" },
  segmentTxt: { color: "rgba(255,255,255,0.65)", fontWeight: "600" },
  segmentTxtOn: { color: "rgba(255,255,255,0.92)" },

  modalTitle: { color: "#fff", fontSize: 18, fontWeight: "700", marginTop: 2 },
  modalSub: { color: "rgba(255,255,255,0.65)", marginTop: 8, marginBottom: 14 },

  cancelBtn: {
    height: 40,
    borderRadius: 10,
    paddingHorizontal: 18,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
    width: "55%",
  },
  cancelTxt: { color: "rgba(255,255,255,0.85)", fontWeight: "700" },

  hiddenConfirm: { position: "absolute", left: 0, right: 0, top: 0, bottom: 0, opacity: 0 },
});
