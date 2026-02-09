import React, { useState } from "react";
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
import { useApp, UserRole, User } from "@/lib/app-context";
import { apiRequest, getApiUrl } from "@/lib/query-client";
import { fetch } from "expo/fetch";
import Colors from "@/constants/colors";

const ROLE_OPTIONS: UserRole[] = ["admin", "warehouse_manager", "storekeeper", "user"];

export default function AddUserScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { t, theme, rtl, user: currentUser } = useApp();
  const colors = Colors[theme];

  const isEdit = !!id;
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [role, setRole] = useState<UserRole>("user");
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(isEdit);

  React.useEffect(() => {
    if (isEdit && currentUser) {
      const fetchUser = async () => {
        try {
          const baseUrl = getApiUrl();
          const url = new URL("/api/users", baseUrl);
          url.searchParams.append("requesterId", currentUser.id);
          const res = await fetch(url.toString(), { credentials: "include" });
          if (res.ok) {
            const users: User[] = await res.json();
            const user = users.find(u => u.id === id);
            if (user) {
              setUsername(user.username);
              setDisplayName(user.displayName);
              setRole(user.role as UserRole);
            }
          }
        } catch (e) {
          console.error("Fetch user error", e);
        } finally {
          setIsLoading(false);
        }
      };
      fetchUser();
    }
  }, [id, isEdit, currentUser]);

  const validate = () => {
    const newErrors: Record<string, boolean> = {};
    if (!username.trim()) newErrors.username = true;
    if (!isEdit && !password.trim()) newErrors.password = true;
    if (!displayName.trim()) newErrors.displayName = true;
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    if (!currentUser || currentUser.role !== "admin") {
      Alert.alert(t.common.error, "Only admins can perform this action");
      return;
    }

    setIsSubmitting(true);
    try {
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      const payload: any = {
        requesterId: currentUser.id,
        username: username.trim(),
        displayName: displayName.trim(),
        role: role,
      };

      if (password.trim()) {
        payload.password = password.trim();
      }

      if (isEdit) {
        await apiRequest("PUT", `/api/users/${id}`, payload);
      } else {
        await apiRequest("POST", "/api/users", payload);
      }

      Alert.alert(t.common.success, t.common.success);
      router.back();
    } catch (e: any) {
      console.error("Save user failed", e);
      Alert.alert(t.common.error, e.message || "Failed to save user");
    } finally {
      setIsSubmitting(false);
    }
  };

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  const renderField = (
    label: string,
    value: string,
    onChange: (text: string) => void,
    options?: { error?: boolean; secure?: boolean; placeholder?: string }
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
        ]}
        value={value}
        onChangeText={onChange}
        placeholder={options?.placeholder}
        placeholderTextColor={colors.textTertiary}
        secureTextEntry={options?.secure}
        autoCapitalize="none"
      />
      {options?.error && (
        <Text style={[styles.errorMsg, { color: colors.error, fontFamily: "Cairo_400Regular" }]}>
          {t.common.required}
        </Text>
      )}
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
          {isEdit ? t.settings.editUser : t.settings.addUser}
        </Text>
        <Pressable
          onPress={handleSave}
          disabled={isSubmitting || isLoading}
          style={({ pressed }) => [
            styles.saveButton,
            { backgroundColor: colors.primary, opacity: (pressed || isSubmitting || isLoading) ? 0.7 : 1 },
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
          {renderField(t.auth.username, username, setUsername, { error: errors.username })}
          {renderField(t.auth.password, password, setPassword, { error: errors.password, secure: true })}
          {renderField(t.settings.displayName, displayName, setDisplayName, { error: errors.displayName })}

          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, { color: colors.textSecondary, fontFamily: "Cairo_600SemiBold", textAlign: rtl ? "right" : "left" }]}>
              {t.settings.role}
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[styles.pickerRow, { flexDirection: rtl ? "row-reverse" : "row" }]}>
              {ROLE_OPTIONS.map((opt) => (
                <Pressable
                  key={opt}
                  onPress={() => setRole(opt)}
                  style={[
                    styles.pickerChip,
                    {
                      backgroundColor: role === opt ? colors.primary : colors.inputBackground,
                      borderColor: role === opt ? colors.primary : colors.inputBorder,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.pickerText,
                      {
                        color: role === opt ? "#FFF" : colors.textSecondary,
                        fontFamily: "Cairo_600SemiBold",
                      },
                    ]}
                  >
                    {t.roles[opt]}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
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
  errorMsg: { fontSize: 11, marginTop: 4, paddingHorizontal: 2 },
  pickerRow: { gap: 8 },
  pickerChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  pickerText: { fontSize: 12 },
});
