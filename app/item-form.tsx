import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useApp } from "@/lib/app-context";
import Colors from "@/constants/colors";

const CATEGORY_OPTIONS = ["medicine", "equipment", "supplies", "instruments", "consumables", "chemicals", "other"];
const UNIT_OPTIONS = ["pieces", "boxes", "bottles", "packs", "rolls", "liters", "kg", "sets"];

export default function ItemFormScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { t, theme, rtl, items, addItem, updateItem, canAdd, canEdit, language } = useApp();
  const colors = Colors[theme];
  const isEdit = !!id;
  const existingItem = isEdit ? items.find((i) => i.id === id) : null;

  const [name, setName] = useState(existingItem?.name || "");
  const [nameAr, setNameAr] = useState(existingItem?.nameAr || "");
  const [category, setCategory] = useState(existingItem?.category || "medicine");
  const [quantity, setQuantity] = useState(existingItem?.quantity?.toString() || "");
  const [unit, setUnit] = useState(existingItem?.unit || "pieces");
  const [minStock, setMinStock] = useState(existingItem?.minStock?.toString() || "");
  const [location, setLocation] = useState(existingItem?.location || "");
  const [supplier, setSupplier] = useState(existingItem?.supplier || "");
  const [notes, setNotes] = useState(existingItem?.notes || "");
  const [errors, setErrors] = useState<Record<string, boolean>>({});

  const validate = () => {
    const newErrors: Record<string, boolean> = {};
    if (!name.trim()) newErrors.name = true;
    if (!quantity.trim() || isNaN(Number(quantity))) newErrors.quantity = true;
    if (!minStock.trim() || isNaN(Number(minStock))) newErrors.minStock = true;
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    const itemData = {
      name: name.trim(),
      nameAr: nameAr.trim(),
      category,
      quantity: parseInt(quantity, 10),
      unit,
      minStock: parseInt(minStock, 10),
      location: location.trim(),
      supplier: supplier.trim(),
      notes: notes.trim(),
    };

    try {
      if (isEdit && id) {
        await updateItem(id, itemData);
      } else {
        await addItem(itemData);
      }
      router.back();
    } catch (e) {
      console.error("Save failed", e);
    }
  };

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  const renderField = (
    label: string,
    value: string,
    onChange: (text: string) => void,
    options?: { error?: boolean; keyboardType?: any; multiline?: boolean; placeholder?: string }
  ) => (
    <View style={styles.fieldGroup}>
      <Text style={[styles.fieldLabel, { color: colors.textSecondary, fontFamily: "Cairo_600SemiBold", textAlign: rtl ? "right" : "left" }]}>
        {label}
      </Text>
      <TextInput
        style={[
          styles.fieldInput,
          {
            backgroundColor: colors.inputBackground,
            borderColor: options?.error ? colors.error : colors.inputBorder,
            color: colors.text,
            fontFamily: "Cairo_400Regular",
            textAlign: rtl ? "right" : "left",
          },
          options?.multiline && styles.multilineInput,
        ]}
        value={value}
        onChangeText={(text) => {
          onChange(text);
          if (options?.error) {
            setErrors((prev) => ({ ...prev }));
          }
        }}
        placeholder={options?.placeholder}
        placeholderTextColor={colors.textTertiary}
        keyboardType={options?.keyboardType || "default"}
        multiline={options?.multiline}
        numberOfLines={options?.multiline ? 3 : 1}
      />
      {options?.error && (
        <Text style={[styles.errorMsg, { color: colors.error, fontFamily: "Cairo_400Regular" }]}>
          {t.common.required}
        </Text>
      )}
    </View>
  );

  const renderPicker = (
    label: string,
    options: string[],
    selected: string,
    onSelect: (val: string) => void,
    labelMap: (key: string) => string
  ) => (
    <View style={styles.fieldGroup}>
      <Text style={[styles.fieldLabel, { color: colors.textSecondary, fontFamily: "Cairo_600SemiBold", textAlign: rtl ? "right" : "left" }]}>
        {label}
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[styles.pickerRow, { flexDirection: rtl ? "row-reverse" : "row" }]}>
        {options.map((opt) => (
          <Pressable
            key={opt}
            onPress={() => onSelect(opt)}
            style={[
              styles.pickerChip,
              {
                backgroundColor: selected === opt ? colors.primary : colors.inputBackground,
                borderColor: selected === opt ? colors.primary : colors.inputBorder,
              },
            ]}
          >
            <Text
              style={[
                styles.pickerText,
                {
                  color: selected === opt ? "#FFF" : colors.textSecondary,
                  fontFamily: "Cairo_600SemiBold",
                },
              ]}
            >
              {labelMap(opt)}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + webTopInset + 8,
            backgroundColor: colors.surface,
            borderBottomColor: colors.border,
            flexDirection: rtl ? "row-reverse" : "row",
          },
        ]}
      >
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Ionicons name={rtl ? "arrow-forward" : "arrow-back"} size={24} color={colors.text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.text, fontFamily: "Cairo_700Bold", flex: 1, textAlign: rtl ? "right" : "left" }]}>
          {isEdit ? t.inventory.editItem : t.inventory.addItem}
        </Text>
        <Pressable
          onPress={handleSave}
          style={({ pressed }) => [
            styles.saveButton,
            { backgroundColor: colors.primary, opacity: pressed ? 0.9 : 1 },
          ]}
        >
          <Ionicons name="checkmark" size={20} color="#FFF" />
        </Pressable>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={90}
      >
        <ScrollView
          contentContainerStyle={[styles.formContent, { paddingBottom: insets.bottom + 40 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {renderField(t.inventory.itemName + " (English)", name, setName, { error: errors.name })}
          {renderField(t.inventory.itemName + " (العربية)", nameAr, setNameAr)}

          {renderPicker(
            t.inventory.category,
            CATEGORY_OPTIONS,
            category,
            setCategory,
            (key) => (t.categories as any)[key] || key
          )}

          <View style={[styles.row, { flexDirection: rtl ? "row-reverse" : "row" }]}>
            <View style={{ flex: 1 }}>
              {renderField(t.inventory.quantity, quantity, setQuantity, {
                error: errors.quantity,
                keyboardType: "numeric",
              })}
            </View>
            <View style={{ flex: 1 }}>
              {renderField(t.inventory.minStock, minStock, setMinStock, {
                error: errors.minStock,
                keyboardType: "numeric",
              })}
            </View>
          </View>

          {renderPicker(
            t.inventory.unit,
            UNIT_OPTIONS,
            unit,
            setUnit,
            (key) => (t.units as any)[key] || key
          )}

          {renderField(t.inventory.location, location, setLocation)}
          {renderField(t.inventory.supplier, supplier, setSupplier)}
          {renderField(t.inventory.notes, notes, setNotes, { multiline: true })}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    gap: 12,
  },
  headerTitle: { fontSize: 18 },
  saveButton: {
    width: 36,
    height: 36,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  formContent: { padding: 20 },
  fieldGroup: { marginBottom: 18 },
  fieldLabel: { fontSize: 13, marginBottom: 6, paddingHorizontal: 2 },
  fieldInput: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    height: 48,
    fontSize: 15,
  },
  multilineInput: { height: 90, paddingTop: 12, textAlignVertical: "top" },
  errorMsg: { fontSize: 11, marginTop: 4, paddingHorizontal: 2 },
  pickerRow: { gap: 8 },
  pickerChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  pickerText: { fontSize: 12 },
  row: { gap: 12 },
});
