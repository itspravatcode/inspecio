// routes/auth.js
import express from "express";
import jwt from "jsonwebtoken";
import { inspectors, clients } from "../data.mjs";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "your_secret_key_here";

const generateToken = (user) => {
  const payload = { id: user.id, email: user.email, role: user.role };
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "1h" });
};



// Login Endpoint
router.post("/api/login", async (req, res) => {
  const { email, password, role } = req.body;
  if (!email || !password || !role) {
    return res.status(400).json({ message: "Missing email, password, or role." });
  }
  let user;
  if (role.toLowerCase() === "inspector") {
    user = inspectors.find(
      (inspector) => inspector.email === email && inspector.password === password
    );
  } else if (role.toLowerCase() === "client") {
    user = clients.find(
      (client) => client.email === email && client.password === password
    );
  } else {
   
    return res.status(400).json({ message: "Invalid role. Role must be 'inspector' or 'client'." });
  }
  if (!user) {

    return res.status(401).json({ message: "Invalid credentials." });
  }
  const token = generateToken({ ...user, role: role.toLowerCase() });
  res.json({ token, responseRole: role.toLowerCase(), id: user.id });
});

// Register Endpoint
router.post("/api/register", async (req, res) => {
  const { name, email, phone, address, password, role } = req.body;
  if (!name || !email || !phone || !address || !password || !role) {
    return res.status(400).json({ message: "Missing required fields." });
  }
  const userRole = role.toLowerCase();
  if (userRole === "inspector") {
    if (inspectors.find((inspector) => inspector.email === email)) {
      return res.status(400).json({ message: "Inspector with this email already exists." });
    }
    const newInspector = {
      id: inspectors.length + 1,
      name,
      email,
      phone,
      address,
      password,
      employeeNo: `EMP${("000" + (inspectors.length + 1)).slice(-3)}`,
      joiningDate: new Date().toISOString().split("T")[0],
      completedJobs: 0,
    };
    inspectors.push(newInspector);

    return res.status(201).json({
      message: "Inspector registered successfully.",
      inspector: newInspector,
    });
  } else if (userRole === "client") {
    if (clients.find((client) => client.email === email)) {
   
      return res.status(400).json({ message: "Client with this email already exists." });
    }
    const newClient = {
      id: clients.length + 1,
      name,
      email,
      phone,
      address,
      password,
      joiningDate: new Date().toISOString().split("T")[0],
      job: null,
    };
    clients.push(newClient);
    return res.status(201).json({
      message: "Client registered successfully.",
      client: newClient,
    });
  } else {
    return res.status(400).json({ message: "Invalid role. Role must be 'inspector' or 'client'." });
  }
});

// Edit User Endpoint
router.put("/api/edit-user", async (req, res) => {
  const { id, role, ...updates } = req.body;
  if (!id || !role) {
    return res.status(400).json({ message: "Missing id or role." });
  }
  const userRole = role.toLowerCase();
  if (userRole === "inspector") {
    const inspectorIndex = inspectors.findIndex((inspector) => inspector.id === id);
    if (inspectorIndex === -1) {
      return res.status(404).json({ message: "Inspector not found." });
    }
    inspectors[inspectorIndex] = { ...inspectors[inspectorIndex], ...updates };
    return res.status(200).json({
      message: "Inspector updated successfully.",
      inspector: inspectors[inspectorIndex],
    });
  } else if (userRole === "client") {
    const clientIndex = clients.findIndex((client) => client.id === id);
    if (clientIndex === -1) {
      return res.status(404).json({ message: "Client not found." });
    }
    clients[clientIndex] = { ...clients[clientIndex], ...updates };
    return res.status(200).json({
      message: "Client updated successfully.",
      client: clients[clientIndex],
    });
  } else {
    return res.status(400).json({ message: "Invalid role. Role must be 'inspector' or 'client'." });
  }
});

export default router;
