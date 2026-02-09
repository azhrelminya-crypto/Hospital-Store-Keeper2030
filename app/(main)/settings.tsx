import React from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  Switch,
  Alert,
  Platform,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useApp } from "@/lib/app-context";
import Colors from "@/constants/colors";

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { user, t, theme, setTheme, language, setLanguage, rtl, logout } = useApp();
  const colors = Colors[theme];
  const isDark = theme === "dark";

  const handleLogout = () => {
    if (Platform.OS === "web") {
      if (confirm(t.settings.logoutConfirm)) {
        logout();
        router.replace("/");
      }
    } else {
      Alert.alert(t.settings.logout, t.settings.logoutConfirm, [
        { text: t.common.no, style: "cancel" },
        {
          text: t.common.yes,
          style: "destructive",
          onPress: () => {
            logout();
            router.replace("/");
          },
        },
      ]);
    }
  };

  const toggleTheme = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setTheme(isDark ? "light" : "dark");
  };

  const toggleLanguage = (lang: "en" | "ar") => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setLanguage(lang);
  };

  const webTopInset = Platform.OS === "web" ? 67 : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? "light" : "dark"} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + webTopInset + 12,
            paddingBottom: insets.bottom + 100,
          },
        ]}
        contentInsetAdjustmentBehavior="automatic"
      >
        <Text style={[styles.title, { color: colors.text, fontFamily: "Cairo_700Bold", textAlign: rtl ? "right" : "left" }]}>
          {t.settings.title}
        </Text>

        <View style={[styles.profileCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <View style={[styles.profileAvatar, { backgroundColor: colors.primary }]}>
            <Ionicons name="person" size={28} color="#FFF" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.profileName, { color: colors.text, fontFamily: "Cairo_700Bold", textAlign: rtl ? "right" : "left" }]}>
              {user?.displayName}
            </Text>
            <Text style={[styles.profileRole, { color: colors.textSecondary, fontFamily: "Cairo_400Regular", textAlign: rtl ? "right" : "left" }]}>
              {t.roles[user?.role || "user"]}
            </Text>
          </View>
        </View>

        <Text style={[styles.sectionLabel, { color: colors.textSecondary, fontFamily: "Cairo_600SemiBold", textAlign: rtl ? "right" : "left" }]}>
          {t.settings.appearance}
        </Text>
        <View style={[styles.settingsGroup, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <View style={[styles.settingRow, { flexDirection: rtl ? "row-reverse" : "row" }]}>
            <View style={[styles.settingIcon, { backgroundColor: isDark ? "#3A3040" : "#F0E6FF" }]}>
              <Ionicons name={isDark ? "moon" : "sunny"} size={18} color={isDark ? "#C084FC" : "#F59E0B"} />
            </View>
            <Text style={[styles.settingLabel, { color: colors.text, fontFamily: "Cairo_600SemiBold", flex: 1, textAlign: rtl ? "right" : "left" }]}>
              {isDark ? t.settings.darkMode : t.settings.lightMode}
            </Text>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: colors.inputBorder, true: colors.primaryLight }}
              thumbColor="#FFF"
            />
          </View>
        </View>

        <Text style={[styles.sectionLabel, { color: colors.textSecondary, fontFamily: "Cairo_600SemiBold", textAlign: rtl ? "right" : "left" }]}>
          {t.settings.language}
        </Text>
        <View style={[styles.settingsGroup, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <Pressable
            onPress={() => toggleLanguage("en")}
            style={[
              styles.settingRow,
              { flexDirection: rtl ? "row-reverse" : "row" },
              { borderBottomWidth: 1, borderBottomColor: colors.border },
            ]}
          >
            <View style={[styles.settingIcon, { backgroundColor: "#DBEAFE" }]}>
              <Text style={{ fontSize: 16 }}>EN</Text>
            </View>
            <Text style={[styles.settingLabel, { color: colors.text, fontFamily: "Cairo_600SemiBold", flex: 1, textAlign: rtl ? "right" : "left" }]}>
              {t.settings.english}
            </Text>
            {language === "en" && <Ionicons name="checkmark-circle" size={22} color={colors.primary} />}
          </Pressable>
          <Pressable
            onPress={() => toggleLanguage("ar")}
            style={[styles.settingRow, { flexDirection: rtl ? "row-reverse" : "row" }]}
          >
            <View style={[styles.settingIcon, { backgroundColor: "#D1FAE5" }]}>
              <Text style={{ fontSize: 16 }}>AR</Text>
            </View>
            <Text style={[styles.settingLabel, { color: colors.text, fontFamily: "Cairo_600SemiBold", flex: 1, textAlign: rtl ? "right" : "left" }]}>
              {t.settings.arabic}
            </Text>
            {language === "ar" && <Ionicons name="checkmark-circle" size={22} color={colors.primary} />}
          </Pressable>
        </View>

        {user?.role === "admin" && (
          <>
            <Text style={[styles.sectionLabel, { color: colors.textSecondary, fontFamily: "Cairo_600SemiBold", textAlign: rtl ? "right" : "left" }]}>
              {t.settings.userManagement}
            </Text>
            <View style={[styles.settingsGroup, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
              <Pressable
                onPress={() => router.push("/users-list")}
                style={[
                  styles.settingRow,
                  { flexDirection: rtl ? "row-reverse" : "row" },
                  { borderBottomWidth: 1, borderBottomColor: colors.border },
                ]}
              >
                <View style={[styles.settingIcon, { backgroundColor: "#E0F2FE" }]}>
                  <Ionicons name="people-outline" size={18} color="#0284C7" />
                </View>
                <Text style={[styles.settingLabel, { color: colors.text, fontFamily: "Cairo_600SemiBold", flex: 1, textAlign: rtl ? "right" : "left" }]}>
                  {t.settings.usersList}
                </Text>
                <Ionicons name={rtl ? "chevron-back" : "chevron-forward"} size={18} color={colors.textTertiary} />
              </Pressable>
              <Pressable
                onPress={() => router.push("/add-user")}
                style={[styles.settingRow, { flexDirection: rtl ? "row-reverse" : "row" }]}
              >
                <View style={[styles.settingIcon, { backgroundColor: "#E0F2FE" }]}>
                  <Ionicons name="person-add-outline" size={18} color="#0284C7" />
                </View>
                <Text style={[styles.settingLabel, { color: colors.text, fontFamily: "Cairo_600SemiBold", flex: 1, textAlign: rtl ? "right" : "left" }]}>
                  {t.settings.addUser}
                </Text>
                <Ionicons name={rtl ? "chevron-back" : "chevron-forward"} size={18} color={colors.textTertiary} />
              </Pressable>
            </View>
          </>
        )}

        <Text style={[styles.sectionLabel, { color: colors.textSecondary, fontFamily: "Cairo_600SemiBold", textAlign: rtl ? "right" : "left" }]}>
          {t.settings.account}
        </Text>
        <View style={[styles.settingsGroup, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <Pressable
            onPress={handleLogout}
            style={[styles.settingRow, { flexDirection: rtl ? "row-reverse" : "row" }]}
          >
            <View style={[styles.settingIcon, { backgroundColor: colors.errorLight }]}>
              <Ionicons name="log-out-outline" size={18} color={colors.error} />
            </View>
            <Text style={[styles.settingLabel, { color: colors.error, fontFamily: "Cairo_600SemiBold", flex: 1, textAlign: rtl ? "right" : "left" }]}>
              {t.settings.logout}
            </Text>
            <Ionicons name={rtl ? "chevron-back" : "chevron-forward"} size={18} color={colors.textTertiary} />
          </Pressable>
        </View>

        <View style={styles.aboutSection}>
          <MaterialCommunityIcons name="hospital-building" size={24} color={colors.textTertiary} />
          <Text style={[styles.aboutText, { color: colors.textTertiary, fontFamily: "Cairo_400Regular" }]}>
            {t.app.name}
          </Text>
          <Text style={[styles.versionText, { color: colors.textTertiary, fontFamily: "Cairo_400Regular" }]}>
            {t.settings.version} 1.0.0
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingHorizontal: 20 },
  title: { fontSize: 26, marginBottom: 20 },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 14,
    marginBottom: 28,
  },
  profileAvatar: {
    width: 52,
    height: 52,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  profileName: { fontSize: 17 },
  profileRole: { fontSize: 13, marginTop: 2 },
  sectionLabel: {
    fontSize: 12,
    textTransform: "uppercase" as const,
    letterSpacing: 0.5,
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  settingsGroup: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 24,
  },
  settingRow: {
    alignItems: "center",
    padding: 14,
    gap: 12,
  },
  settingIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  settingLabel: { fontSize: 15 },
  aboutSection: {
    alignItems: "center",
    paddingTop: 20,
    gap: 6,
  },
  aboutText: { fontSize: 14 },
  versionText: { fontSize: 12 },
});
