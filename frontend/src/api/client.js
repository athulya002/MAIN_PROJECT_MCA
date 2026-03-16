const BASE = "http://localhost:8000";

export const api = {
  async login(username, password) {
    const form = new FormData();
    form.append("username", username);
    form.append("password", password);
    const res = await fetch(`${BASE}/auth/login`, { method: "POST", body: form });
    return res.json();
  },

  async register(data) {
    const res = await fetch(`${BASE}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async submitText(title, text, token) {
    const form = new FormData();
    if (title) form.append("title", title);
    form.append("original_text", text);
    const res = await fetch(`${BASE}/submissions/`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    });
    return res.json();
  },

  async uploadFile(file, title, token) {
    const form = new FormData();
    form.append("file", file);
    if (title) form.append("title", title);
    const res = await fetch(`${BASE}/submissions/upload`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    });
    return res.json();
  },

  async getAnalysis(submissionId, token) {
    const res = await fetch(`${BASE}/submissions/${submissionId}/analysis`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.json();
  },

  async listSubmissions(token) {
    const res = await fetch(`${BASE}/submissions/`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.json();
  },

  async listUsers(token) {
    const res = await fetch(`${BASE}/admin/users`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.json();
  },

  async changeRole(userId, role, token) {
    const res = await fetch(`${BASE}/admin/users/${userId}/role?new_role=${role}`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.json();
  },

  async addCorpus(title, content, category, source, token) {
    const res = await fetch(`${BASE}/admin/corpus`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ title, content, category, source }),
    });
    return res.json();
  },

  async listCorpus(token) {
    const res = await fetch(`${BASE}/admin/corpus`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.json();
  },

  async deleteCorpus(id, token) {
    const res = await fetch(`${BASE}/admin/corpus/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.json();
  },
};