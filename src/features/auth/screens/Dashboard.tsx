import React, { useMemo } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  Image,
} from "react-native";
import { useI18n } from "../../../app/providers/I18nProvider";
import { useTheme } from "../../shared/theme/ThemeProvider";

import CommonButton from "../../shared/components/AppButton";

type Txn = {
  id: string;
  titleKey: string;
  subtitleKey: string;
  amount: string;
  timeKey: string;
  positive?: boolean;
};

const AxysLogo = require("../../../../assets/images/logo.png");

export default function DashboardScreen() {
  const { t } = useI18n();
  const { colors } = useTheme();

  const transactions: Txn[] = useMemo(
    () => [
      {
        id: "1",
        titleKey: "txn.apple",
        subtitleKey: "txn.cardPurchase",
        amount: "- $129.99",
        timeKey: "txn.time.today1120",
      },
      {
        id: "2",
        titleKey: "txn.salary",
        subtitleKey: "txn.incomingTransfer",
        amount: "+ $8,500.00",
        timeKey: "txn.time.yesterday0902",
        positive: true,
      },
      {
        id: "3",
        titleKey: "txn.netflix",
        subtitleKey: "txn.subscription",
        amount: "- $15.99",
        timeKey: "txn.time.jan31",
      },
      {
        id: "4",
        titleKey: "txn.atmCash",
        subtitleKey: "txn.withdrawal",
        amount: "- $200.00",
        timeKey: "txn.time.jan30",
      },
    ],
    []
  );

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.bg ?? "#000" }]}
    >
      <View style={[styles.root, { backgroundColor: colors.bg ?? "#000" }]}>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <View style={styles.iconBtn} />

            <View style={styles.headerCenter}>
              <Text
                style={[
                  styles.headerTitle,
                  { color: colors.primaryTxt ?? "#fff" },
                ]}
              >
                {t("dashboard.headerTitle")}
              </Text>
              <Text
                style={[
                  styles.headerSub,
                  { color: colors.secondaryTxt ?? "rgba(255,255,255,0.55)" },
                ]}
              >
                {t("dashboard.headerMasked")}
              </Text>
            </View>

            <View style={{ width: 44 }} />
          </View>

          <View style={styles.cardWrap}>
            <View style={styles.card}>
              <View style={styles.chip} />

              <Image
                source={AxysLogo}
                style={styles.cardLogo}
                resizeMode="contain"
              />

              <Pressable style={styles.pillBtn} onPress={() => {}}>
                <Text style={styles.pillBtnText}>
                  {t("dashboard.seeCardDetails")}
                </Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.balanceCard}>
            <View style={styles.balanceTopRow}>
              <Text
                style={[
                  styles.balanceTitle,
                  { color: colors.primaryTxt ?? "#fff" },
                ]}
              >
                {t("dashboard.accountName")}
              </Text>

              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {t("dashboard.badgeActive")}
                </Text>
              </View>
            </View>

            <Text
              style={[
                styles.balanceLabel,
                { color: colors.secondaryTxt ?? "rgba(255,255,255,0.55)" },
              ]}
            >
              {t("dashboard.balanceLabel")}
            </Text>
            <Text
              style={[
                styles.balanceValue,
                { color: colors.primaryTxt ?? "#fff" },
              ]}
            >
              {t("dashboard.balanceValue")}
            </Text>
          </View>

          <CommonButton
            title={t("dashboard.deposit")}
            onPress={() => {}}
            variant="primary"
            style={{
              marginTop: 14,
              height: 54,
              borderRadius: 14,
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
              gap: 10,
            }}
            textStyle={{ fontWeight: "800", fontSize: 16 }}
            rightIcon={<Text style={{ fontWeight: "900", fontSize: 18 }}>↑</Text>}
          />

          <View style={styles.sectionHeaderRow}>
            <Text
              style={[
                styles.sectionTitle,
                { color: colors.primaryTxt ?? "rgba(255,255,255,0.92)" },
              ]}
            >
              {t("dashboard.transactions")}
            </Text>
            <Pressable style={styles.iconBtn} onPress={() => {}}>
              <Text
                style={[
                  styles.iconBtnText,
                  { color: colors.primaryTxt ?? "#fff" },
                ]}
              >
                ⌕
              </Text>
            </Pressable>
          </View>

          <View style={styles.filtersRow}>
            <Pressable style={styles.filterChip} onPress={() => {}}>
              <Text style={styles.filterChipText}>{t("dashboard.filter")}</Text>
              <Text style={styles.filterChipArrow}>⌄</Text>
            </Pressable>

            <Pressable style={styles.filterChip} onPress={() => {}}>
              <Text style={styles.filterChipText}>
                {t("dashboard.selectDate")}
              </Text>
              <Text style={styles.filterChipArrow}>⌄</Text>
            </Pressable>
          </View>

          <View style={styles.txnList}>
            {transactions.map((tx) => (
              <View key={tx.id} style={styles.txnItem}>
                <View style={styles.txnLeft}>
                  <View style={styles.txnIcon} />
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        styles.txnTitle,
                        { color: colors.primaryTxt ?? "#fff" },
                      ]}
                    >
                      {t(tx.titleKey)}
                    </Text>
                    <Text
                      style={[
                        styles.txnSub,
                        { color: colors.secondaryTxt ?? "rgba(255,255,255,0.55)" },
                      ]}
                    >
                      {t(tx.subtitleKey)}
                    </Text>
                  </View>
                </View>

                <View style={{ alignItems: "flex-end" }}>
                  <Text
                    style={[
                      styles.txnAmount,
                      tx.positive ? styles.txnAmountPos : styles.txnAmountNeg,
                    ]}
                  >
                    {tx.amount}
                  </Text>
                  <Text
                    style={[
                      styles.txnTime,
                      { color: colors.secondaryTxt ?? "rgba(255,255,255,0.45)" },
                    ]}
                  >
                    {t(tx.timeKey)}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          <View style={{ height: 18 }} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  root: { flex: 1 },

  content: { paddingHorizontal: 18, paddingTop: 10, paddingBottom: 30 },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 6,
  },
  headerCenter: { alignItems: "center" },
  headerTitle: { fontSize: 18, fontWeight: "600" },
  headerSub: { marginTop: 4 },

  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  iconBtnText: { fontSize: 18, fontWeight: "700" },

  cardWrap: { marginTop: 16, alignItems: "center" },
  card: {
    width: "100%",
    height: 180,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    overflow: "hidden",
    padding: 16,
    justifyContent: "space-between",
  },
  chip: {
    width: 52,
    height: 40,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.18)",
  },
  cardLogo: {
    alignSelf: "center",
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(0,0,0,0.35)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },

  pillBtn: {
    alignSelf: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
  },
  pillBtnText: { color: "rgba(255,255,255,0.85)", fontWeight: "600" },

  balanceCard: {
    marginTop: 16,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    padding: 16,
  },
  balanceTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  balanceTitle: { fontSize: 26, fontWeight: "700" },

  badge: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "rgba(255, 211, 105, 0.12)",
    borderWidth: 1,
    borderColor: "rgba(255, 211, 105, 0.22)",
  },
  badgeText: { color: "rgba(255, 211, 105, 0.95)", fontWeight: "700" },

  balanceLabel: { marginTop: 12 },
  balanceValue: { fontSize: 34, fontWeight: "800", marginTop: 6 },

  sectionHeaderRow: {
    marginTop: 22,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: { fontSize: 28, fontWeight: "700" },

  filtersRow: {
    marginTop: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  filterChip: {
    flex: 1,
    height: 44,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    paddingHorizontal: 14,
    alignItems: "center",
    justifyContent: "space-between",
    flexDirection: "row",
  },
  filterChipText: { color: "rgba(255,255,255,0.75)", fontWeight: "600" },
  filterChipArrow: { color: "rgba(255,255,255,0.55)", fontSize: 14 },

  txnList: {
    marginTop: 14,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    overflow: "hidden",
  },
  txnItem: {
    paddingHorizontal: 14,
    paddingVertical: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.06)",
  },
  txnLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  txnIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  txnTitle: { fontWeight: "700", fontSize: 15 },
  txnSub: { marginTop: 3, fontSize: 12 },
  txnAmount: { fontWeight: "800", fontSize: 14 },
  txnAmountNeg: { color: "rgba(255,255,255,0.92)" },
  txnAmountPos: { color: "rgba(120, 255, 170, 0.95)" },
  txnTime: { marginTop: 4, fontSize: 12 },
});
