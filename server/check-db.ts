import "dotenv/config";
import { db } from "./db";
import { users, inventoryItems } from "../shared/schema";

async function checkDatabase() {
  console.log("--- Database Connectivity Check ---");
  try {
    const allUsers = await db.select().from(users);
    console.log(`\n[Users Table] Found ${allUsers.length} records:`);
    allUsers.forEach(u => {
      console.log(`- ID: ${u.id} | Username: ${u.username} | Role: ${u.role} | Display: ${u.displayName}`);
    });

    const items = await db.select().from(inventoryItems);
    console.log(`\n[Inventory Table] Found ${items.length} records:`);
    if (items.length > 0) {
        console.log(`- Sample: ${items[0].name} (${items[0].quantity} ${items[0].unit})`);
    }

    console.log("\n--- Check Complete ---");
  } catch (error) {
    console.error("\n[Error connecting to database]:", error);
  } finally {
    process.exit(0);
  }
}

checkDatabase();
