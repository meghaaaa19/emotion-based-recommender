import axios from "axios";

const API_BASE = "http://localhost:8000/api";

export async function getRecommendation(emotion, mode="both") {
  const res = await axios.post(`${API_BASE}/recommend/`, { emotion, mode });
  return res.data;
}
