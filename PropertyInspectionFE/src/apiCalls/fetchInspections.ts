import axios from "axios";

export const fetchInspections = async () => {
  const { data } = await axios.get("/api/inspections"); // note the leading slash
  return Array.isArray(data) ? data : [];
};
export const fetchInspectionItems = async () => {
  const { data } = await axios.get("/api/inspection-items"); // note the leading slash
  return Array.isArray(data) ? data : [];
};


export const fetchPayment = async () => {
  const { data } = await axios.get('/api/payments');
  // If data is an array, return it. If data is an object with a jobs property, return that.
  return Array.isArray(data) ? data : [];
};