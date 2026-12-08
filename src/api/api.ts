import axios from "axios";

const BASE_URL = `${process.env.EXPO_PUBLIC_BASE_URL}/api`;

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

export default api;
