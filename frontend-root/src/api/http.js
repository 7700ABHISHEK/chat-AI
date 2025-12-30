const API_BASE = import.meta.env.VITE_API_BASE;

export function getToken() {
  return localStorage.getItem("token") || "";
}

export function setToken(token) {
  localStorage.setItem("token", token);
}

export function clearToken() {
  localStorage.removeItem("token");
}

async function request(path, { method = "GET", body } = {}) {
  const token = getToken();

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const msg = data?.message || "REQUEST_FAILED";
    throw new Error(msg);
  }

  return data;
}

export const api = {
  register: (payload) => request("/api/auth/register", { method: "POST", body: payload }),
  login: (payload) => request("/api/auth/login", { method: "POST", body: payload }),
  me: () => request("/api/auth/me"),
  askAI: (prompt) => request("/api/ai/ask", { method: "POST", body: { prompt } }),

  searchUsers: (q) => request(`/api/users/search?q=${encodeURIComponent(q)}`),

  listConversations: () => request("/api/chat/conversations"),
  createConversation: (otherUserId) =>
    request("/api/chat/conversations", { method: "POST", body: { otherUserId } }),

  getMessages: (conversationId) =>
    request(`/api/chat/conversations/${conversationId}/messages`),

  sendMessage: (conversationId, text) =>
    request(`/api/chat/conversations/${conversationId}/messages`, {
      method: "POST",
      body: { text }
    }),

  // AI Chatbot API
  askAI: (prompt) =>
    request("/api/ai/ask", { method: "POST", body: { prompt } })
};
