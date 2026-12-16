// import axios from "axios";
// import { API_BASE_URL } from "../config";

// const api = axios.create({
//   baseURL: API_BASE_URL,
// });

// api.interceptors.request.use((config) => {
//   const clientId = localStorage.getItem("clientId");
//   const token =
//     localStorage.getItem("token") || localStorage.getItem("adminToken");

//   if (clientId) config.headers["x-client-id"] = clientId;
//   if (token) config.headers["Authorization"] = `Bearer ${token}`;

//   return config;
// });

// export default api;


import axios from "axios";
import { API_BASE_URL } from "../config";

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use((config) => {
  const clientId = localStorage.getItem("clientId");
  const token =
    localStorage.getItem("token") || localStorage.getItem("adminToken");

  // ✅ Send clientId as query param
  if (clientId) {
    config.params = { ...(config.params || {}), clientId };
  }

  if (token) {
    config.headers["Authorization"] = `Bearer ${token}`;
  }

  return config;
});

export default api;