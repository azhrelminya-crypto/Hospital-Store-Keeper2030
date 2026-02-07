import type { Express } from "express";
import { createServer, type Server } from "node:http";
import { storage } from "./storage";

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
      }

      const user = await storage.getUserByUsername(username);
      if (!user || user.password !== password) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      return res.json({
        id: user.id,
        username: user.username,
        role: user.role,
        displayName: user.displayName,
      });
    } catch (error) {
      console.error("Login error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/inventory", async (_req, res) => {
    try {
      const items = await storage.getInventoryItems();
      return res.json(items);
    } catch (error) {
      console.error("Get inventory error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/inventory/:id", async (req, res) => {
    try {
      const item = await storage.getInventoryItem(req.params.id);
      if (!item) {
        return res.status(404).json({ message: "Item not found" });
      }
      return res.json(item);
    } catch (error) {
      console.error("Get item error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/inventory", async (req, res) => {
    try {
      const item = await storage.createInventoryItem(req.body);
      return res.status(201).json(item);
    } catch (error) {
      console.error("Create item error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put("/api/inventory/:id", async (req, res) => {
    try {
      const item = await storage.updateInventoryItem(req.params.id, req.body);
      if (!item) {
        return res.status(404).json({ message: "Item not found" });
      }
      return res.json(item);
    } catch (error) {
      console.error("Update item error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete("/api/inventory/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteInventoryItem(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Item not found" });
      }
      return res.json({ success: true });
    } catch (error) {
      console.error("Delete item error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/activity", async (_req, res) => {
    try {
      const logs = await storage.getActivityLogs();
      return res.json(logs);
    } catch (error) {
      console.error("Get activity error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/activity", async (req, res) => {
    try {
      const log = await storage.createActivityLog(req.body);
      return res.status(201).json(log);
    } catch (error) {
      console.error("Create activity error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
