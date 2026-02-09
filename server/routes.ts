import type { Express } from "express";
import { createServer, type Server } from "node:http";
import { storage } from "./storage";

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/ping", (_req, res) => {
    res.json({ message: "pong", timestamp: new Date().toISOString() });
  });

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

  app.post("/api/users", async (req, res) => {
    try {
      const { requesterId, ...userData } = req.body;
      if (!requesterId) {
        return res.status(401).json({ message: "Unauthorized: Requester ID is missing" });
      }

      const requester = await storage.getUser(requesterId);
      if (!requester || requester.role !== "admin") {
        return res.status(403).json({ message: "Forbidden: Only admins can create users" });
      }

      const existingUser = await storage.getUserByUsername(userData.username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }

      const newUser = await storage.createUser(userData);
      return res.status(201).json(newUser);
    } catch (error) {
      console.error("Create user error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/users", async (req, res) => {
    try {
      const requesterId = req.query.requesterId as string;
      console.log(`[GET /api/users] Request received with requesterId: ${requesterId}`);

      if (!requesterId) {
        console.warn("[GET /api/users] Missing requesterId");
        return res.status(401).json({ message: "Unauthorized: Requester ID is missing" });
      }

      const requester = await storage.getUser(requesterId);
      if (!requester) {
        console.warn(`[GET /api/users] Requester not found for ID: ${requesterId}`);
        return res.status(403).json({ message: "Forbidden: User not found" });
      }

      if (requester.role !== "admin") {
        console.warn(`[GET /api/users] User ${requester.username} is not an admin (Role: ${requester.role})`);
        return res.status(403).json({ message: "Forbidden: Only admins can view users" });
      }

      const users = await storage.getUsers();
      console.log(`[GET /api/users] Returning ${users.length} users`);
      return res.json(users);
    } catch (error) {
      console.error("Get users error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put("/api/users/:id", async (req, res) => {
    try {
      const { requesterId, ...userData } = req.body;
      if (!requesterId) {
        return res.status(401).json({ message: "Unauthorized: Requester ID is missing" });
      }

      const requester = await storage.getUser(requesterId);
      if (!requester || requester.role !== "admin") {
        return res.status(403).json({ message: "Forbidden: Only admins can update users" });
      }

      const updated = await storage.updateUser(req.params.id, userData);
      if (!updated) {
        return res.status(404).json({ message: "User not found" });
      }
      return res.json(updated);
    } catch (error) {
      console.error("Update user error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete("/api/users/:id", async (req, res) => {
    try {
      const requesterId = req.query.requesterId as string;
      if (!requesterId) {
        return res.status(401).json({ message: "Unauthorized: Requester ID is missing" });
      }

      const requester = await storage.getUser(requesterId);
      if (!requester || requester.role !== "admin") {
        return res.status(403).json({ message: "Forbidden: Only admins can delete users" });
      }

      const success = await storage.deleteUser(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "User not found" });
      }
      return res.json({ success: true });
    } catch (error) {
      console.error("Delete user error:", error);
      return res.status(500).json({ message: "Internal server error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
