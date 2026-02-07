import { db } from "./db";
import { users, inventoryItems } from "@shared/schema";
import { eq } from "drizzle-orm";

const DEFAULT_USERS = [
  { username: "admin", password: "admin123", role: "admin", displayName: "Administrator" },
  { username: "manager", password: "manager123", role: "warehouse_manager", displayName: "Warehouse Manager" },
  { username: "keeper", password: "keeper123", role: "storekeeper", displayName: "Store Keeper" },
  { username: "user", password: "user123", role: "user", displayName: "Staff User" },
];

const SEED_ITEMS = [
  { name: "Surgical Gloves (Latex)", nameAr: "قفازات جراحية (لاتكس)", category: "supplies", quantity: 250, unit: "boxes", minStock: 100, location: "Shelf A-1", supplier: "MedSupply Co.", notes: "" },
  { name: "Paracetamol 500mg", nameAr: "باراسيتامول 500 ملغ", category: "medicine", quantity: 45, unit: "boxes", minStock: 50, location: "Shelf B-3", supplier: "PharmaCorp", notes: "Reorder needed" },
  { name: "IV Drip Set", nameAr: "مجموعة تنقيط وريدي", category: "equipment", quantity: 0, unit: "sets", minStock: 20, location: "Shelf C-2", supplier: "HealthTech Ltd.", notes: "Urgent restock" },
  { name: "Cotton Bandage Rolls", nameAr: "لفات ضمادات قطنية", category: "consumables", quantity: 180, unit: "rolls", minStock: 50, location: "Shelf A-4", supplier: "MedSupply Co.", notes: "" },
  { name: "Surgical Scissors", nameAr: "مقص جراحي", category: "instruments", quantity: 12, unit: "pieces", minStock: 10, location: "Shelf D-1", supplier: "SurgEquip", notes: "" },
  { name: "Ethanol 70%", nameAr: "إيثانول 70%", category: "chemicals", quantity: 8, unit: "liters", minStock: 15, location: "Shelf E-2", supplier: "ChemWorld", notes: "Handle with care" },
  { name: "Syringe 5ml", nameAr: "محقنة 5 مل", category: "consumables", quantity: 500, unit: "pieces", minStock: 200, location: "Shelf A-2", supplier: "MedSupply Co.", notes: "" },
  { name: "Blood Pressure Monitor", nameAr: "جهاز قياس ضغط الدم", category: "equipment", quantity: 5, unit: "pieces", minStock: 3, location: "Shelf D-3", supplier: "HealthTech Ltd.", notes: "" },
];

export async function seedDatabase() {
  const existingUsers = await db.select().from(users);
  if (existingUsers.length === 0) {
    console.log("Seeding users...");
    await db.insert(users).values(DEFAULT_USERS);
    console.log("Users seeded successfully");
  }

  const existingItems = await db.select().from(inventoryItems);
  if (existingItems.length === 0) {
    console.log("Seeding inventory items...");
    await db.insert(inventoryItems).values(SEED_ITEMS);
    console.log("Inventory items seeded successfully");
  }
}
