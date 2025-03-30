// routes/jobs.js
import express from "express";
import { jobs, jobImage, payment, inspection } from "../data.mjs";

const router = express.Router();

// Create Job Endpoint
router.post("/api/job/createjob", async (req, res) => {
  const {
    clientId,
    typeOfCheck,
    placesToBeChecked,
    jobLocation,
    jobImages,
    amount,
    paymentMethod,
  } = req.body;

  if (
    !clientId ||
    !typeOfCheck ||
    !jobLocation ||
    !jobLocation.gps ||
    !jobLocation.address ||
    !jobImages ||
    !Array.isArray(jobImages) ||
    !amount ||
    !paymentMethod
  ) {
    return res.status(400).json({ message: "Missing required fields." });
  }

  // Simulate payment verification delay
  await new Promise((resolve) => setTimeout(resolve, 1000));

  if (amount <= 0) {
    return res.status(400).json({ message: "Payment amount must be greater than 0." });
  }

  let finalPlaces;
  if (typeOfCheck.toLowerCase() === "premium") {
    finalPlaces = placesToBeChecked;
  } else {
    finalPlaces = "not mentioned";
  }

  const newJob = {
    id: jobs.length + 1,
    clientId,
    inspectorId: null,
    typeOfCheck,
    placesToBeChecked: finalPlaces,
    status: "on listing",
    acceptedDate: null,
    initialInspectionDate: null,
    finalInspectionDate: null,
    jobLocation,
    postedDate: new Date().toISOString().split("T")[0],
  };
  const newInspection = {
    id: inspection.length + 1,
    jobId: newJob.id,
    initialCheckStatus: null,
    finalCheckStatus: null,
  };

  const newPayment = {
    id: payment.length + 1,
    jobId: newJob.id,
    amount: amount,
    date: newJob.postedDate,
    paymentMethod: paymentMethod,
  };

  payment.push(newPayment);
  jobs.push(newJob);
  inspection.push(newInspection);

  jobImages.forEach((imageUrl) => {
    const newJobImage = { id: jobImage.length + 1, jobId: newJob.id, imageUrl };
    jobImage.push(newJobImage);
  });

  res.status(201).json(newJob);
});

// Accept Job Endpoint
router.patch("/api/jobs/:jobId/accept", async (req, res) => {
  const jobId = parseInt(req.params.jobId, 10);
  const { inspectorId } = req.body;

  if (!inspectorId) {
    return res.status(400).json({ message: "Missing inspectorId in request body." });
  }

  const jobIndex = jobs.findIndex((job) => job.id === jobId);
  if (jobIndex === -1) {
    return res.status(404).json({ message: "Job not found." });
  }

  if (jobs[jobIndex].inspectorId !== null) {
    return res.status(400).json({ message: "Job has already been accepted." });
  }

  jobs[jobIndex].inspectorId = inspectorId;
  jobs[jobIndex].status = "ongoing";
  jobs[jobIndex].acceptedDate = new Date().toISOString().split("T")[0];

  res.status(200).json({ message: "Job accepted successfully.", job: jobs[jobIndex] });
});

router.patch("/api/job/completedCheck", async (req, res) => {
    const { id, checkType, date } = req.body;
  
    // Validate required fields
    if (!id || !checkType || !date) {
      return res.status(400).json({ message: "Missing required fields." });
    }
  
    // Find the job with the given id
    const job = jobs.find(job => job.id === id);
    if (!job) {
      return res.status(404).json({ message: "Job not found." });
    }
  
    // Update based on the checkType value
    if (checkType === "initialInspection") {
      job.initialInspectionDate = date;
    } else if (checkType === "finalInspection") {
      job.finalInspectionDate = date;
    } else {
      return res.status(400).json({ message: "Invalid checkType. Use 'initialInspection' or 'finalInspection'." });
    }
  
    return res.status(200).json({ message: "Job updated successfully.", job });
  });


export default router;
