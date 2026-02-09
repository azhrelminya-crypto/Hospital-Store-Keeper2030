import React, { useState, useCallback } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  Alert,
  Platform,
  RefreshControl,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useApp, User, UserRole } from "@/lib/app-context";
import { apiRequest, getApiUrl } from "@/lib/query-client";
import { fetch } from "expo/fetch";
import Colors from "@/constants/colors";

export default function UsersListScreen() {
  const insets = useSafeAreaInsets();
  const { t, theme, rtl, language, user: currentUser } = useApp();
  const colors = Colors[theme];
  
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    if (!currentUser) {
      console.log("[UsersList] No currentUser found, skipping fetch");
      return;
    }
    
    setIsLoading(true);
    setFetchError(null);
    
    try {
      const baseUrl = getApiUrl();
      const url = new URL("/api/users", baseUrl);
      url.searchParams.append("requesterId", currentUser.id);
      
      console.log(`[UsersList] Fetching from: ${url.toString()}`);
      
      const res = await fetch(url.toString(), { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        console.log(`[UsersList] Successfully fetched ${data.length} users`);
        setUsers(data);
      } else {
        const errText = await res.text();
        console.error("[UsersList] Server returned error:", res.status, errText);
        setFetchError(`Error ${res.status}: ${errText}`);
      }
    } catch (e) {
      console.error("[UsersList] Network error:", e);
      setFetchError(language === "ar" ? "خطأ في الاتصال بالسيرفر" : "Network error connecting to server");
    } finally {
      setIsLoading(false);
    }
  }, [currentUser, language]);

  useFocusEffect(
    useCallback(() => {
      fetchUsers();
    }, [fetchUsers])
  );

  const handleDeleteUser = (userId: string, username: string) => {
    if (userId === currentUser?.id) {
      Alert.alert(t.common.error, "You cannot delete yourself");
      return;
    }

    const performDelete = async () => {
      try {
        const baseUrl = getApiUrl();
        const url = new URL(`/api/users/${userId}`, baseUrl);
        url.searchParams.append("requesterId", currentUser?.id || "");
        
        const res = await fetch(url.toString(), { 
          method: "DELETE",
          credentials: "include"
        });
        if (res.ok) {
          Alert.alert(t.common.success, t.common.success);
          fetchUsers();
        } else {
          const err = await res.text();
          Alert.alert(t.common.error, err || "Failed to delete user");
        }
      } catch (e) {
        console.error("Delete user error", e);
      }
    };

    if (Platform.OS === "web") {
      if (confirm(t.settings.deleteUserConfirm)) {
        performDelete();
      }
    } else {
      Alert.alert(t.settings.deleteUser, t.settings.deleteUserConfirm, [
        { text: t.common.no, style: "cancel" },
        { text: t.common.yes, style: "destructive", onPress: performDelete },
      ]);
    }
  };

  const webTopInset = Platform.OS === "web" ? 67 : 0;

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
          {t.settings.usersList}
        </Text>
        <Pressable
          onPress={() => router.push("/add-user")}
          style={({ pressed }) => [
            styles.addButton,
            { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 },
          ]}
        >
          <Ionicons name="person-add" size={20} color="#FFF" />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 20 }]}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={fetchUsers} colors={[colors.primary]} />
        }
      >
        {fetchError ? (
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
            <Text style={[styles.errorText, { color: colors.error, fontFamily: "Cairo_600SemiBold" }]}>
              {fetchError}
            </Text>
            <Pressable 
              onPress={fetchUsers}
              style={[styles.retryButton, { backgroundColor: colors.primary }]}
            >
              <Text style={{ color: "#FFF", fontFamily: "Cairo_700Bold" }}>
                {language === "ar" ? "إعادة المحاولة" : "Retry"}
              </Text>
            </Pressable>
          </View>
        ) : users.length === 0 && !isLoading ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="people-outline" size={64} color={colors.textTertiary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary, fontFamily: "Cairo_600SemiBold" }]}>
              {language === "ar" ? "لا يوجد مستخدمين لعرضهم" : "No users to display"}
            </Text>
          </View>
        ) : (
          users.map((u) => (
            <View key={u.id} style={[styles.userCard, { backgroundColor: colors.card, borderColor: colors.cardBorder, flexDirection: rtl ? "row-reverse" : "row" }]}>
              <View style={[styles.avatar, { backgroundColor: u.role === "admin" ? colors.errorLight : colors.primaryLight }]}>
                <Ionicons 
                  name={u.role === "admin" ? "shield-checkmark" : "person"} 
                  size={24} 
                  color={u.role === "admin" ? colors.error : colors.primary} 
                />
              </View>
              
              <View style={[styles.userInfo, { alignItems: rtl ? "flex-end" : "flex-start" }]}>
                <Text style={[styles.userName, { color: colors.text, fontFamily: "Cairo_700Bold" }]}>
                  {u.displayName}
                </Text>
                <Text style={[styles.userHandle, { color: colors.textSecondary, fontFamily: "Cairo_400Regular" }]}>
                  @{u.username}
                </Text>
                <View style={[styles.roleBadge, { backgroundColor: colors.background, flexDirection: rtl ? "row-reverse" : "row" }]}>
                  <Text style={[styles.roleText, { color: colors.textSecondary, fontFamily: "Cairo_600SemiBold" }]}>
                    {t.roles[u.role as UserRole]}
                  </Text>
                </View>
              </View>

              <View style={[styles.actions, { flexDirection: rtl ? "row-reverse" : "row" }]}>
                <Pressable
                  onPress={() => router.push({ pathname: "/add-user", params: { id: u.id } })}
                  style={styles.actionButton}
                >
                  <Ionicons name="pencil" size={20} color={colors.primary} />
                </Pressable>
                <Pressable
                  onPress={() => handleDeleteUser(u.id, u.username)}
                  style={styles.actionButton}
                >
                  <Ionicons name="trash-outline" size={20} color={colors.error} />
                </Pressable>
              </View>
            </View>
          ))
        )}
      </ScrollView>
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
  addButton: {
    width: 36,
    height: 36,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  content: { padding: 16, gap: 12 },
  userCard: {
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    gap: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  userInfo: { flex: 1, gap: 2 },
  userName: { fontSize: 16 },
  userHandle: { fontSize: 13 },
  roleBadge: {
    marginTop: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    alignSelf: "flex-start",
  },
  roleText: { fontSize: 11 },
  actions: { gap: 8 },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyContainer: {
    padding: 40,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  emptyText: {
    fontSize: 16,
    textAlign: "center",
  },
  errorContainer: {
    padding: 40,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  retryButton: {
    marginTop: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
});
