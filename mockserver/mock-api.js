// index.js
import express from "express";
import dotenv from "dotenv";
import { v2 as cloudinary } from "cloudinary";
import authRoutes from "./routes/auth.js";
import jobRoutes from "./routes/jobs.js";
import inspectionRoutes from "./routes/inspections.js";
import dataRoutes from "./routes/dataRoutes.js";

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const app = express();
const port = process.env.PORT || 3001;

app.use((req, res, next) => {
  setTimeout(() => next(), 3000);
});

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));

// Mount route modules
app.use(authRoutes);
app.use(jobRoutes);
app.use(inspectionRoutes);
app.use(dataRoutes);

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
