import apiClient from "./client";

export const authApi = {
  register: (payload) => apiClient.post("/auth/register", payload).then((r) => r.data.data),
  login: (payload) => apiClient.post("/auth/login", payload).then((r) => r.data.data),
  getMe: () => apiClient.get("/auth/me").then((r) => r.data.data.user),
  updateProfile: (payload) =>
    apiClient.put("/auth/profile", payload).then((r) => r.data.data.user),
  changePassword: (payload) =>
    apiClient.put("/auth/password", payload).then((r) => r.data),
};

export const dashboardApi = {
  getSummary: () => apiClient.get("/dashboard").then((r) => r.data.data),
};

export const courseApi = {
  list: (params) => apiClient.get("/courses", { params }).then((r) => r.data.data),
  getById: (id) => apiClient.get(`/courses/${id}`).then((r) => r.data.data),
  create: (payload) => apiClient.post("/courses", payload).then((r) => r.data.data.course),
  update: (id, payload) =>
    apiClient.put(`/courses/${id}`, payload).then((r) => r.data.data.course),
  remove: (id) => apiClient.delete(`/courses/${id}`).then((r) => r.data),
};

export const assignmentApi = {
  list: (params) => apiClient.get("/assignments", { params }).then((r) => r.data.data),
  getById: (id) => apiClient.get(`/assignments/${id}`).then((r) => r.data.data.assignment),
  create: (payload) =>
    apiClient.post("/assignments", payload).then((r) => r.data.data.assignment),
  update: (id, payload) =>
    apiClient.put(`/assignments/${id}`, payload).then((r) => r.data.data.assignment),
  remove: (id) => apiClient.delete(`/assignments/${id}`).then((r) => r.data),
  submit: (id, payload) =>
    apiClient.post(`/assignments/${id}/submit`, payload).then((r) => r.data),
};

export const taskApi = {
  list: (params) => apiClient.get("/tasks", { params }).then((r) => r.data.data),
  create: (payload) => apiClient.post("/tasks", payload).then((r) => r.data.data.task),
  update: (id, payload) =>
    apiClient.put(`/tasks/${id}`, payload).then((r) => r.data.data.task),
  toggle: (id) => apiClient.patch(`/tasks/${id}/toggle`).then((r) => r.data.data.task),
  remove: (id) => apiClient.delete(`/tasks/${id}`).then((r) => r.data),
};

export const resourceApi = {
  list: (params) => apiClient.get("/resources", { params }).then((r) => r.data.data),
  create: (payload) =>
    apiClient.post("/resources", payload).then((r) => r.data.data.resource),
  update: (id, payload) =>
    apiClient.put(`/resources/${id}`, payload).then((r) => r.data.data.resource),
  togglePin: (id) =>
    apiClient.patch(`/resources/${id}/pin`).then((r) => r.data.data.resource),
  remove: (id) => apiClient.delete(`/resources/${id}`).then((r) => r.data),
};

export const adminApi = {
  getOverview: () => apiClient.get("/admin/overview").then((r) => r.data.data.overview),
  listUsers: (params) => apiClient.get("/admin/users", { params }).then((r) => r.data.data),
  updateUser: (id, payload) =>
    apiClient.patch(`/admin/users/${id}`, payload).then((r) => r.data.data.user),
  listSubmissions: (params) =>
    apiClient.get("/admin/submissions", { params }).then((r) => r.data.data),
  gradeSubmission: (id, payload) =>
    apiClient.patch(`/submissions/${id}/grade`, payload).then((r) => r.data.data.submission),
};
