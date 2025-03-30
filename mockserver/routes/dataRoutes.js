// routes/dataRoutes.js
import express from "express";
import { inspectors, jobs, jobImage, clients,payment } from "../data.mjs";

const router = express.Router();

router.get("/api/inspectors", (req, res) => res.json(inspectors));
router.get("/api/jobs", (req, res) => res.json(jobs));
router.get("/api/job-image", (req, res) => res.json(jobImage));
router.get("/api/clients", (req, res) => res.json(clients));

router.get("/api/payments", (req, res) => res.json(payment));

export default router;
