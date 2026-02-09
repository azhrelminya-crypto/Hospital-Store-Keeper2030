import React from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  Platform,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useApp } from "@/lib/app-context";
import Colors from "@/constants/colors";

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const { user, t, theme, rtl, items, activityLog } = useApp();
  const colors = Colors[theme];

  const totalItems = items.length;
  const lowStockItems = items.filter((i) => i.quantity > 0 && i.quantity <= i.minStock);
  const outOfStockItems = items.filter((i) => i.quantity === 0);
  const categories = new Set(items.map((i) => i.category));

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  const stats = [
    {
      label: t.dashboard.totalItems,
      value: totalItems,
      icon: "cube-outline" as const,
      color: colors.info,
      bg: colors.infoLight,
    },
    {
      label: t.dashboard.lowStock,
      value: lowStockItems.length,
      icon: "alert-circle-outline" as const,
      color: colors.warning,
      bg: colors.warningLight,
    },
    {
      label: t.dashboard.outOfStock,
      value: outOfStockItems.length,
      icon: "close-circle-outline" as const,
      color: colors.error,
      bg: colors.errorLight,
    },
    {
      label: t.dashboard.totalCategories,
      value: categories.size,
      icon: "layers-outline" as const,
      color: colors.success,
      bg: colors.successLight,
    },
  ];

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return rtl ? "الآن" : "Just now";
    if (mins < 60) return rtl ? `منذ ${mins} دقيقة` : `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return rtl ? `منذ ${hours} ساعة` : `${hours}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={theme === "dark" ? "light" : "dark"} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + webTopInset + 16,
            paddingBottom: insets.bottom + 100,
          },
        ]}
        contentInsetAdjustmentBehavior="automatic"
      >
        <View style={[styles.headerRow, { flexDirection: rtl ? "row-reverse" : "row" }]}>
          <View style={{ flex: 1 }}>
            <Text
              style={[
                styles.welcomeText,
                { color: colors.textSecondary, fontFamily: "Cairo_400Regular", textAlign: rtl ? "right" : "left" },
              ]}
            >
              {t.dashboard.welcome}, {user?.displayName}
            </Text>
            <Text style={[styles.headerTitle, { color: colors.text, fontFamily: "Cairo_700Bold", textAlign: rtl ? "right" : "left" }]}>
              {t.dashboard.title}
            </Text>
          </View>
          <LinearGradient
            colors={[colors.primary, colors.primaryLight]}
            style={styles.avatarGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Ionicons name="person" size={22} color="#FFF" />
          </LinearGradient>
        </View>

        <View style={styles.statsGrid}>
          {stats.map((stat, idx) => (
            <View key={idx} style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
              <View style={[styles.statIconWrap, { backgroundColor: stat.bg }]}>
                <Ionicons name={stat.icon} size={20} color={stat.color} />
              </View>
              <Text style={[styles.statValue, { color: colors.text, fontFamily: "Cairo_700Bold" }]}>
                {stat.value}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary, fontFamily: "Cairo_400Regular" }]} numberOfLines={1}>
                {stat.label}
              </Text>
            </View>
          ))}
        </View>

        <View style={[styles.sectionHeader, { flexDirection: rtl ? "row-reverse" : "row" }]}>
          <Text style={[styles.sectionTitle, { color: colors.text, fontFamily: "Cairo_700Bold" }]}>
            {t.dashboard.quickActions}
          </Text>
        </View>

        <View style={[styles.actionsRow, { flexDirection: rtl ? "row-reverse" : "row" }]}>
          <Pressable
            onPress={() => router.push("/item-form")}
            style={({ pressed }) => [styles.actionCard, { opacity: pressed ? 0.9 : 1 }]}
          >
            <LinearGradient
              colors={[colors.primary, colors.primaryLight]}
              style={styles.actionGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Ionicons name="add-circle" size={28} color="#FFF" />
              <Text style={[styles.actionText, { fontFamily: "Cairo_600SemiBold" }]}>
                {t.dashboard.addItem}
              </Text>
            </LinearGradient>
          </Pressable>
          <Pressable
            onPress={() => router.push("/(main)/alerts")}
            style={({ pressed }) => [styles.actionCard, { opacity: pressed ? 0.9 : 1 }]}
          >
            <LinearGradient
              colors={[colors.warning, "#E8A838"]}
              style={styles.actionGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Ionicons name="warning" size={28} color="#FFF" />
              <Text style={[styles.actionText, { fontFamily: "Cairo_600SemiBold" }]}>
                {t.dashboard.viewAlerts}
              </Text>
            </LinearGradient>
          </Pressable>
        </View>

        <View style={[styles.sectionHeader, { flexDirection: rtl ? "row-reverse" : "row" }]}>
          <Text style={[styles.sectionTitle, { color: colors.text, fontFamily: "Cairo_700Bold" }]}>
            {t.dashboard.recentActivity}
          </Text>
        </View>

        {activityLog.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
            <Ionicons name="time-outline" size={40} color={colors.textTertiary} />
            <Text style={[styles.emptyText, { color: colors.textTertiary, fontFamily: "Cairo_400Regular" }]}>
              {t.dashboard.noActivity}
            </Text>
          </View>
        ) : (
          <View style={[styles.activityCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
            {activityLog.slice(0, 8).map((log, idx) => (
              <View
                key={log.id}
                style={[
                  styles.activityItem,
                  idx < Math.min(activityLog.length, 8) - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border },
                  { flexDirection: rtl ? "row-reverse" : "row" },
                ]}
              >
                <View
                  style={[
                    styles.activityDot,
                    {
                      backgroundColor:
                        log.action === "added" ? colors.success : log.action === "deleted" ? colors.error : colors.info,
                    },
                  ]}
                />
                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      styles.activityText,
                      { color: colors.text, fontFamily: "Cairo_400Regular", textAlign: rtl ? "right" : "left" },
                    ]}
                    numberOfLines={1}
                  >
                    {log.userName}{" "}
                    <Text style={{ color: colors.textSecondary }}>
                      {log.action === "added" ? (rtl ? "أضاف" : "added") : 
                       log.action === "updated" ? (rtl ? "عدّل" : "updated") : 
                       log.action === "deleted" ? (rtl ? "حذف" : "deleted") : log.action}
                    </Text>{" "}
                    {log.itemName}
                  </Text>
                  <Text
                    style={[
                      styles.activityTime,
                      { color: colors.textTertiary, fontFamily: "Cairo_400Regular", textAlign: rtl ? "right" : "left" },
                    ]}
                  >
                    {formatTime(log.timestamp)}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingHorizontal: 20 },
  headerRow: { alignItems: "center", marginBottom: 24 },
  welcomeText: { fontSize: 14, marginBottom: 2 },
  headerTitle: { fontSize: 26 },
  avatarGradient: {
    width: 44,
    height: 44,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    width: "47%" as any,
    flexGrow: 1,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  statIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  statValue: { fontSize: 28, lineHeight: 32 },
  statLabel: { fontSize: 12, marginTop: 2 },
  sectionHeader: { alignItems: "center", marginBottom: 12 },
  sectionTitle: { fontSize: 18 },
  actionsRow: { gap: 12, marginBottom: 24 },
  actionCard: { flex: 1, borderRadius: 16, overflow: "hidden" },
  actionGradient: {
    paddingVertical: 24,
    alignItems: "center",
    gap: 8,
  },
  actionText: { color: "#FFF", fontSize: 13 },
  emptyCard: {
    padding: 40,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    gap: 12,
  },
  emptyText: { fontSize: 14 },
  activityCard: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  activityItem: {
    padding: 14,
    alignItems: "center",
    gap: 12,
  },
  activityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 6,
  },
  activityText: { fontSize: 14 },
  activityTime: { fontSize: 11, marginTop: 2 },
});
