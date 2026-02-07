import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { I18nManager } from "react-native";
import { getTranslations, isRTL, type Language, type TranslationKeys } from "./i18n";
import { apiRequest, getApiUrl } from "./query-client";
import { fetch } from "expo/fetch";

export type UserRole = "admin" | "warehouse_manager" | "storekeeper" | "user";
export type ThemeMode = "light" | "dark";

export interface User {
  id: string;
  username: string;
  role: UserRole;
  displayName: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  nameAr: string;
  category: string;
  quantity: number;
  unit: string;
  minStock: number;
  location: string;
  supplier: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  itemName: string;
  userName: string;
  timestamp: string;
}

interface AppContextValue {
  user: User | null;
  login: (username: string, password: string, role: UserRole) => Promise<boolean>;
  logout: () => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  t: TranslationKeys;
  rtl: boolean;
  items: InventoryItem[];
  addItem: (item: Omit<InventoryItem, "id" | "createdAt" | "updatedAt">) => Promise<void>;
  updateItem: (id: string, item: Partial<InventoryItem>) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  activityLog: ActivityLog[];
  canEdit: boolean;
  canDelete: boolean;
  canAdd: boolean;
  isLoading: boolean;
  refreshData: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

const STORAGE_KEYS = {
  USER: "@wms_user",
  LANGUAGE: "@wms_language",
  THEME: "@wms_theme",
};

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [language, setLanguageState] = useState<Language>("en");
  const [theme, setThemeState] = useState<ThemeMode>("light");
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [activityLog, setActivityLog] = useState<ActivityLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchItems = useCallback(async () => {
    try {
      const baseUrl = getApiUrl();
      const res = await fetch(new URL("/api/inventory", baseUrl).toString());
      if (res.ok) {
        const data = await res.json();
        setItems(data);
      }
    } catch (e) {
      console.error("Failed to fetch inventory", e);
    }
  }, []);

  const fetchActivity = useCallback(async () => {
    try {
      const baseUrl = getApiUrl();
      const res = await fetch(new URL("/api/activity", baseUrl).toString());
      if (res.ok) {
        const data = await res.json();
        setActivityLog(data);
      }
    } catch (e) {
      console.error("Failed to fetch activity", e);
    }
  }, []);

  const refreshData = useCallback(async () => {
    await Promise.all([fetchItems(), fetchActivity()]);
  }, [fetchItems, fetchActivity]);

  useEffect(() => {
    loadPreferences();
  }, []);

  async function loadPreferences() {
    try {
      const [savedUser, savedLang, savedTheme] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.USER),
        AsyncStorage.getItem(STORAGE_KEYS.LANGUAGE),
        AsyncStorage.getItem(STORAGE_KEYS.THEME),
      ]);

      if (savedUser) setUser(JSON.parse(savedUser));
      if (savedLang) setLanguageState(savedLang as Language);
      if (savedTheme) setThemeState(savedTheme as ThemeMode);

      await Promise.all([fetchItems(), fetchActivity()]);
    } catch (e) {
      console.error("Failed to load preferences", e);
    } finally {
      setIsLoading(false);
    }
  }

  async function login(username: string, password: string, role: UserRole): Promise<boolean> {
    try {
      const res = await apiRequest("POST", "/api/auth/login", { username, password });
      const userData = await res.json();
      const newUser: User = {
        id: userData.id,
        username: userData.username,
        role: userData.role as UserRole,
        displayName: userData.displayName,
      };
      setUser(newUser);
      await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(newUser));
      await refreshData();
      return true;
    } catch (e) {
      console.error("Login failed", e);
      return false;
    }
  }

  function logout() {
    setUser(null);
    AsyncStorage.removeItem(STORAGE_KEYS.USER);
  }

  function setLanguage(lang: Language) {
    setLanguageState(lang);
    const rtl = isRTL(lang);
    I18nManager.forceRTL(rtl);
    AsyncStorage.setItem(STORAGE_KEYS.LANGUAGE, lang);
  }

  function setTheme(newTheme: ThemeMode) {
    setThemeState(newTheme);
    AsyncStorage.setItem(STORAGE_KEYS.THEME, newTheme);
  }

  async function addItem(item: Omit<InventoryItem, "id" | "createdAt" | "updatedAt">) {
    try {
      await apiRequest("POST", "/api/inventory", item);
      await apiRequest("POST", "/api/activity", {
        action: "added",
        itemName: item.name,
        userName: user?.displayName || "Unknown",
      });
      await refreshData();
    } catch (e) {
      console.error("Failed to add item", e);
    }
  }

  async function updateItem(id: string, updates: Partial<InventoryItem>) {
    try {
      const res = await apiRequest("PUT", `/api/inventory/${id}`, updates);
      const updated = await res.json();
      await apiRequest("POST", "/api/activity", {
        action: "updated",
        itemName: updated.name,
        userName: user?.displayName || "Unknown",
      });
      await refreshData();
    } catch (e) {
      console.error("Failed to update item", e);
    }
  }

  async function deleteItem(id: string) {
    try {
      const itemName = items.find((i) => i.id === id)?.name || "Item";
      await apiRequest("DELETE", `/api/inventory/${id}`);
      await apiRequest("POST", "/api/activity", {
        action: "deleted",
        itemName,
        userName: user?.displayName || "Unknown",
      });
      await refreshData();
    } catch (e) {
      console.error("Failed to delete item", e);
    }
  }

  const t = getTranslations(language);
  const rtl = isRTL(language);

  const canEdit = user?.role === "admin" || user?.role === "warehouse_manager" || user?.role === "storekeeper";
  const canDelete = user?.role === "admin" || user?.role === "warehouse_manager";
  const canAdd = user?.role === "admin" || user?.role === "warehouse_manager" || user?.role === "storekeeper";

  const value = useMemo(
    () => ({
      user,
      login,
      logout,
      language,
      setLanguage,
      theme,
      setTheme,
      t,
      rtl,
      items,
      addItem,
      updateItem,
      deleteItem,
      activityLog,
      canEdit,
      canDelete,
      canAdd,
      isLoading,
      refreshData,
    }),
    [user, language, theme, items, activityLog, isLoading]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}
