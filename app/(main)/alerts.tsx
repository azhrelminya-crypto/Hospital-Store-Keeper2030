import React, { useMemo } from "react";
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { useApp } from "@/lib/app-context";
import Colors from "@/constants/colors";

export default function AlertsScreen() {
  const insets = useSafeAreaInsets();
  const { t, theme, rtl, items, language } = useApp();
  const colors = Colors[theme];

  const alertItems = useMemo(() => {
    return items
      .filter((i) => i.quantity <= i.minStock)
      .sort((a, b) => a.quantity - b.quantity);
  }, [items]);

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  const renderAlertItem = ({ item }: { item: typeof items[0] }) => {
    const isOutOfStock = item.quantity === 0;
    const statusColor = isOutOfStock ? colors.error : colors.warning;
    const statusBg = isOutOfStock ? colors.errorLight : colors.warningLight;
    const statusLabel = isOutOfStock ? t.alerts.outOfStock : t.alerts.lowStock;
    const displayName = language === "ar" && item.nameAr ? item.nameAr : item.name;

    return (
      <View style={[styles.alertCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        <View style={[styles.alertIndicator, { backgroundColor: statusColor }]} />
        <View style={styles.alertContent}>
          <View style={[styles.alertHeader, { flexDirection: rtl ? "row-reverse" : "row" }]}>
            <View style={{ flex: 1 }}>
              <Text
                style={[
                  styles.alertName,
                  { color: colors.text, fontFamily: "Cairo_600SemiBold", textAlign: rtl ? "right" : "left" },
                ]}
                numberOfLines={1}
              >
                {displayName}
              </Text>
              <Text
                style={[
                  styles.alertLocation,
                  { color: colors.textSecondary, fontFamily: "Cairo_400Regular", textAlign: rtl ? "right" : "left" },
                ]}
              >
                {item.location}
              </Text>
            </View>
            <View style={[styles.alertBadge, { backgroundColor: statusBg }]}>
              <Ionicons
                name={isOutOfStock ? "close-circle" : "alert-circle"}
                size={14}
                color={statusColor}
              />
              <Text style={[styles.alertBadgeText, { color: statusColor, fontFamily: "Cairo_600SemiBold" }]}>
                {statusLabel}
              </Text>
            </View>
          </View>
          <View style={[styles.stockRow, { flexDirection: rtl ? "row-reverse" : "row" }]}>
            <View style={styles.stockInfo}>
              <Text style={[styles.stockLabel, { color: colors.textTertiary, fontFamily: "Cairo_400Regular", textAlign: rtl ? "right" : "left" }]}>
                {t.alerts.currentStock}
              </Text>
              <Text style={[styles.stockValue, { color: statusColor, fontFamily: "Cairo_700Bold" }]}>
                {item.quantity}
              </Text>
            </View>
            <View style={[styles.stockDivider, { backgroundColor: colors.border }]} />
            <View style={styles.stockInfo}>
              <Text style={[styles.stockLabel, { color: colors.textTertiary, fontFamily: "Cairo_400Regular", textAlign: rtl ? "right" : "left" }]}>
                {t.alerts.minRequired}
              </Text>
              <Text style={[styles.stockValue, { color: colors.text, fontFamily: "Cairo_700Bold" }]}>
                {item.minStock}
              </Text>
            </View>
            <View style={{ flex: 1 }} />
            <View style={styles.progressBarContainer}>
              <View
                style={[
                  styles.progressBarBg,
                  { backgroundColor: colors.surfaceSecondary },
                ]}
              >
                <View
                  style={[
                    styles.progressBarFill,
                    {
                      backgroundColor: statusColor,
                      width: `${Math.min((item.quantity / Math.max(item.minStock, 1)) * 100, 100)}%`,
                    },
                  ]}
                />
              </View>
            </View>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={theme === "dark" ? "light" : "dark"} />
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + webTopInset + 12,
            backgroundColor: colors.surface,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Text style={[styles.title, { color: colors.text, fontFamily: "Cairo_700Bold", textAlign: rtl ? "right" : "left" }]}>
          {t.alerts.title}
        </Text>
        {alertItems.length > 0 && (
          <View style={[styles.summaryBadge, { backgroundColor: colors.errorLight }]}>
            <Ionicons name="alert-circle" size={14} color={colors.error} />
            <Text style={[styles.summaryText, { color: colors.error, fontFamily: "Cairo_600SemiBold" }]}>
              {alertItems.length} {t.alerts.itemsNeedAttention}
            </Text>
          </View>
        )}
      </View>

      <FlatList
        data={alertItems}
        keyExtractor={(item) => item.id}
        renderItem={renderAlertItem}
        contentContainerStyle={{
          padding: 16,
          paddingBottom: insets.bottom + 100,
        }}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="checkmark-circle-outline" size={60} color={colors.success} />
            <Text style={[styles.emptyTitle, { color: colors.text, fontFamily: "Cairo_600SemiBold" }]}>
              {t.alerts.noAlerts}
            </Text>
          </View>
        }
        scrollEnabled={alertItems.length > 0}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  title: { fontSize: 26, marginBottom: 8 },
  summaryBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    gap: 6,
  },
  summaryText: { fontSize: 12 },
  alertCard: {
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: "row",
    overflow: "hidden",
  },
  alertIndicator: { width: 4 },
  alertContent: { flex: 1, padding: 14 },
  alertHeader: { alignItems: "flex-start", gap: 8, marginBottom: 10 },
  alertName: { fontSize: 15 },
  alertLocation: { fontSize: 12, marginTop: 2 },
  alertBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  alertBadgeText: { fontSize: 11 },
  stockRow: { alignItems: "center", gap: 16 },
  stockInfo: {},
  stockLabel: { fontSize: 10, marginBottom: 2 },
  stockValue: { fontSize: 18 },
  stockDivider: { width: 1, height: 30 },
  progressBarContainer: { flex: 1, justifyContent: "center" },
  progressBarBg: { height: 6, borderRadius: 3, overflow: "hidden" },
  progressBarFill: { height: 6, borderRadius: 3 },
  emptyState: { alignItems: "center", paddingTop: 120, gap: 12 },
  emptyTitle: { fontSize: 16 },
});
