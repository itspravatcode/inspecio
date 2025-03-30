import axios from "axios";

export const fetchInspectors = async () => {
    const { data } = await axios.get('/api/inspectors');
    return Array.isArray(data) ? data:[];
  };

