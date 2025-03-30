// routes/inspections.js
import express from "express";
import multer from "multer";
import fs from "fs";
import { v2 as cloudinary } from "cloudinary";
import { inspectionItems, inspection } from "../data.mjs";

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage });

// Add Inspection Item Endpoint
router.post("/api/add-inspection-item", upload.single("photo"), async (req, res) => {
  const inspectionId = Number(req.body.inspectionId);
  const { checkType, itemName, condition, description, remark } = req.body;

  if (
    isNaN(inspectionId) ||
    !checkType ||
    !itemName ||
    !condition ||
    !description ||
    !remark ||
    !req.file
  ) {
    return res.status(400).json({ message: "Missing required fields or invalid inspectionId." });
  }

  try {
    // Upload file to Cloudinary
    const uploadResult = await cloudinary.uploader.upload(req.file.path, {
      folder: "inspection-items",
    });
    // Remove local file after upload
    fs.unlink(req.file.path, (err) => {
      if (err) console.error("Error deleting file:", err);
    });

    const newInspectionItem = {
      id: inspectionItems.length ? inspectionItems[inspectionItems.length - 1].id + 1 : 1,
      inspectionId,
      checkType,
      itemName,
      condition,
      description,
      remark,
      photo: uploadResult.secure_url,
    };

    inspectionItems.push(newInspectionItem);
    res.status(201).json(newInspectionItem);
  } catch (error) {
    console.error("Cloudinary upload error:", error);
    res.status(500).json({ message: "Image upload failed.", error: error.message });
  }
});

// Get Inspections Endpoint
router.get("/api/inspections", (req, res) => {
  res.json(inspection);
});

// Get Inspection Items Endpoint
router.get("/api/inspection-items", (req, res) => {
  res.json(inspectionItems);
});

export default router;
