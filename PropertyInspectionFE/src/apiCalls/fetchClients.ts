import axios from "axios";

export const fetchClients = async () => {
  const { data } = await axios.get("/api/clients"); // note the leading slash
  return Array.isArray(data) ? data : [];
};
