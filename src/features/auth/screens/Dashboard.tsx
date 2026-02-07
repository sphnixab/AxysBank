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

type Txn = {
  id: string;
  title: string;
  subtitle: string;
  amount: string;
  time: string;
  positive?: boolean;
};

export default function DashboardScreen() {
  const transactions: Txn[] = useMemo(
    () => [
      {
        id: "1",
        title: "Apple",
        subtitle: "Card Purchase",
        amount: "- $129.99",
        time: "Today • 11:20",
      },
      {
        id: "2",
        title: "Salary",
        subtitle: "Incoming Transfer",
        amount: "+ $8,500.00",
        time: "Yesterday • 09:02",
        positive: true,
      },
      {
        id: "3",
        title: "Netflix",
        subtitle: "Subscription",
        amount: "- $15.99",
        time: "Jan 31 • 21:15",
      },
      {
        id: "4",
        title: "ATM Cash",
        subtitle: "Withdrawal",
        amount: "- $200.00",
        time: "Jan 30 • 17:45",
      },
    ],
    []
  );

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.root}>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <Pressable style={styles.iconBtn} onPress={() => {}}>
            </Pressable>

            <View style={{ alignItems: "center" }}>
              <Text style={styles.headerTitle}>Physical Card</Text>
              <Text style={styles.headerSub}>••••4889</Text>
            </View>

            <View style={{ width: 44 }} />
          </View>

          {/* Card Preview */}
          <View style={styles.cardWrap}>
            <View style={styles.card}>
              <View style={styles.chip} />
              <View>
                <Image
                        source={require("../../../../assets/images/logo.png")}
                        style={styles.cardLogo}
                        resizeMode="contain"
                      />
              
              </View>

              <Pressable style={styles.pillBtn} onPress={() => {}}>
                <Text style={styles.pillBtnText}>See card details</Text>
              </Pressable>
            </View>
          </View>

          {/* Balance Card */}
          <View style={styles.balanceCard}>
            <View style={styles.balanceTopRow}>
              <Text style={styles.balanceTitle}>Black Pearl</Text>

              <View style={styles.badge}>
                <Text style={styles.badgeText}>Active</Text>
              </View>
            </View>

            <Text style={styles.balanceLabel}>Balance</Text>
            <Text style={styles.balanceValue}>$200,000 USD</Text>
          </View>

          {/* Deposit button */}
          <Pressable style={styles.primaryBtn} onPress={() => {}}>
            <Text style={styles.primaryBtnText}>Deposit</Text>
            <Text style={styles.primaryBtnIcon}>↑</Text>
          </Pressable>

          {/* Transactions header */}
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Transactions</Text>
            <Pressable style={styles.iconBtn} onPress={() => {}}>
              <Text style={styles.iconBtnText}>⌕</Text>
            </Pressable>
          </View>

          {/* Filters row */}
          <View style={styles.filtersRow}>
            <Pressable style={styles.filterChip} onPress={() => {}}>
              <Text style={styles.filterChipText}>Filter</Text>
              <Text style={styles.filterChipArrow}>⌄</Text>
            </Pressable>

            <Pressable style={styles.filterChip} onPress={() => {}}>
              <Text style={styles.filterChipText}>Select date</Text>
              <Text style={styles.filterChipArrow}>⌄</Text>
            </Pressable>
          </View>

          {/* Transactions list */}
          <View style={styles.txnList}>
            {transactions.map((t) => (
              <View key={t.id} style={styles.txnItem}>
                <View style={styles.txnLeft}>
                  <View style={styles.txnIcon} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.txnTitle}>{t.title}</Text>
                    <Text style={styles.txnSub}>{t.subtitle}</Text>
                  </View>
                </View>

                <View style={{ alignItems: "flex-end" }}>
                  <Text
                    style={[
                      styles.txnAmount,
                      t.positive ? styles.txnAmountPos : styles.txnAmountNeg,
                    ]}
                  >
                    {t.amount}
                  </Text>
                  <Text style={styles.txnTime}>{t.time}</Text>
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
  safe: { flex: 1, backgroundColor: "#000" },
  root: { flex: 1, backgroundColor: "#000" },

  content: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 30,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 6,
  },
  headerTitle: { color: "#fff", fontSize: 18, fontWeight: "600" },
  headerSub: { color: "rgba(255,255,255,0.55)", marginTop: 4 },

  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  iconBtnText: { color: "#fff", fontSize: 18, fontWeight: "700" },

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
    alignItems: "center",
    justifyContent: "center",
  },
  cardLogoText: { color: "#fff", fontSize: 28, fontWeight: "800" },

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

  cardPeek: {
    position: "absolute",
    top: 28,
    width: 54,
    height: 124,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },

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
  balanceTitle: { color: "#fff", fontSize: 26, fontWeight: "700" },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "rgba(255, 211, 105, 0.12)",
    borderWidth: 1,
    borderColor: "rgba(255, 211, 105, 0.22)",
  },
  badgeText: { color: "rgba(255, 211, 105, 0.95)", fontWeight: "700" },

  balanceLabel: { color: "rgba(255,255,255,0.55)", marginTop: 12 },
  balanceValue: { color: "#fff", fontSize: 34, fontWeight: "800", marginTop: 6 },

  primaryBtn: {
    marginTop: 14,
    height: 54,
    borderRadius: 14,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 10,
  },
  primaryBtnText: { color: "#000", fontWeight: "800", fontSize: 16 },
  primaryBtnIcon: { color: "#000", fontWeight: "900", fontSize: 18 },

  sectionHeaderRow: {
    marginTop: 22,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    color: "rgba(255,255,255,0.92)",
    fontSize: 28,
    fontWeight: "700",
  },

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
  txnTitle: { color: "#fff", fontWeight: "700", fontSize: 15 },
  txnSub: { color: "rgba(255,255,255,0.55)", marginTop: 3, fontSize: 12 },
  txnAmount: { fontWeight: "800", fontSize: 14 },
  txnAmountNeg: { color: "rgba(255,255,255,0.92)" },
  txnAmountPos: { color: "rgba(120, 255, 170, 0.95)" },
  txnTime: { color: "rgba(255,255,255,0.45)", marginTop: 4, fontSize: 12 },
});
