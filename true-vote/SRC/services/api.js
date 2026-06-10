import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export const auth = {
  sendOTP: (email, type = "login") => api.post("/auth/send-otp", { email, type }),
  verifyOTP: (data) => api.post("/auth/verify-otp", data),
  login: (email, password) => api.post("/auth/login", { email, password }),
  registerFace: (faceDescriptor) => api.post("/auth/register-face", { faceDescriptor }),
  verifyFace: (faceDescriptor) => api.post("/auth/verify-face", { faceDescriptor }),
  getProfile: () => api.get("/auth/profile"),
  getLoginHistory: () => api.get("/auth/login-history"),
  logout: () => api.post("/auth/logout"),
};

export const security = {
  getDashboard: () => api.get("/security/dashboard"),
  revokeSession: (sessionToken) => api.post("/security/revoke-session", { sessionToken }),
};

export default api;



