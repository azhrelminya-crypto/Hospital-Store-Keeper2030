import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { I18nManager } from "react-native";
import { getTranslations, isRTL, type Language, type TranslationKeys } from "./i18n";

export type UserRole = "admin" | "warehouse_manager" | "storekeeper" | "user";
export type ThemeMode = "light" | "dark";

export interface User {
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
  user: string;
  timestamp: string;
}

interface AppContextValue {
  user: User | null;
  login: (username: string, password: string, role: UserRole) => boolean;
  logout: () => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  t: TranslationKeys;
  rtl: boolean;
  items: InventoryItem[];
  addItem: (item: Omit<InventoryItem, "id" | "createdAt" | "updatedAt">) => void;
  updateItem: (id: string, item: Partial<InventoryItem>) => void;
  deleteItem: (id: string) => void;
  activityLog: ActivityLog[];
  canEdit: boolean;
  canDelete: boolean;
  canAdd: boolean;
  isLoading: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

const STORAGE_KEYS = {
  USER: "@wms_user",
  LANGUAGE: "@wms_language",
  THEME: "@wms_theme",
  ITEMS: "@wms_items",
  ACTIVITY: "@wms_activity",
};

const DEFAULT_USERS: Record<string, { password: string; displayName: string }> = {
  admin: { password: "admin123", displayName: "Administrator" },
  manager: { password: "manager123", displayName: "Warehouse Manager" },
  keeper: { password: "keeper123", displayName: "Store Keeper" },
  user: { password: "user123", displayName: "Staff User" },
};

const SEED_ITEMS: InventoryItem[] = [
  {
    id: "1",
    name: "Surgical Gloves (Latex)",
    nameAr: "قفازات جراحية (لاتكس)",
    category: "supplies",
    quantity: 250,
    unit: "boxes",
    minStock: 100,
    location: "Shelf A-1",
    supplier: "MedSupply Co.",
    notes: "",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "2",
    name: "Paracetamol 500mg",
    nameAr: "باراسيتامول 500 ملغ",
    category: "medicine",
    quantity: 45,
    unit: "boxes",
    minStock: 50,
    location: "Shelf B-3",
    supplier: "PharmaCorp",
    notes: "Reorder needed",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "3",
    name: "IV Drip Set",
    nameAr: "مجموعة تنقيط وريدي",
    category: "equipment",
    quantity: 0,
    unit: "sets",
    minStock: 20,
    location: "Shelf C-2",
    supplier: "HealthTech Ltd.",
    notes: "Urgent restock",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "4",
    name: "Cotton Bandage Rolls",
    nameAr: "لفات ضمادات قطنية",
    category: "consumables",
    quantity: 180,
    unit: "rolls",
    minStock: 50,
    location: "Shelf A-4",
    supplier: "MedSupply Co.",
    notes: "",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "5",
    name: "Surgical Scissors",
    nameAr: "مقص جراحي",
    category: "instruments",
    quantity: 12,
    unit: "pieces",
    minStock: 10,
    location: "Shelf D-1",
    supplier: "SurgEquip",
    notes: "",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "6",
    name: "Ethanol 70%",
    nameAr: "إيثانول 70%",
    category: "chemicals",
    quantity: 8,
    unit: "liters",
    minStock: 15,
    location: "Shelf E-2",
    supplier: "ChemWorld",
    notes: "Handle with care",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "7",
    name: "Syringe 5ml",
    nameAr: "محقنة 5 مل",
    category: "consumables",
    quantity: 500,
    unit: "pieces",
    minStock: 200,
    location: "Shelf A-2",
    supplier: "MedSupply Co.",
    notes: "",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "8",
    name: "Blood Pressure Monitor",
    nameAr: "جهاز قياس ضغط الدم",
    category: "equipment",
    quantity: 5,
    unit: "pieces",
    minStock: 3,
    location: "Shelf D-3",
    supplier: "HealthTech Ltd.",
    notes: "",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [language, setLanguageState] = useState<Language>("en");
  const [theme, setThemeState] = useState<ThemeMode>("light");
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [activityLog, setActivityLog] = useState<ActivityLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadPreferences();
  }, []);

  async function loadPreferences() {
    try {
      const [savedUser, savedLang, savedTheme, savedItems, savedActivity] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.USER),
        AsyncStorage.getItem(STORAGE_KEYS.LANGUAGE),
        AsyncStorage.getItem(STORAGE_KEYS.THEME),
        AsyncStorage.getItem(STORAGE_KEYS.ITEMS),
        AsyncStorage.getItem(STORAGE_KEYS.ACTIVITY),
      ]);

      if (savedUser) setUser(JSON.parse(savedUser));
      if (savedLang) setLanguageState(savedLang as Language);
      if (savedTheme) setThemeState(savedTheme as ThemeMode);
      if (savedItems) {
        setItems(JSON.parse(savedItems));
      } else {
        setItems(SEED_ITEMS);
        await AsyncStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(SEED_ITEMS));
      }
      if (savedActivity) setActivityLog(JSON.parse(savedActivity));
    } catch (e) {
      console.error("Failed to load preferences", e);
      setItems(SEED_ITEMS);
    } finally {
      setIsLoading(false);
    }
  }

  function login(username: string, password: string, role: UserRole): boolean {
    const userConfig = DEFAULT_USERS[username];
    if (userConfig && userConfig.password === password) {
      const newUser: User = { username, role, displayName: userConfig.displayName };
      setUser(newUser);
      AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(newUser));
      return true;
    }
    return false;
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

  function generateId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  }

  function addActivityEntry(action: string, itemName: string) {
    const entry: ActivityLog = {
      id: generateId(),
      action,
      itemName,
      user: user?.displayName || "Unknown",
      timestamp: new Date().toISOString(),
    };
    const updated = [entry, ...activityLog].slice(0, 50);
    setActivityLog(updated);
    AsyncStorage.setItem(STORAGE_KEYS.ACTIVITY, JSON.stringify(updated));
  }

  function addItem(item: Omit<InventoryItem, "id" | "createdAt" | "updatedAt">) {
    const newItem: InventoryItem = {
      ...item,
      id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const updated = [...items, newItem];
    setItems(updated);
    AsyncStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(updated));
    addActivityEntry("added", item.name);
  }

  function updateItem(id: string, updates: Partial<InventoryItem>) {
    const updated = items.map((item) =>
      item.id === id ? { ...item, ...updates, updatedAt: new Date().toISOString() } : item
    );
    setItems(updated);
    AsyncStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(updated));
    const itemName = updated.find((i) => i.id === id)?.name || "Item";
    addActivityEntry("updated", itemName);
  }

  function deleteItem(id: string) {
    const itemName = items.find((i) => i.id === id)?.name || "Item";
    const updated = items.filter((item) => item.id !== id);
    setItems(updated);
    AsyncStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(updated));
    addActivityEntry("deleted", itemName);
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
