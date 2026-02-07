import React, { useState, useMemo } from "react";
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  Pressable,
  TextInput,
  Alert,
  Platform,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useApp } from "@/lib/app-context";
import Colors from "@/constants/colors";

const CATEGORY_KEYS = ["all", "medicine", "equipment", "supplies", "instruments", "consumables", "chemicals", "other"] as const;

export default function InventoryScreen() {
  const insets = useSafeAreaInsets();
  const { t, theme, rtl, items, deleteItem, canAdd, canDelete, canEdit, language } = useApp();
  const colors = Colors[theme];
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const filteredItems = useMemo(() => {
    let filtered = items;
    if (selectedCategory !== "all") {
      filtered = filtered.filter((i) => i.category === selectedCategory);
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      filtered = filtered.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          i.nameAr.includes(q) ||
          i.location.toLowerCase().includes(q) ||
          i.supplier.toLowerCase().includes(q)
      );
    }
    return filtered;
  }, [items, search, selectedCategory]);

  const handleDelete = (id: string, name: string) => {
    if (Platform.OS === "web") {
      if (confirm(t.inventory.deleteConfirm)) {
        deleteItem(id).catch(console.error);
      }
    } else {
      Alert.alert(t.inventory.deleteItem, t.inventory.deleteConfirm, [
        { text: t.common.no, style: "cancel" },
        {
          text: t.common.yes,
          style: "destructive",
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            deleteItem(id).catch(console.error);
          },
        },
      ]);
    }
  };

  const getCategoryLabel = (key: string) => {
    if (key === "all") return t.inventory.allCategories;
    return (t.categories as any)[key] || key;
  };

  const getStockStatus = (qty: number, min: number) => {
    if (qty === 0) return { label: t.alerts.outOfStock, color: colors.error, bg: colors.errorLight };
    if (qty <= min) return { label: t.alerts.lowStock, color: colors.warning, bg: colors.warningLight };
    return null;
  };

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  const renderItem = ({ item }: { item: typeof items[0] }) => {
    const status = getStockStatus(item.quantity, item.minStock);
    const displayName = language === "ar" && item.nameAr ? item.nameAr : item.name;

    return (
      <Pressable
        onPress={() => {
          if (canEdit) {
            router.push({ pathname: "/item-form", params: { id: item.id } });
          }
        }}
        style={({ pressed }) => [
          styles.itemCard,
          {
            backgroundColor: colors.card,
            borderColor: colors.cardBorder,
            opacity: pressed ? 0.95 : 1,
          },
        ]}
      >
        <View style={[styles.itemHeader, { flexDirection: rtl ? "row-reverse" : "row" }]}>
          <View style={{ flex: 1 }}>
            <Text
              style={[
                styles.itemName,
                { color: colors.text, fontFamily: "Cairo_600SemiBold", textAlign: rtl ? "right" : "left" },
              ]}
              numberOfLines={1}
            >
              {displayName}
            </Text>
            <Text
              style={[
                styles.itemMeta,
                { color: colors.textSecondary, fontFamily: "Cairo_400Regular", textAlign: rtl ? "right" : "left" },
              ]}
            >
              {getCategoryLabel(item.category)} {" \u00B7 "} {item.location}
            </Text>
          </View>
          <View style={[styles.qtyBadge, { flexDirection: rtl ? "row-reverse" : "row" }]}>
            <Text style={[styles.qtyValue, { color: colors.text, fontFamily: "Cairo_700Bold" }]}>
              {item.quantity}
            </Text>
            <Text style={[styles.qtyUnit, { color: colors.textSecondary, fontFamily: "Cairo_400Regular" }]}>
              {(t.units as any)[item.unit] || item.unit}
            </Text>
          </View>
        </View>
        <View style={[styles.itemFooter, { flexDirection: rtl ? "row-reverse" : "row" }]}>
          {status && (
            <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
              <View style={[styles.statusDot, { backgroundColor: status.color }]} />
              <Text style={[styles.statusText, { color: status.color, fontFamily: "Cairo_600SemiBold" }]}>
                {status.label}
              </Text>
            </View>
          )}
          <View style={{ flex: 1 }} />
          {canDelete && (
            <Pressable
              onPress={() => handleDelete(item.id, item.name)}
              hitSlop={12}
            >
              <Ionicons name="trash-outline" size={18} color={colors.error} />
            </Pressable>
          )}
        </View>
      </Pressable>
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
        <View style={[styles.headerRow, { flexDirection: rtl ? "row-reverse" : "row" }]}>
          <Text style={[styles.title, { color: colors.text, fontFamily: "Cairo_700Bold" }]}>
            {t.inventory.title}
          </Text>
          {canAdd && (
            <Pressable
              onPress={() => router.push("/item-form")}
              style={({ pressed }) => [
                styles.addButton,
                { backgroundColor: colors.primary, opacity: pressed ? 0.9 : 1 },
              ]}
            >
              <Ionicons name="add" size={22} color="#FFF" />
            </Pressable>
          )}
        </View>
        <View
          style={[
            styles.searchBar,
            {
              backgroundColor: colors.inputBackground,
              borderColor: colors.inputBorder,
              flexDirection: rtl ? "row-reverse" : "row",
            },
          ]}
        >
          <Ionicons name="search" size={18} color={colors.textTertiary} />
          <TextInput
            style={[
              styles.searchInput,
              { color: colors.text, fontFamily: "Cairo_400Regular", textAlign: rtl ? "right" : "left" },
            ]}
            placeholder={t.inventory.searchPlaceholder}
            placeholderTextColor={colors.textTertiary}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch("")}>
              <Ionicons name="close-circle" size={18} color={colors.textTertiary} />
            </Pressable>
          )}
        </View>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={CATEGORY_KEYS}
          inverted={rtl}
          keyExtractor={(item) => item}
          contentContainerStyle={styles.categoryList}
          renderItem={({ item: cat }) => (
            <Pressable
              onPress={() => setSelectedCategory(cat)}
              style={[
                styles.categoryChip,
                {
                  backgroundColor: selectedCategory === cat ? colors.primary : colors.inputBackground,
                  borderColor: selectedCategory === cat ? colors.primary : colors.inputBorder,
                },
              ]}
            >
              <Text
                style={[
                  styles.categoryText,
                  {
                    color: selectedCategory === cat ? "#FFF" : colors.textSecondary,
                    fontFamily: "Cairo_600SemiBold",
                  },
                ]}
              >
                {getCategoryLabel(cat)}
              </Text>
            </Pressable>
          )}
        />
      </View>

      <FlatList
        data={filteredItems}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{
          padding: 16,
          paddingBottom: insets.bottom + 100,
        }}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="cube-outline" size={60} color={colors.textTertiary} />
            <Text style={[styles.emptyTitle, { color: colors.textSecondary, fontFamily: "Cairo_600SemiBold" }]}>
              {t.inventory.noItems}
            </Text>
            <Text style={[styles.emptySubtitle, { color: colors.textTertiary, fontFamily: "Cairo_400Regular" }]}>
              {t.inventory.addFirstItem}
            </Text>
          </View>
        }
        scrollEnabled={filteredItems.length > 0}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  headerRow: { alignItems: "center", marginBottom: 12 },
  title: { fontSize: 26, flex: 1 },
  addButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  searchBar: {
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    height: 44,
    gap: 8,
    marginBottom: 12,
  },
  searchInput: { flex: 1, fontSize: 14, height: 44 },
  categoryList: { gap: 8, paddingBottom: 4 },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  categoryText: { fontSize: 12 },
  itemCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
  },
  itemHeader: { alignItems: "flex-start", gap: 12, marginBottom: 8 },
  itemName: { fontSize: 15 },
  itemMeta: { fontSize: 12, marginTop: 2 },
  qtyBadge: { alignItems: "baseline", gap: 4 },
  qtyValue: { fontSize: 22, lineHeight: 26 },
  qtyUnit: { fontSize: 11 },
  itemFooter: { alignItems: "center", gap: 8 },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 11 },
  emptyState: { alignItems: "center", paddingTop: 80, gap: 8 },
  emptyTitle: { fontSize: 16 },
  emptySubtitle: { fontSize: 13 },
});
