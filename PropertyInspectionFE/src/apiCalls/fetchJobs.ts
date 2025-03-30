// In apiCalls/fetchJobs.ts
import axios from "axios";
import { Job, UpdateJobInput } from "../types/Job";

export const fetchJobs = async () => {
  const { data } = await axios.get('/api/jobs');
  // If data is an array, return it. If data is an object with a jobs property, return that.
  if (Array.isArray(data)) {
    return data;
  } else if (data && Array.isArray(data.jobs)) {
    return data.jobs;
  } else {
    return [];
  }
};
export const fetchJobImages = async () => {
  const { data } = await axios.get('/api/job-image');
  // If data is an array, return it. If data is an object with a jobs property, return that.
  if (Array.isArray(data)) {
    return data;
  } else if (data && Array.isArray(data.jobs)) {
    return data.jobs;
  } else {
    return [];
  }
};

export const updateJob = async (updateData: UpdateJobInput): Promise<Job> => {
  const response = await axios.patch('/api/job/completedCheck', updateData);
  return response.data;
};


