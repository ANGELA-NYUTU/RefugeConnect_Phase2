import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const api = axios.create({
  baseURL: API_BASE_URL,
});

// Attach the JWT (if we have one) to every outgoing request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("rc_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// If the token has expired / been revoked, clear local auth state so the
// UI falls back to a logged-out view instead of spinning forever.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem("rc_token");
      localStorage.removeItem("rc_user");
    }
    return Promise.reject(error);
  }
);

// ---- Auth ---------------------------------------------------------------
export const signup = (payload) => api.post("/auth/signup", payload).then((res) => res.data);
export const login = (payload) => api.post("/auth/login", payload).then((res) => res.data);
export const logout = () => api.post("/auth/logout").then((res) => res.data);
export const fetchMe = () => api.get("/auth/me").then((res) => res.data);

// ---- Applications ---------------------------------------------------------
export const getApplicationsMeta = () => api.get("/applications/meta").then((res) => res.data);

export const getApplications = (params = {}) =>
  api.get("/applications", { params }).then((res) => res.data);

export const createApplication = (payload) =>
  api.post("/applications", payload).then((res) => res.data);

export const updateApplication = (id, payload) =>
  api.patch(`/applications/${id}`, payload).then((res) => res.data);

export const deleteApplication = (id) =>
  api.delete(`/applications/${id}`).then((res) => res.data);

// ---- Users (staff) ----------------------------------------------------
export const getUsers = (params = {}) => api.get("/users", { params }).then((res) => res.data);

export const updateUser = (id, payload) =>
  api.patch(`/users/${id}`, payload).then((res) => res.data);

export const deleteUser = (id) => api.delete(`/users/${id}`).then((res) => res.data);

// ---- External: OpenStreetMap office search (Phase 1 feature, unchanged) -
export const searchOffices = async (searchTerm) => {
  const response = await axios.get(
    `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchTerm)}`
  );
  return response.data;
};
