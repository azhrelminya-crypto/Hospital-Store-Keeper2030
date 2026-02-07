import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  ScrollView,
  Alert,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useApp, type UserRole } from "@/lib/app-context";
import Colors from "@/constants/colors";

const ROLES: { key: UserRole; icon: keyof typeof MaterialCommunityIcons.glyphMap }[] = [
  { key: "admin", icon: "shield-crown" },
  { key: "warehouse_manager", icon: "warehouse" },
  { key: "storekeeper", icon: "clipboard-check" },
  { key: "user", icon: "account" },
];

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { user, login, t, theme, language, rtl, isLoading } = useApp();
  const colors = Colors[theme];
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [selectedRole, setSelectedRole] = useState<UserRole>("admin");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  useEffect(() => {
    if (user && !isLoading) {
      router.replace("/(main)");
    }
  }, [user, isLoading]);

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (user) return null;

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) {
      setError(t.common.required);
      return;
    }
    setLoggingIn(true);
    setError("");
    try {
      const success = await login(username.trim(), password.trim(), selectedRole);
      if (success) {
        router.replace("/(main)");
      } else {
        setError(t.auth.invalidCredentials);
      }
    } catch (e) {
      setError(t.auth.invalidCredentials);
    } finally {
      setLoggingIn(false);
    }
  };

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={theme === "dark" ? "light" : "dark"} />
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingTop: insets.top + webTopInset + 40,
              paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 20),
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headerSection}>
            <LinearGradient
              colors={[colors.primary, colors.primaryLight]}
              style={styles.iconCircle}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <MaterialCommunityIcons name="hospital-building" size={40} color="#FFF" />
            </LinearGradient>
            <Text style={[styles.appTitle, { color: colors.text, fontFamily: "Cairo_700Bold" }]}>
              {t.app.hospitalName}
            </Text>
            <Text style={[styles.appSubtitle, { color: colors.textSecondary, fontFamily: "Cairo_400Regular" }]}>
              {t.auth.loginSubtitle}
            </Text>
          </View>

          <View style={[styles.formCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.sectionLabel, { color: colors.textSecondary, fontFamily: "Cairo_600SemiBold", textAlign: rtl ? "right" : "left" }]}>
              {t.auth.selectRole}
            </Text>
            <View style={[styles.roleRow, { flexDirection: rtl ? "row-reverse" : "row" }]}>
              {ROLES.map((role) => (
                <Pressable
                  key={role.key}
                  onPress={() => setSelectedRole(role.key)}
                  style={[
                    styles.roleChip,
                    {
                      backgroundColor: selectedRole === role.key ? colors.primary : colors.inputBackground,
                      borderColor: selectedRole === role.key ? colors.primary : colors.inputBorder,
                    },
                  ]}
                >
                  <MaterialCommunityIcons
                    name={role.icon}
                    size={18}
                    color={selectedRole === role.key ? "#FFF" : colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.roleText,
                      {
                        color: selectedRole === role.key ? "#FFF" : colors.textSecondary,
                        fontFamily: "Cairo_600SemiBold",
                      },
                    ]}
                    numberOfLines={1}
                  >
                    {t.roles[role.key]}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.inputGroup}>
              <View
                style={[
                  styles.inputWrapper,
                  {
                    backgroundColor: colors.inputBackground,
                    borderColor: colors.inputBorder,
                    flexDirection: rtl ? "row-reverse" : "row",
                  },
                ]}
              >
                <Ionicons name="person-outline" size={20} color={colors.textTertiary} style={styles.inputIcon} />
                <TextInput
                  style={[
                    styles.input,
                    {
                      color: colors.text,
                      fontFamily: "Cairo_400Regular",
                      textAlign: rtl ? "right" : "left",
                    },
                  ]}
                  placeholder={t.auth.username}
                  placeholderTextColor={colors.textTertiary}
                  value={username}
                  onChangeText={(text) => {
                    setUsername(text);
                    setError("");
                  }}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
              <View
                style={[
                  styles.inputWrapper,
                  {
                    backgroundColor: colors.inputBackground,
                    borderColor: colors.inputBorder,
                    flexDirection: rtl ? "row-reverse" : "row",
                  },
                ]}
              >
                <Ionicons name="lock-closed-outline" size={20} color={colors.textTertiary} style={styles.inputIcon} />
                <TextInput
                  style={[
                    styles.input,
                    {
                      color: colors.text,
                      fontFamily: "Cairo_400Regular",
                      textAlign: rtl ? "right" : "left",
                    },
                  ]}
                  placeholder={t.auth.password}
                  placeholderTextColor={colors.textTertiary}
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text);
                    setError("");
                  }}
                  secureTextEntry={!showPassword}
                />
                <Pressable onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
                  <Ionicons
                    name={showPassword ? "eye-off-outline" : "eye-outline"}
                    size={20}
                    color={colors.textTertiary}
                  />
                </Pressable>
              </View>
            </View>

            {!!error && (
              <View style={[styles.errorBanner, { backgroundColor: colors.errorLight }]}>
                <Ionicons name="alert-circle" size={16} color={colors.error} />
                <Text style={[styles.errorText, { color: colors.error, fontFamily: "Cairo_400Regular" }]}>
                  {error}
                </Text>
              </View>
            )}

            <Pressable
              onPress={handleLogin}
              disabled={loggingIn}
              style={({ pressed }) => [
                styles.loginButton,
                { opacity: pressed ? 0.9 : 1 },
              ]}
            >
              <LinearGradient
                colors={[colors.primary, colors.primaryDark]}
                style={styles.loginGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                {loggingIn ? (
                  <ActivityIndicator color="#FFF" size="small" />
                ) : (
                  <>
                    <Text style={[styles.loginButtonText, { fontFamily: "Cairo_700Bold" }]}>
                      {t.auth.loginButton}
                    </Text>
                    <Ionicons name={rtl ? "arrow-back" : "arrow-forward"} size={20} color="#FFF" />
                  </>
                )}
              </LinearGradient>
            </Pressable>
          </View>

          <Text style={[styles.hint, { color: colors.textTertiary, fontFamily: "Cairo_400Regular" }]}>
            {language === "ar" ? "المستخدم: admin | كلمة المرور: admin123" : "Username: admin | Password: admin123"}
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  keyboardView: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingHorizontal: 24 },
  headerSection: { alignItems: "center", marginBottom: 32 },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  appTitle: { fontSize: 22, textAlign: "center", marginBottom: 4 },
  appSubtitle: { fontSize: 14, textAlign: "center" },
  formCard: {
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  sectionLabel: { fontSize: 13, marginBottom: 10, textTransform: "uppercase" as const, letterSpacing: 0.5 },
  roleRow: { flexWrap: "wrap", gap: 8, marginBottom: 20 },
  roleChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    gap: 6,
  },
  roleText: { fontSize: 11 },
  inputGroup: { gap: 12, marginBottom: 16 },
  inputWrapper: {
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    height: 52,
  },
  inputIcon: { marginRight: 8 },
  input: { flex: 1, fontSize: 15, height: 52 },
  eyeButton: { padding: 8 },
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 10,
    gap: 8,
    marginBottom: 12,
  },
  errorText: { fontSize: 13, flex: 1 },
  loginButton: { borderRadius: 14, overflow: "hidden" },
  loginGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 52,
    gap: 8,
  },
  loginButtonText: { color: "#FFF", fontSize: 16 },
  hint: { textAlign: "center", fontSize: 12, marginTop: 20 },
});
